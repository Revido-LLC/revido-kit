import type { JSONSchema7 } from "./types";
export interface SchemaValidationError { path: string; code: string; message: string; expected?: string }
import { validateRichDoc } from "../editor/codec/schema";
import { fromMarkdown } from "../editor/codec/from-markdown";

const blockedKeys = new Set(["__proto__", "prototype", "constructor"]);
const record = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);

/** Reject non-JSON values and bound work before recursively inspecting portable contracts. */
export function jsonSafetyErrors(value: unknown, path = "command"): SchemaValidationError[] {
  const seen = new Set<object>();
  let count = 0;
  let bytes = 0;
  const errors: SchemaValidationError[] = [];
  const fail = (at: string, message: string) => errors.push({ path: at, code: "json", message });
  const visit = (node: unknown, at: string, depth: number) => {
    if (errors.length) return;
    if (++count > 20000 || depth > 64) { fail(at, "Command exceeds the JSON node/depth limit."); return; }
    if (typeof node === "string") { bytes += node.length; if (bytes > 1000000) fail(at, "Command exceeds the JSON text limit."); return; }
    if (node === null || typeof node === "boolean") return;
    if (typeof node === "number") { if (!Number.isFinite(node)) fail(at, "Numbers must be finite."); return; }
    if (typeof node !== "object") { fail(at, "Use JSON values only."); return; }
    if (seen.has(node)) { fail(at, "Cyclic JSON is not allowed."); return; }
    const array = Array.isArray(node);
    const prototype = Object.getPrototypeOf(node);
    if (array ? prototype !== Array.prototype : prototype !== Object.prototype && prototype !== null) { fail(at, "Use plain JSON objects and ordinary arrays."); return; }
    seen.add(node);
    const keys = Reflect.ownKeys(node);
    if (keys.some((key) => typeof key !== "string")) { fail(at, "JSON cannot contain symbol keys."); return; }
    if (array && (node.length > 20000 || keys.some((key) => key !== "length" && (!/^(0|[1-9]\d*)$/.test(key as string) || Number(key) >= node.length)) || keys.length !== node.length + 1)) { fail(at, "JSON arrays cannot have holes or extra properties."); return; }
    for (const name of keys) {
      const key = name as string;
      if (array && key === "length") continue;
      if (blockedKeys.has(key)) { fail(`${at}.${key}`, "Prototype keys are not allowed."); break; }
      const descriptor = Object.getOwnPropertyDescriptor(node, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value")) { fail(`${at}.${key}`, "JSON cannot contain accessors."); break; }
      if (!descriptor.enumerable) { fail(`${at}.${key}`, "JSON cannot contain hidden properties or serialization hooks."); break; }
      visit(descriptor.value, `${at}.${key}`, depth + 1);
    }
    seen.delete(node);
  };
  try { visit(value, path, 0); } catch { fail(path, "JSON could not be inspected safely; use plain data."); }
  return errors;
}

/** Small draft-7 validator for the manifest's portable contracts, with local references. */
export function validateSchema(schema: JSONSchema7, value: unknown, path = "args", options: { isBinding?: (value: unknown) => boolean; rootSchema?: JSONSchema7 } = {}): SchemaValidationError[] {
  const safe = jsonSafetyErrors(value, path);
  if (safe.length) return safe;
  let visits = 0;
  const visit = (node: JSONSchema7, input: unknown, at: string, root: JSONSchema7, depth: number): SchemaValidationError[] => {
    const fail = (message: string, expected?: string): SchemaValidationError[] => [{ path: at, code: "schema", message, ...(expected ? { expected } : {}) }];
    if (++visits > 100000 || depth > 128) return fail("Schema validation exceeded its work limit.");
    if (node.definitions) root = node;
    if (node["x-kit-unsupported"]) return fail(`Unsupported schema: ${node["x-kit-unsupported"]}`);
    if (options.isBinding?.(input)) return [];
    if (node["x-kit"] === "node") {
      if (Array.isArray(input)) return input.flatMap((item, index) => visit({ "x-kit": "node" }, item, `${at}.${index}`, root, depth + 1));
      if (input !== null && !["string", "number", "boolean"].includes(typeof input)) return fail("Node values must be text, numbers, booleans, null or arrays of these; use graph slots for components.");
    }
    if (node["x-kit-codec"]) {
      try {
        if (node["x-kit-codec"] === "markdown" && typeof input !== "string") return fail("Expected Markdown text.");
        const checked = validateRichDoc(node["x-kit-codec"] === "markdown" ? fromMarkdown(input as string) : input);
        if (!checked.ok) return [{ path: at, code: "codec", message: checked.reason }];
      } catch (error) { return [{ path: at, code: "codec", message: error instanceof Error ? error.message : "Invalid rich text payload." }]; }
    }
    if (node.$ref) {
      if (!node.$ref.startsWith("#/")) return fail("Only local JSON Schema references are supported.");
      let referred: unknown = root;
      for (const part of node.$ref.slice(2).split("/").map((item) => item.replaceAll("~1", "/").replaceAll("~0", "~"))) {
        if (blockedKeys.has(part) || !record(referred) || !Object.hasOwn(referred, part)) return fail(`Unresolved schema reference ${node.$ref}.`);
        referred = referred[part];
      }
      if (!record(referred)) return fail(`Invalid schema reference ${node.$ref}.`);
      return visit(referred as JSONSchema7, input, at, root, depth + 1);
    }
    if (node.anyOf && !node.anyOf.some((part) => visit(part, input, at, root, depth + 1).length === 0)) return fail("Value does not match any allowed schema.");
    if (node.oneOf && node.oneOf.filter((part) => visit(part, input, at, root, depth + 1).length === 0).length !== 1) return fail("Value must match exactly one allowed schema.");
    // These keywords are added by the action/codec schema contracts.
    const extra = node as JSONSchema7 & { allOf?: JSONSchema7[]; minLength?: number; maxLength?: number; pattern?: string; minimum?: number; maximum?: number; minItems?: number; maxItems?: number };
    const errors = (extra.allOf ?? []).flatMap((part) => visit(part, input, at, root, depth + 1));
    if (errors.length) return errors;
    if (Object.hasOwn(node, "const") && JSON.stringify(input) !== JSON.stringify(node.const)) return fail("Value must equal the declared constant.", JSON.stringify(node.const));
    if (node.enum && !node.enum.some((item) => JSON.stringify(item) === JSON.stringify(input))) return fail("Value is not in the allowed enum.", JSON.stringify(node.enum));
    const applicableType = node.type ?? (record(input) && (node.properties || node.required || node.patternProperties || node.additionalProperties !== undefined) ? "object" : undefined);
    switch (applicableType) {
      case "null": if (input !== null) return fail("Expected null."); break;
      case "boolean": if (typeof input !== "boolean") return fail("Expected a boolean."); break;
      case "string": {
        if (typeof input !== "string") return fail("Expected a string.");
        if (extra.minLength !== undefined && input.length < extra.minLength || extra.maxLength !== undefined && input.length > extra.maxLength) return fail("String length is outside the allowed range.");
        if (extra.pattern && !new RegExp(extra.pattern).test(input)) return fail("String does not match the required pattern.");
        break;
      }
      case "number": case "integer": {
        if (typeof input !== "number" || !Number.isFinite(input) || node.type === "integer" && !Number.isInteger(input)) return fail(`Expected a finite ${node.type}.`);
        if (extra.minimum !== undefined && input < extra.minimum || extra.maximum !== undefined && input > extra.maximum) return fail("Number is outside the allowed range.");
        break;
      }
      case "array": {
        if (!Array.isArray(input)) return fail("Expected an array.");
        if (extra.minItems !== undefined && input.length < extra.minItems || extra.maxItems !== undefined && input.length > extra.maxItems) return fail("Array length is outside the allowed range.");
        if (node.items) return input.flatMap((item, index) => visit(node.items!, item, `${at}.${index}`, root, depth + 1));
        break;
      }
      case "object": {
        if (!record(input)) return fail("Expected an object.");
        const properties = node.properties ?? {};
        const issues: SchemaValidationError[] = [];
        for (const key of node.required ?? []) if (!Object.hasOwn(input, key)) issues.push({ path: `${at}.${key}`, code: "required", message: `Missing required property ${key}.` });
        for (const [key, item] of Object.entries(input)) {
          if (Object.hasOwn(properties, key)) issues.push(...visit(properties[key]!, item, `${at}.${key}`, root, depth + 1));
          else {
            const patterns = Object.entries(node.patternProperties ?? {}).filter(([pattern]) => new RegExp(pattern).test(key));
            if (patterns.length) issues.push(...patterns.flatMap(([, contract]) => visit(contract, item, `${at}.${key}`, root, depth + 1)));
            else if (node.additionalProperties === false) issues.push({ path: `${at}.${key}`, code: "additional_property", message: `Unknown property ${key}.` });
            else if (typeof node.additionalProperties === "object") issues.push(...visit(node.additionalProperties, item, `${at}.${key}`, root, depth + 1));
          }
        }
        return issues;
      }
    }
    return [];
  };
  return visit(schema, value, path, options.rootSchema ?? schema, 0);
}
