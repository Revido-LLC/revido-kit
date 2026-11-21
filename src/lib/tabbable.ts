const TABBABLE =
  'a[href],area[href],button,input:not([type="hidden"]),select,textarea,summary,iframe,audio[controls],video[controls],[contenteditable=""],[contenteditable="true"],[tabindex]';

const IS_JSDOM = typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent);

function isTabbable(element: HTMLElement, inertSelector: string): boolean {
  if (element.hasAttribute("disabled") || element.closest(`${inertSelector},[hidden]`)) return false;
  const tabindex = element.getAttribute("tabindex");
  if (tabindex !== null && Number.parseInt(tabindex, 10) < 0) return false;
  const style = getComputedStyle(element);
  if (style.visibility === "hidden" || style.display === "none") return false;
  // jsdom has no layout, so only trust client rects where a layout engine exists.
  return IS_JSDOM || element.getClientRects().length > 0;
}

/**
 * Elements inside `root` that Tab can reach, in DOM order (positive tabindex is
 * not supported). `inertSelector` names the inert ancestors that hide a control;
 * override it to look through inertness you applied yourself.
 */
export function getTabbables(root: ParentNode, inertSelector = "[inert]"): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter((element) => isTabbable(element, inertSelector));
}
