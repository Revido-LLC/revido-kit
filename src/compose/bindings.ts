import type { SpecValidationError } from "./types";

type BindingResult = { ok: true; value: unknown } | { ok: false; errors: SpecValidationError[] };
const prototypeKeys = new Set(["__proto__", "prototype", "constructor"]);

/** Resolve JSON bindings without calling accessors, following prototypes or evaluating paths. */
export function resolveBindings(value: unknown, sources: { data?: unknown; state?: unknown }, path = "value"): BindingResult {
  const errors: SpecValidationError[] = [];
  const seen = new Set<object>();
  let visits = 0;
  let textSize = 0;
  const fail = (at: string, message: string) => {
    if (!errors.length) errors.push({ path: at, code: "binding", message });
    return undefined;
  };
  const ownValue = (object: unknown, key: string): { found: boolean; value?: unknown } => {
    if (object === null || typeof object !== "object" || prototypeKeys.has(key)) return { found: false };
    const descriptor = Object.getOwnPropertyDescriptor(object, key);
    return descriptor && Object.hasOwn(descriptor, "value") ? { found: true, value: descriptor.value } : { found: false };
  };
  const lookup = (source: unknown, bindingPath: unknown, at: string): unknown => {
    if (typeof bindingPath !== "string" || !bindingPath || bindingPath.length > 1000 || !/^(?:[A-Za-z_][\w-]*|\d+)(?:\[\d+\])*(?:\.(?:[A-Za-z_][\w-]*|\d+)(?:\[\d+\])*)*$/.test(bindingPath)) return fail(at, `Invalid binding path ${typeof bindingPath === "string" ? bindingPath : "(not a string)"}. Use own property names and numeric array indices.`);
    const parts = bindingPath.replace(/\[(\d+)\]/g, ".$1").split(".");
    if (parts.some((part) => prototypeKeys.has(part))) return fail(at, `Unsafe binding path ${bindingPath}. Prototype properties cannot be read.`);
    let current = source;
    for (const part of parts) {
      const next = ownValue(current, part);
      if (!next.found) return fail(at, `Missing binding ${bindingPath}. Provide the value in data or state.`);
      current = next.value;
    }
    return current;
  };
  const visit = (input: unknown, at: string, depth: number, bind: boolean): unknown => {
    if (errors.length) return undefined;
    if (++visits > 20000 || depth > 64) return fail(at, "Binding exceeds the JSON node/depth limit.");
    if (typeof input === "string") {
      textSize += input.length;
      return textSize > 1000000 ? fail(at, "Binding exceeds the JSON text limit.") : input;
    }
    if (input === null || typeof input === "boolean") return input;
    if (typeof input === "number") return Number.isFinite(input) ? input : fail(at, "Binding numbers must be finite.");
    if (typeof input !== "object") return fail(at, "Bindings must resolve to JSON values.");
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== null && prototype !== (Array.isArray(input) ? Array.prototype : Object.prototype)) return fail(at, "Bindings must use plain JSON objects or arrays.");
    if (seen.has(input)) return fail(at, "Cyclic bindings are not allowed.");
    const keys = Object.keys(input);
    if (keys.some((key) => prototypeKeys.has(key))) return fail(at, "Prototype keys are not allowed in bindings.");
    if (bind && (Object.hasOwn(input, "$data") || Object.hasOwn(input, "$state"))) {
      if (keys.length !== 1 || !["$data", "$state"].includes(keys[0]!)) return fail(at, "A binding must contain exactly one $data or $state path.");
      const key = keys[0]!;
      const descriptor = ownValue(input, key);
      if (!descriptor.found) return fail(at, "Bindings cannot contain accessors.");
      const resolved = lookup(key === "$data" ? sources.data : sources.state, descriptor.value, at);
      return errors.length ? undefined : visit(resolved, at, depth + 1, false);
    }
    seen.add(input);
    const result: unknown[] | Record<string, unknown> = Array.isArray(input) ? [] : {};
    if (Array.isArray(input) && (input.length > 20000 || keys.some((key) => !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= input.length))) return fail(at, "Bindings must use ordinary JSON arrays.");
    const entries = Array.isArray(input) ? Array.from({ length: input.length }, (_, index) => String(index)) : keys;
    for (const key of entries) {
      const descriptor = ownValue(input, key);
      if (!descriptor.found) { fail(`${at}.${key}`, "Bindings cannot contain accessors or missing array entries."); break; }
      const resolved = visit(descriptor.value, `${at}.${key}`, depth + 1, bind);
      if (Array.isArray(result)) result.push(resolved);
      else result[key] = resolved;
      if (errors.length) break;
    }
    seen.delete(input);
    return result;
  };
  try {
    const resolved = visit(value, path, 0, true);
    return errors.length ? { ok: false, errors } : { ok: true, value: resolved };
  } catch {
    fail(path, "Binding could not be read safely. Use plain JSON data.");
    return { ok: false, errors };
  }
}
