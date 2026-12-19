/**
 * Deterministic, JSON-like serialization of any value: object keys are sorted
 * recursively, so structurally equal values with different insertion order
 * produce the same string. Handles `undefined`, `null`, primitives, arrays,
 * `Date`, `RegExp` and circular references (rendered as `[Circular]` instead of
 * throwing). Useful as a cache key or dependency fingerprint.
 */
export function stableHash(value: unknown): string {
  return serialize(value, new WeakSet<object>());
}

function serialize(value: unknown, seen: WeakSet<object>): string {
  if (value === undefined) return "undefined";
  if (value === null) return "null";

  switch (typeof value) {
    case "string":
      return JSON.stringify(value);
    case "number":
      // Preserve what String() would collapse: -0, NaN and the infinities.
      return Object.is(value, -0) ? "-0" : String(value);
    case "bigint":
      return `${value}n`;
    case "boolean":
      return String(value);
    case "symbol":
      return `Symbol(${String(value.description ?? "")})`;
    case "function":
      return "[Function]";
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "Date(Invalid)" : `Date(${value.toISOString()})`;
  }
  if (value instanceof RegExp) {
    return `RegExp(${value.source}/${value.flags})`;
  }

  if (Array.isArray(value)) {
    if (seen.has(value)) return "[Circular]";
    seen.add(value);
    const items = value.map((item) => serialize(item, seen)).join(",");
    seen.delete(value);
    return `[${items}]`;
  }

  if (typeof value === "object") {
    const object = value as Record<string, unknown>;
    if (seen.has(object)) return "[Circular]";
    seen.add(object);
    const entries = Object.keys(object)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${serialize(object[key], seen)}`)
      .join(",");
    seen.delete(object);
    return `{${entries}}`;
  }

  return String(value);
}
