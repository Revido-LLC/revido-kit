import { manifest } from "../manifest";
import { jsonSafetyErrors } from "../manifest/validate-schema";
import type { PageSpec, SpecElement } from "./types";

type Versions = { kitVersion: string; schemaVersion: 1 };
const defaults: Versions = { kitVersion: manifest.kitVersion, schemaVersion: manifest.schemaVersion };
const record = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);
function safe(value: unknown) {
  const errors = jsonSafetyErrors(value, "adapter");
  if (errors.length) throw new TypeError(errors[0]!.message);
}

/** Convert an external flat spec without importing json-render or changing its vocabulary. */
export function fromJsonRenderSpec(input: unknown, versions: Versions = defaults): PageSpec {
  safe(input);
  if (!record(input) || typeof input.root !== "string" || !record(input.elements)) throw new TypeError("Expected a flat spec with a root id and elements map.");
  return structuredClone({ ...versions, ...input }) as unknown as PageSpec;
}

/** Export a detached flat spec; validation and event handling remain the consumer's responsibility. */
export function toJsonRenderSpec(input: PageSpec): PageSpec {
  return fromJsonRenderSpec(input);
}

function a2uiValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(a2uiValue);
  if (!record(value)) return value;
  if (Object.keys(value).length === 1) {
    for (const name of ["literalString", "literalNumber", "literalBoolean"]) if (Object.hasOwn(value, name)) return value[name];
    if (typeof value.path === "string") return { $data: value.path.replace(/^\//, "").replaceAll("/", ".") };
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, a2uiValue(item)]));
}

/** Defaults fill omissions only; explicit metadata must agree across one surface. */
function a2uiMetadata(messages: Record<string, unknown>[], versions: Versions): Record<string, unknown> {
  const metadata: Record<string, unknown> = { ...versions };
  const supplied = new Set<string>();
  const surfaces = new Set<unknown>();
  for (const message of messages) {
    const parts = [message, ...[message.surfaceUpdate, message.beginRendering].filter(record)];
    for (const part of parts) {
      if (part.surfaceId !== undefined) surfaces.add(part.surfaceId);
      for (const key of ["kitVersion", "schemaVersion"]) {
        if (!Object.hasOwn(part, key)) continue;
        if (supplied.has(key) && !Object.is(metadata[key], part[key])) throw new TypeError(`A2UI messages have inconsistent ${key} metadata.`);
        metadata[key] = part[key];
        supplied.add(key);
      }
    }
  }
  if (surfaces.size > 1) throw new TypeError("Convert one A2UI surface at a time.");
  return metadata;
}

/** Convert A2UI component records or one surface's update messages into the flat Kit shape. */
export function fromA2UI(input: unknown, versions: Versions = defaults): PageSpec {
  safe(input);
  let envelope: Record<string, unknown>;
  if (Array.isArray(input)) {
    const messages = input.filter(record);
    const metadata = a2uiMetadata(messages, versions);
    const updates = messages.map((message) => message.surfaceUpdate).filter(record);
    const begin = messages.map((message) => message.beginRendering).filter(record).at(-1);
    envelope = { ...metadata, root: begin?.root, components: updates.flatMap((update) => Array.isArray(update.components) ? update.components : []) };
  } else if (record(input)) {
    const update = record(input.surfaceUpdate) ? input.surfaceUpdate : input;
    const begin = record(input.beginRendering) ? input.beginRendering : input;
    envelope = { ...input, ...a2uiMetadata([input], versions), root: begin.root ?? input.root, components: update.components };
  } else throw new TypeError("Expected an A2UI component-list envelope or surface messages.");
  if (typeof envelope.root !== "string" || !Array.isArray(envelope.components)) throw new TypeError("A2UI needs a root id and components list.");
  const elements: Record<string, SpecElement> = {};
  for (const entry of envelope.components) {
    if (!record(entry) || typeof entry.id !== "string" || !record(entry.component)) throw new TypeError("Each A2UI record needs an id and one component.");
    if (Object.hasOwn(elements, entry.id)) throw new TypeError(`Duplicate A2UI id ${entry.id}.`);
    if (["__proto__", "constructor", "prototype"].includes(entry.id)) throw new TypeError("Prototype ids are forbidden.");
    const pairs = Object.entries(entry.component);
    if (pairs.length !== 1 || !record(pairs[0]![1])) throw new TypeError("Each A2UI record must describe exactly one component.");
    const [type, properties] = pairs[0]! as [string, Record<string, unknown>];
    const { children, slots, on, ...rest } = properties;
    const explicit = record(children) && Array.isArray(children.explicitList) ? children.explicitList : undefined;
    elements[entry.id] = {
      type, props: a2uiValue({ ...rest, ...(children !== undefined && !explicit ? { children } : {}) }) as Record<string, unknown>,
      ...(explicit ? { children: structuredClone(explicit) as string[] } : {}),
      ...(slots !== undefined ? { slots: structuredClone(slots) as SpecElement["slots"] } : {}),
      ...(on !== undefined ? { on: a2uiValue(on) as SpecElement["on"] } : {}),
    };
  }
  return { kitVersion: envelope.kitVersion as string, schemaVersion: envelope.schemaVersion as 1, root: envelope.root, elements };
}
