/**
 * Splits `data-*` attributes off a props object. Kit toggles render a React Aria
 * `*Field` wrapper around a `*Button`; consumer `data-*` (test ids, state hooks)
 * belong on the visible button, the rest on the field.
 */
export function splitDataAttributes<P extends object>(props: P) {
  const data: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) (key.startsWith("data-") ? data : rest)[key] = value;
  return { data, rest: rest as P };
}
