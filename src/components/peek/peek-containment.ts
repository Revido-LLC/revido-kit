import { getTabbables } from "../../lib/tabbable";

/** Marks nodes Peek made inert, so closing only undoes Peek's own work. */
const MARK = "data-peek-inert";
const FOREIGN_INERT = `[inert]:not([${MARK}])`;

function setInert(element: Element, made: Set<Element>) {
  if (element.hasAttribute("inert")) return;
  element.setAttribute("inert", "");
  element.setAttribute(MARK, "");
  made.add(element);
}

function unsetInert(element: Element, made: Set<Element>) {
  element.removeAttribute("inert");
  element.removeAttribute(MARK);
  made.delete(element);
}

export function releaseInert(made: Set<Element>) {
  for (const element of Array.from(made)) unsetInert(element, made);
}

/** Panel rectangle from layout (ignores the slide-in transform, so it is right from the first frame). */
function panelRect(panel: HTMLElement) {
  return { left: panel.offsetLeft, top: panel.offsetTop, right: panel.offsetLeft + panel.offsetWidth, bottom: panel.offsetTop + panel.offsetHeight };
}

/** Full-width Peek: everything else in the document is inert, so Peek behaves as a modal. */
export function inertEverythingElse(panel: HTMLElement, made: Set<Element>) {
  for (const child of Array.from(document.body.children)) {
    if (child === panel || child.contains(panel) || child.tagName === "SCRIPT" || child.tagName === "STYLE") continue;
    setInert(child, made);
  }
}

/**
 * Partial-width Peek: only page controls whose centre lies under the panel are
 * inert; everything the user can still see and reach stays interactive.
 */
export function inertCoveredControls(panel: HTMLElement, made: Set<Element>) {
  const rect = panelRect(panel);
  const hasArea = rect.right > rect.left && rect.bottom > rect.top;
  const covered = new Set<Element>();
  for (const element of hasArea ? getTabbables(document.body, FOREIGN_INERT) : []) {
    if (panel.contains(element) || element.contains(panel)) continue;
    const box = element.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) covered.add(element);
  }
  // Release controls that are no longer covered (resize, scroll, reflow).
  for (const element of Array.from(made)) if (!covered.has(element)) unsetInert(element, made);
  for (const element of covered) setInert(element, made);
}

/** Page controls that stay reachable while Peek is open, in DOM order (the Peek itself is excluded). */
export function reachablePageControls(panel: HTMLElement): HTMLElement[] {
  return getTabbables(document.body).filter((element) => !panel.contains(element) && !element.contains(panel));
}
