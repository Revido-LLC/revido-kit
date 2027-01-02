import type { Candidate, JSONSchema7, KitManifest, RuntimeManifest, RuntimeManifestComponent } from "../manifest/types";
import { ariaValueMatches, blockedPropReason } from "../manifest/prop-policy";
import { jsonSafetyErrors, validateSchema } from "../manifest/validate-schema";
import { missingNeeds } from "./needs";
import type { PageSpec, SpecElement, SpecLimits, SpecValidation, SpecValidationError } from "./types";

const record = (input: unknown): input is Record<string, unknown> => input !== null && typeof input === "object" && !Array.isArray(input);
const prototypeKeys = new Set(["__proto__", "constructor", "prototype"]);
const nonEmpty: JSONSchema7 = { type: "string", minLength: 1 };
const targetSchema: JSONSchema7 = { oneOf: [
  { type: "object", properties: { view: nonEmpty, instance: nonEmpty }, required: ["view"], additionalProperties: false },
  { type: "object", properties: { record: { type: "object", properties: { type: nonEmpty, id: nonEmpty }, required: ["type", "id"], additionalProperties: false }, field: nonEmpty }, required: ["record"], additionalProperties: false },
] };

/** Recognize a literal path lookup; expressions and prototype traversal are not bindings. */
export function isSpecBinding(value: unknown): boolean {
  if (!record(value) || Object.keys(value).length !== 1) return false;
  const path = value.$data ?? value.$state;
  return typeof path === "string" && /^(?:[A-Za-z_][\w-]*|\d+)(?:\[\d+\])*(?:\.(?:[A-Za-z_][\w-]*|\d+)(?:\[\d+\])*)*$/.test(path) && path.replace(/\[(\d+)\]/g, ".$1").split(".").every((part) => !prototypeKeys.has(part));
}

function bindingErrors(value: unknown, path: string): SpecValidationError[] {
  if (!record(value) && !Array.isArray(value)) return [];
  if (record(value) && (Object.hasOwn(value, "$data") || Object.hasOwn(value, "$state"))) return isSpecBinding(value) ? [] : [{ path, code: "binding", message: "Use exactly one $data or $state with a literal dot-separated path; expressions and prototype keys are forbidden.", expected: '{ "$data": "record.name" }' }];
  return Object.entries(value).flatMap(([key, item]) => bindingErrors(item, `${path}.${key}`));
}

/** Validate JSON shape and graph only. Applications authorize actions and supply bound data. */
export function validateSpec(manifest: RuntimeManifest, input: unknown, options: { limits?: SpecLimits; resolved?: boolean } = {}): SpecValidation {
  const unsafe = jsonSafetyErrors(input, "spec");
  if (unsafe.length) return { ok: false, errors: unsafe };
  const errors: SpecValidationError[] = [];
  let currentElementId: string | undefined;
  const fail = (path: string, code: string, message: string, expected?: string, elementId = currentElementId) => errors.push({ path, code, message, ...(expected !== undefined ? { expected } : {}), ...(elementId !== undefined ? { elementId } : {}) });
  if (!record(input)) return { ok: false, errors: [{ path: "spec", code: "shape", message: "Supply a JSON object with kitVersion, schemaVersion, root and elements." }] };
  const limits = { maxElements: 500, maxDepth: 32, maxBytes: 1_000_000, ...options.limits };
  if (new TextEncoder().encode(JSON.stringify(input)).length > limits.maxBytes) fail("spec", "size_limit", `Page exceeds ${limits.maxBytes} bytes; remove elements or data.`, String(limits.maxBytes));
  if (input.kitVersion !== manifest.kitVersion) fail("kitVersion", "kit_version", `Spec targets Kit ${String(input.kitVersion)}; this manifest uses ${manifest.kitVersion}. Upgrade the Kit or regenerate the spec for this version.`, manifest.kitVersion);
  if (input.schemaVersion !== manifest.schemaVersion) fail("schemaVersion", "schema_version", `Spec targets schema ${String(input.schemaVersion)}; this manifest uses ${manifest.schemaVersion}. Upgrade the spec to the supported schema.`, String(manifest.schemaVersion));
  for (const key of Object.keys(input)) if (!["kitVersion", "schemaVersion", "root", "elements"].includes(key)) fail(key, "shape", `Unknown spec field ${key}; use root and elements for the component graph.`);
  if (typeof input.root !== "string" || !record(input.elements)) {
    fail("spec", "shape", "root must be an element id string and elements must be a flat object map.");
    return { ok: false, errors };
  }
  const elements = input.elements;
  const ids = Object.keys(elements);
  if (ids.length > limits.maxElements) { fail("elements", "size_limit", `Page has ${ids.length} elements; limit is ${limits.maxElements}.`, String(limits.maxElements)); return { ok: false, errors }; }
  // An empty graph is a valid progressive result before the first decision arrives.
  if (input.root === "" && ids.length === 0) return errors.length ? { ok: false, errors } : { ok: true };
  if (!Object.hasOwn(elements, input.root)) fail("root", "missing_element", `Root ${input.root} is missing; add it to elements.`, "an existing element id");
  const components = new Map(manifest.components.map((component) => [component.name, component]));
  const graph = new Map<string, string[]>();
  const parents = new Map<string, number>();
  for (const [id, value] of Object.entries(elements)) {
    currentElementId = id;
    const errorStart = errors.length;
    const path = `elements.${id}`;
    if (!id || prototypeKeys.has(id)) fail(path, "shape", "Use a nonempty, non-prototype element id.");
    if (!record(value) || typeof value.type !== "string" || !record(value.props)) { fail(path, "shape", "Each element needs a registered type and a props object."); continue; }
    for (const key of Object.keys(value)) if (!["type", "props", "children", "slots", "on"].includes(key)) fail(`${path}.${key}`, "shape", `Unknown element field ${key}; use type, props, children, slots or on.`);
    const component = components.get(value.type);
    if (!component) fail(`${path}.type`, "unknown_component", `Unknown component ${value.type}; choose a registered name from kit.list_components.`, [...components.keys()].join(" | "));
    errors.push(...bindingErrors(value.props, `${path}.props`));
    const references: string[] = [];
    const addRefs = (refs: unknown, at: string) => {
      if (!Array.isArray(refs) || refs.some((ref) => typeof ref !== "string")) { fail(at, "shape", "Children and slot lists must contain element id strings."); return; }
      for (const ref of refs as string[]) {
        references.push(ref);
        parents.set(ref, (parents.get(ref) ?? 0) + 1);
        if (!Object.hasOwn(elements, ref)) fail(at, "missing_element", `Element ${ref} has not arrived; add it to elements.`, ref);
      }
    };
    if (value.children !== undefined) {
      addRefs(value.children, `${path}.children`);
      if (component && !component.slots.includes("children")) fail(`${path}.children`, "children_on_leaf", `${value.type} has no children slot; put content in a supported slot.`, component.slots.join(" | "));
      if (Object.hasOwn(value.props, "children")) fail(`${path}.children`, "slot_conflict", "Choose literal props.children or graph children, so copy is never silently overwritten.");
    }
    if (value.slots !== undefined) {
      if (!record(value.slots)) fail(`${path}.slots`, "shape", "slots must map declared slot names to element ids.");
      else for (const [name, refs] of Object.entries(value.slots)) {
        const blocked = blockedPropReason(name);
        if (blocked) fail(`${path}.slots.${name}`, "blocked_prop", `Slot ${name} is blocked. ${blocked}`);
        if (component && !component.slots.includes(name)) fail(`${path}.slots.${name}`, "slot", `${value.type} has no ${name} slot.`, component.slots.join(" | "));
        if (Object.hasOwn(value.props, name) || name === "children" && value.children !== undefined) fail(`${path}.slots.${name}`, "slot_conflict", `Supply ${name} once, in props or the graph.`);
        addRefs(typeof refs === "string" ? [refs] : refs, `${path}.slots.${name}`);
      }
    }
    graph.set(id, references);
    if (component) {
      validateProps(component, value.props, value, path, errors, !options.resolved);
      validateEvents(manifest, component, value.on, path, errors, !options.resolved);
    }
    for (const error of errors.slice(errorStart)) error.elementId = id;
  }
  currentElementId = undefined;
  for (const [id, value] of Object.entries(elements)) {
    const component = record(value) && typeof value.type === "string" ? components.get(value.type) : undefined;
    if (!component || !record(value) || !record(value.props)) continue;
    // Something below it has not arrived yet, so what is missing may still come.
    const below = [...reachable(graph, id)];
    if (below.some((each) => !Object.hasOwn(elements, each))) continue;
    const held = [value.props, value.slots, value.on, Array.isArray(value.children) && value.children.length ? { children: true } : undefined].filter(record);
    const { props } = value;
    const parts = { has: (name: string) => held.some((each) => Object.hasOwn(each, name)), filled: (name: string) => Array.isArray(props[name]) && props[name].length > 0, isIconOnly: typeof props.size === "string" && props.size.startsWith("icon"), inside: below.map((each) => String((elements[each] as { type?: unknown }).type)) };
    errors.push(...missingNeeds(component, parts, `elements.${id}`).map((error) => ({ ...error, elementId: id })));
  }
  for (const [id, count] of parents) if (count > 1) fail(`elements.${id}`, "multiple_parents", `Element ${id} appears ${count} times; give each rendered instance its own id.`, undefined, id);
  const visited = new Set<string>();
  const active = new Set<string>();
  const walk = (id: string, depth: number) => {
    if (active.has(id)) { fail(`elements.${id}`, "cycle", `Cycle at ${id}; remove the reference to an ancestor.`, undefined, id); return; }
    if (depth > limits.maxDepth) { fail(`elements.${id}`, "depth_limit", `Page depth exceeds ${limits.maxDepth}; flatten nested elements.`, String(limits.maxDepth), id); return; }
    if (visited.has(id)) return;
    visited.add(id); active.add(id);
    for (const child of graph.get(id) ?? []) walk(child, depth + 1);
    active.delete(id);
  };
  walk(input.root, 1);
  for (const id of ids) if (!visited.has(id)) fail(`elements.${id}`, "orphan", `Element ${id} is unreachable; attach it to the root graph or remove it.`, undefined, id);
  return errors.length ? { ok: false, errors } : { ok: true };
}

/** Every element below this one. */
function reachable(graph: ReadonlyMap<string, string[]>, id: string): Set<string> {
  const found = new Set<string>();
  const next = [...(graph.get(id) ?? [])];
  for (let each = next.pop(); each !== undefined; each = next.pop()) {
    if (found.has(each)) continue;
    found.add(each);
    next.push(...(graph.get(each) ?? []));
  }
  return found;
}

function validateProps(component: RuntimeManifestComponent, props: Record<string, unknown>, element: Record<string, unknown>, path: string, errors: SpecValidationError[], allowBindings: boolean) {
  const declared = component.props.properties ?? {};
  const allows = (schema: JSONSchema7, name: string, root = component.props, seen = new Set<JSONSchema7>()): boolean => {
    if (seen.has(schema)) return false;
    const next = new Set(seen).add(schema);
    if (schema.definitions) root = schema;
    if (schema.$ref?.startsWith("#/")) {
      let referred: unknown = root;
      for (const key of schema.$ref.slice(2).split("/").map((key) => key.replaceAll("~1", "/").replaceAll("~0", "~"))) {
        if (prototypeKeys.has(key) || !record(referred) || !Object.hasOwn(referred, key)) return false;
        referred = referred[key];
      }
      return record(referred) && allows(referred as JSONSchema7, name, root, next);
    }
    if (Object.hasOwn(schema.properties ?? {}, name) || Object.keys(schema.patternProperties ?? {}).some((pattern) => new RegExp(pattern).test(name))) return true;
    if ([...(schema.anyOf ?? []), ...(schema.oneOf ?? []), ...(schema.allOf ?? [])].some((branch) => allows(branch, name, root, next))) return true;
    return schema.additionalProperties === true || typeof schema.additionalProperties === "object";
  };
  for (const required of component.props.required ?? []) if (!Object.hasOwn(props, required) && !(required === "children" && Array.isArray(element.children) && element.children.length) && !(record(element.slots) && Object.hasOwn(element.slots, required))) errors.push({ path: `${path}.props.${required}`, code: "required", message: `Missing ${required} for ${component.name}; supply a prop or its declared slot.`, expected: required });
  for (const [name, value] of Object.entries(props)) {
    const at = `${path}.props.${name}`;
    const blocked = blockedPropReason(name);
    if (blocked) { errors.push({ path: at, code: "blocked_prop", message: `${name} is blocked. ${blocked}` }); continue; }
    if (Object.hasOwn(declared, name)) errors.push(...validateSchema(declared[name]!, value, at, { rootSchema: component.props, ...(allowBindings ? { isBinding: isSpecBinding } : {}) }).map((error) => ({ ...error, code: "invalid_prop", message: `${component.name}.${name}: ${error.message}` })));
    else if (allows(component.props, name)) { /* The whole contract below checks union/ref/pattern values. */ }
    else if (component.aria && name.startsWith("aria-")) { if (!(allowBindings && isSpecBinding(value)) && !ariaValueMatches(name, value)) errors.push({ path: at, code: "invalid_prop", message: `${name} must have a valid standard ARIA value.` }); }
    else if (component.inherits && (name === "id" || name === "role" || name === "title" || name === "tabIndex" || /^data-[\w-]+$/.test(name))) { if (!(allowBindings && isSpecBinding(value)) && !["string", "number", "boolean"].includes(typeof value)) errors.push({ path: at, code: "invalid_prop", message: `${name} must be a scalar DOM attribute.` }); }
    else errors.push({ path: at, code: "unknown_prop", message: `Unknown ${component.name}.${name}; use a declared prop from kit.describe_component.`, expected: Object.keys(declared).join(" | ") });
  }
  const effective: Record<string, unknown> = Object.fromEntries(Object.entries(props).filter(([name]) => allows(component.props, name)));
  const slotValue = (name: string, count: number) => declared[name]?.type === "array" ? Array.from({ length: count }, () => null) : null;
  if (Array.isArray(element.children)) effective.children = slotValue("children", element.children.length);
  if (record(element.slots)) for (const [name, refs] of Object.entries(element.slots)) effective[name] = slotValue(name, Array.isArray(refs) ? refs.length : 1);
  // Validate the whole object too: prop-by-prop checks cannot enforce discriminated unions.
  const issues = validateSchema(component.props, effective, `${path}.props`, { ...(allowBindings ? { isBinding: isSpecBinding } : {}) });
  for (const error of issues) if (!errors.some((existing) => existing.path === error.path && ["invalid_prop", "required"].includes(existing.code))) errors.push({ ...error, code: "invalid_prop", message: `${component.name}: ${error.message}` });
}

function validateEvents(manifest: RuntimeManifest, component: RuntimeManifestComponent, on: unknown, path: string, errors: SpecValidationError[], allowBindings: boolean) {
  if (on === undefined) return;
  if (!record(on)) { errors.push({ path: `${path}.on`, code: "shape", message: "on must map declared event names to action envelopes." }); return; }
  for (const [event, command] of Object.entries(on)) {
    const at = `${path}.on.${event}`;
    if (!component.events.some((entry) => entry.name === event)) errors.push({ path: at, code: "unknown_event", message: `Unknown ${component.name} event ${event}; bind a declared event.`, expected: component.events.map((entry) => entry.name).join(" | ") });
    if (!record(command)) { errors.push({ path: at, code: "invalid_action", message: "Use an action, args and target envelope." }); continue; }
    const matches = manifest.components.flatMap((entry) => entry.actions).filter((entry) => entry.name === command.action);
    const action = matches.length === 1 ? matches[0] : undefined;
    if (!action) { errors.push({ path: `${at}.action`, code: "unknown_action", message: `Unknown or ambiguous action ${String(command.action)}; use a uniquely declared manifest action.`, expected: manifest.components.flatMap((entry) => entry.actions.map((item) => item.name)).join(" | ") }); continue; }
    errors.push(...bindingErrors(command, at));
    const contract: JSONSchema7 = { type: "object", properties: {
      action: { const: action.name }, args: action.args,
      target: { ...targetSchema, oneOf: [targetSchema.oneOf![action.kind === "view" ? 0 : 1]!] },
      actor: { type: "object", properties: { kind: { enum: ["user", "agent"] }, id: nonEmpty, name: nonEmpty }, required: ["kind", "id", "name"], additionalProperties: false },
      baseVersion: { type: "integer", minimum: 0 },
    }, required: ["action", "args", "target"], additionalProperties: false };
    errors.push(...validateSchema(contract, command, at, { ...(allowBindings ? { isBinding: isSpecBinding } : {}) }).map((error) => ({ ...error, code: "invalid_action" })));
  }
}

/** Flatten one manifest candidate; preserve only its literal/bound values and copy. */
export function specFromCandidate(manifest: Pick<KitManifest, "kitVersion" | "schemaVersion">, candidate: Candidate): PageSpec {
  const unsafe = jsonSafetyErrors(candidate, "candidate");
  if (unsafe.length) throw new TypeError(unsafe[0]!.message);
  const elements: Record<string, SpecElement> = {};
  let nextId = 0;
  const add = (element: Candidate["element"]): string => {
    const id = `element-${nextId++}`;
    elements[id] = { type: element.type, props: structuredClone(element.props) };
    if (element.children?.length) elements[id]!.children = element.children.map(add);
    if (element.slots) elements[id]!.slots = Object.fromEntries(Object.entries(element.slots).map(([name, content]) => [name, Array.isArray(content) ? content.map(add) : add(content)]));
    if (element.on) elements[id]!.on = structuredClone(element.on);
    return id;
  };
  return { kitVersion: manifest.kitVersion, schemaVersion: manifest.schemaVersion, root: add(candidate.element), elements };
}
