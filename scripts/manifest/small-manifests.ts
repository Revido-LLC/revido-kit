import type { AgentManifest, JSONSchema7, KitManifest, RuntimeManifest } from "../../src/manifest/types";

const mapValues = <T, R>(record: Record<string, T>, change: (value: T) => R): Record<string, R> =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [key, change(value)]));

/** The same contract without `description` and `default`, which no validation reads. Properties with those names stay. */
export function withoutProse({ description: _description, default: _default, ...schema }: JSONSchema7): JSONSchema7 {
  const next = { ...schema };
  for (const key of ["definitions", "properties", "patternProperties"] as const) if (schema[key]) next[key] = mapValues(schema[key], withoutProse);
  for (const key of ["anyOf", "oneOf", "allOf"] as const) if (schema[key]) next[key] = schema[key].map(withoutProse);
  if (schema.items) next.items = withoutProse(schema.items);
  if (typeof schema.additionalProperties === "object") next.additionalProperties = withoutProse(schema.additionalProperties);
  return next;
}

/** What `AgentBridge` ships with: names and complete actions. WebMCP shows people the descriptions, so they stay. */
export function toAgentManifest({ kitVersion, schemaVersion, components }: KitManifest): AgentManifest {
  return { kitVersion, schemaVersion, components: components.filter(({ actions }) => actions.length).map(({ name, actions }) => ({ name, actions })) };
}

/** What `KitRenderer` ships with: the prop contracts it validates against, without prose, candidates or readiness. */
export function toRuntimeManifest({ kitVersion, schemaVersion, components }: KitManifest): RuntimeManifest {
  return {
    kitVersion, schemaVersion,
    components: components.map(({ name, import: path, props, aria, inherits, slots, events, actions }) => ({
      name, import: path, props: withoutProse(props),
      ...(aria ? { aria } : {}),
      ...(inherits ? { inherits: { from: inherits.from } } : {}),
      slots,
      events: events.map((event) => ({ name: event.name })),
      actions: actions.map((action) => ({ name: action.name, kind: action.kind, args: withoutProse(action.args) })),
    })),
  };
}
