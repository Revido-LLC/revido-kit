/**
 * Returns `true` when the condition holds and `undefined` otherwise, for use
 * with optional `aria-*` / `data-*` attributes. Returning `undefined` removes
 * the attribute instead of leaking the string `"false"` into the DOM.
 */
export function ariaAttr(condition: boolean | undefined): true | undefined {
  return condition ? true : undefined;
}
