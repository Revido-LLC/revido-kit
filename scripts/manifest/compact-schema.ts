import type { JSONSchema7 } from "../../src/manifest/types";

/** JSON Schema references resolve at the document root, so nested codec scopes must be hoisted. */
function hoistDefinitions(schema: JSONSchema7): JSONSchema7 {
  const definitions: Record<string, JSONSchema7> = {};
  const scopes = new Map<string, Map<string, string>>();
  const reserved = new Set(Object.keys(schema.definitions ?? {}));
  let scopeId = 0;
  const walk = (node: JSONSchema7, inherited = new Map<string, string>(), top = false): JSONSchema7 => {
    let names = inherited;
    if (node.definitions) {
      const key = JSON.stringify(node.definitions);
      const existing = scopes.get(key);
      if (existing) names = existing;
      else {
        let prefix = top ? "" : `scope${++scopeId}`;
        while (!top && Object.keys(node.definitions).some((name) => reserved.has(`${prefix}${name}`))) prefix = `scope${++scopeId}`;
        names = new Map(Object.keys(node.definitions).map((name) => [name, `${prefix}${name}`]));
        for (const name of names.values()) reserved.add(name);
        scopes.set(key, names);
        for (const [name, definition] of Object.entries(node.definitions)) definitions[names.get(name)!] = walk(definition, names);
      }
    }
    const result = { ...node };
    delete result.definitions;
    if (node.$ref?.startsWith("#/definitions/")) {
      const name = node.$ref.slice("#/definitions/".length);
      if (names.has(name)) result.$ref = `#/definitions/${names.get(name)}`;
    }
    const record = (values: Record<string, JSONSchema7>) => Object.fromEntries(Object.entries(values).map(([name, value]) => [name, walk(value, names)]));
    if (node.properties) result.properties = record(node.properties);
    if (node.patternProperties) result.patternProperties = record(node.patternProperties);
    if (node.items) result.items = walk(node.items, names);
    if (node.anyOf) result.anyOf = node.anyOf.map((value) => walk(value, names));
    if (node.oneOf) result.oneOf = node.oneOf.map((value) => walk(value, names));
    if (node.allOf) result.allOf = node.allOf.map((value) => walk(value, names));
    if (typeof node.additionalProperties === "object") result.additionalProperties = walk(node.additionalProperties, names);
    return result;
  };
  const result = walk(schema, undefined, true);
  return Object.keys(definitions).length ? { ...result, definitions } : result;
}

/** Share structurally identical tagged objects without broadening any individual discriminator. */
function shareDiscriminatorBodies(schema: JSONSchema7): JSONSchema7 {
  const groups = new Map<string, { count: number; values: Set<unknown> }>();
  const tag = (node: JSONSchema7) => {
    const name = ["type", "kind"].find((key) => typeof node.properties?.[key]?.const === "string");
    if (node.type !== "object" || !name) return undefined;
    const tagged = { ...node.properties![name]! };
    delete tagged.const;
    tagged.type ??= "string";
    const body = { ...node, properties: { ...node.properties, [name]: tagged } };
    return { name, value: node.properties![name]!.const, body, key: JSON.stringify(body) };
  };
  const children = (node: JSONSchema7): JSONSchema7[] => [...Object.values(node.properties ?? {}), ...Object.values(node.patternProperties ?? {}), ...Object.values(node.definitions ?? {}), ...(node.items ? [node.items] : []), ...(node.anyOf ?? []), ...(node.oneOf ?? []), ...(node.allOf ?? []), ...(typeof node.additionalProperties === "object" ? [node.additionalProperties] : [])];
  const count = (node: JSONSchema7) => {
    const discriminator = tag(node);
    if (discriminator) {
      const group = groups.get(discriminator.key) ?? { count: 0, values: new Set() };
      group.count++;
      group.values.add(discriminator.value);
      groups.set(discriminator.key, group);
    }
    children(node).forEach(count);
  };
  count(schema);
  const walk = (node: JSONSchema7, allowTag = true): JSONSchema7 => {
    const discriminator = allowTag ? tag(node) : undefined;
    const group = discriminator ? groups.get(discriminator.key) : undefined;
    if (discriminator && group && group.values.size > 1 && discriminator.key.length * (group.count - 1) > group.count * 160 + 50) return { allOf: [walk(discriminator.body, false), { type: "object", properties: { [discriminator.name]: { const: discriminator.value } }, additionalProperties: true }] };
    const record = (values: Record<string, JSONSchema7>) => Object.fromEntries(Object.entries(values).map(([key, value]) => [key, walk(value)]));
    return { ...node,
      ...(node.properties ? { properties: record(node.properties) } : {}),
      ...(node.patternProperties ? { patternProperties: record(node.patternProperties) } : {}),
      ...(node.definitions ? { definitions: record(node.definitions) } : {}),
      ...(node.items ? { items: walk(node.items) } : {}),
      ...(node.anyOf ? { anyOf: node.anyOf.map((value) => walk(value)) } : {}),
      ...(node.oneOf ? { oneOf: node.oneOf.map((value) => walk(value)) } : {}),
      ...(node.allOf ? { allOf: node.allOf.map((value) => walk(value)) } : {}),
      ...(typeof node.additionalProperties === "object" ? { additionalProperties: walk(node.additionalProperties) } : {}),
    };
  };
  return walk(schema);
}

export function compactSchema(schema: JSONSchema7): JSONSchema7 {
  schema = shareDiscriminatorBodies(hoistDefinitions(schema));
  const counts = new Map<string, number>();
  const children = (node: JSONSchema7): JSONSchema7[] => [
    ...Object.values(node.properties ?? {}), ...Object.values(node.patternProperties ?? {}),
    ...(node.items ? [node.items] : []), ...(node.anyOf ?? []), ...(node.oneOf ?? []), ...(node.allOf ?? []),
    ...(typeof node.additionalProperties === "object" ? [node.additionalProperties] : []),
  ];
  const count = (node: JSONSchema7) => {
    const key = JSON.stringify(node);
    if (key.length >= 64) counts.set(key, (counts.get(key) ?? 0) + 1);
    children(node).forEach(count);
  };
  const originalDefinitions = schema.definitions ?? {};
  const plain = { ...schema };
  delete plain.definitions;
  const reachable = new Set<string>();
  const trace = (node: JSONSchema7) => {
    if (node.$ref?.startsWith("#/definitions/")) {
      const key = node.$ref.slice("#/definitions/".length);
      if (!reachable.has(key) && originalDefinitions[key]) { reachable.add(key); trace(originalDefinitions[key]!); }
    }
    children(node).forEach(trace);
  };
  trace(plain);
  for (const name of Object.keys(originalDefinitions)) if (!reachable.has(name)) delete originalDefinitions[name];
  count(plain);
  Object.values(originalDefinitions).forEach(count);
  const definitions: Record<string, JSONSchema7> = {};
  const references = new Map<string, string>();
  const rewrite = (node: JSONSchema7, root = false): JSONSchema7 => {
    const key = JSON.stringify(node);
    const repeats = counts.get(key) ?? 0;
    if (!root && repeats > 1 && key.length * (repeats - 1) > repeats * 38 + 20) {
      const existing = references.get(key);
      if (existing) return { $ref: existing };
      let name = `shared${references.size + 1}`;
      while (Object.hasOwn(originalDefinitions, name) || Object.hasOwn(definitions, name)) name = `${name}x`;
      const reference = `#/definitions/${name}`;
      references.set(key, reference);
      definitions[name] = rewrite(node, true);
      return { $ref: reference };
    }
    return {
      ...node,
      ...(node.properties ? { properties: Object.fromEntries(Object.entries(node.properties).map(([key, value]) => [key, rewrite(value)])) } : {}),
      ...(node.patternProperties ? { patternProperties: Object.fromEntries(Object.entries(node.patternProperties).map(([key, value]) => [key, rewrite(value)])) } : {}),
      ...(node.items ? { items: rewrite(node.items) } : {}),
      ...(node.anyOf ? { anyOf: node.anyOf.map((value) => rewrite(value)) } : {}),
      ...(node.oneOf ? { oneOf: node.oneOf.map((value) => rewrite(value)) } : {}),
      ...(node.allOf ? { allOf: node.allOf.map((value) => rewrite(value)) } : {}),
      ...(typeof node.additionalProperties === "object" ? { additionalProperties: rewrite(node.additionalProperties) } : {}),
    };
  };
  const compact = rewrite(plain, true);
  for (const [name, definition] of Object.entries(originalDefinitions)) definitions[name] = rewrite(definition, true);
  return Object.keys(definitions).length ? { ...compact, definitions } : compact;
}
