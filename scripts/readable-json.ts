/**
 * JSON a person can read in a published file: short values on one line, longer ones a level per line. One line of a
 * megabyte is what package scanners report as obfuscated code.
 */
export function readableJson(value: unknown, width = 160, indent = ""): string {
  const flat = JSON.stringify(value);
  if (typeof value !== "object" || value === null || indent.length + flat.length <= width) return flat;
  const deeper = `${indent}  `;
  const [open, close] = Array.isArray(value) ? "[]" : "{}";
  const rows = Array.isArray(value)
    ? value.map((item: unknown) => readableJson(item ?? null, width, deeper))
    : Object.entries(value).filter(([, item]) => item !== undefined).map(([key, item]) => `${JSON.stringify(key)}: ${readableJson(item, width, deeper)}`);
  return `${open}\n${rows.map((row) => deeper + row).join(",\n")}\n${indent}${close}`;
}
