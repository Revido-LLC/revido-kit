import { useCallback, useState } from "react";

/** What had focus when a layer opened, and what opened the layer *that* was in. */
const known = new WeakMap<Element, readonly HTMLElement[]>();

/** Lets a layer that opens from inside `surface` fall back to what opened `surface`. */
export function rememberOpeners(surface: Element, openers: readonly HTMLElement[]) {
  known.set(surface, openers);
}

/**
 * Who gets focus back when a layer closes, best first: the element that had focus when it opened, then the button of
 * the menu that element was in, and so on. Read it while the layer opens: a menu item is gone by the time it closes.
 */
export function openersOf(element: Element | null): readonly HTMLElement[] {
  if (!(element instanceof HTMLElement) || element === element.ownerDocument.body) return [];
  for (let node: Element | null = element; node; node = node.parentElement) {
    const earlier = known.get(node);
    if (earlier) return [element, ...earlier];
  }
  return [element];
}

/** The openers of a layer that opens now, or none on the server. */
export const currentOpeners = () => typeof document === "undefined" ? [] : openersOf(document.activeElement);

/** For a menu or popover: put the ref on it, and a sheet opened from inside goes back to what opened this one. */
export function useRememberOpeners() {
  // Read while rendering, before the layer takes focus itself.
  const [openers] = useState(currentOpeners);
  return useCallback((surface: Element | null) => {
    if (surface) rememberOpeners(surface, openers);
  }, [openers]);
}

/** Focuses the first opener that is still there and takes focus. The page stays where it is, also when that is off screen. */
export function focusOpener(openers: readonly HTMLElement[]) {
  for (const opener of openers) {
    if (!opener.isConnected) continue;
    opener.focus({ preventScroll: true });
    if (opener.ownerDocument.activeElement === opener) return;
  }
}
