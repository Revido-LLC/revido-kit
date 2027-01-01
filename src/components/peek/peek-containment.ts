import { isInFloatingOverlay } from "../../lib/overlay";
import { getTabbables } from "../../lib/tabbable";

/** Marks nodes Peek made inert, so closing only undoes Peek's own work. */
const MARK = "data-peek-inert";
const FOREIGN_INERT = `[inert]:not([${MARK}])`;

/** Kit and React Aria overlay markers: layers that sit above the Peek and own focus while open. */
const OVERLAY_ABOVE_PEEK = [
  '[role="dialog"]',
  '[role="alertdialog"]',
  '[aria-modal="true"]',
  '[data-react-aria-top-layer]',
  '[data-slot="dialog-overlay"]',
  '[data-slot="sheet-overlay"]',
  '[role="tooltip"]',
  '[role="status"][aria-live]',
  '[data-slot="toast"]',
  '[data-slot="toast-region"]',
].join(",");

/** Layers for messages, above everything for as long as the app runs. They stay usable beside a modal Peek. */
const MESSAGE_LAYER = '[data-react-aria-top-layer],[data-slot="toast"],[data-slot="toast-region"]';

/**
 * Page layers a Peek must leave alone: overlays marked above, floating Kit
 * layers (popover, menu, listbox, tooltip) and anything portaled into `<body>`
 * after the Peek opened. `pageRoots` are the body children present at open.
 */
export function isOverlayAbovePeek(element: Element, panel: HTMLElement, pageRoots: ReadonlySet<Element>): boolean {
  if (panel.contains(element)) return false;
  if (element.closest(OVERLAY_ABOVE_PEEK) || isInFloatingOverlay(element)) return true;
  let root: Element | null = element;
  while (root && root.parentElement !== document.body) root = root.parentElement;
  return !!root && root !== panel && !pageRoots.has(root);
}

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

/** As much of a control beside the Peek as people need to see its focus and hit it: the smallest target size of WCAG. */
const USABLE_BESIDE_PX = 24;

/** Panel rectangle from layout (ignores the slide-in transform, so it is right from the first frame). */
function panelRect(panel: HTMLElement) {
  return { left: panel.offsetLeft, top: panel.offsetTop, right: panel.offsetLeft + panel.offsetWidth, bottom: panel.offsetTop + panel.offsetHeight };
}

/** How much of a box is on the screen beside the panel, in px: on its wider free side, and not cut off by what it scrolls in. */
function widthBeside(element: Element, box: DOMRect, rect: ReturnType<typeof panelRect>) {
  const beside = (left: number, right: number) => Math.max(Math.min(right, rect.left) - left, right - Math.max(left, rect.right));
  let left = Math.max(box.left, 0);
  let right = Math.min(box.right, window.innerWidth);
  for (let at: Element | null = element; at && at !== document.body && beside(left, right) >= USABLE_BESIDE_PX; at = at.parentElement) {
    const style = getComputedStyle(at);
    if (at !== element && style.overflowX !== "visible") {
      const clip = at.getBoundingClientRect();
      left = Math.max(left, clip.left);
      right = Math.min(right, clip.right);
    }
    // Nothing around a fixed element cuts it off.
    if (style.position === "fixed") break;
  }
  return beside(left, right);
}

/** Makes `element` inert. Where a message layer sits deeper in it, what stands around that layer instead. */
function inertAroundMessages(element: Element, made: Set<Element>) {
  if (element.matches(MESSAGE_LAYER) || element.tagName === "SCRIPT" || element.tagName === "STYLE") return;
  if (!element.querySelector(MESSAGE_LAYER)) return setInert(element, made);
  // The layer may have arrived after the element was made inert.
  if (made.has(element)) unsetInert(element, made);
  for (const child of Array.from(element.children)) inertAroundMessages(child, made);
}

/** Full-width Peek: everything else in the document but the toasts is inert, so Peek behaves as a modal. */
export function inertEverythingElse(panel: HTMLElement, made: Set<Element>, pageRoots: ReadonlySet<Element>) {
  for (const child of Array.from(document.body.children)) {
    if (child === panel || child.contains(panel) || !pageRoots.has(child)) continue;
    inertAroundMessages(child, made);
  }
}

/**
 * Partial-width Peek: leave visible, uncovered controls and controls that can
 * scroll into the uncovered side of the page interactive.
 */
export function inertCoveredControls(panel: HTMLElement, made: Set<Element>, pageRoots: ReadonlySet<Element>) {
  const rect = panelRect(panel);
  const hasArea = rect.right > rect.left && rect.bottom > rect.top;
  const covered = new Set<Element>();
  for (const element of hasArea ? getTabbables(document.body, FOREIGN_INERT) : []) {
    if (panel.contains(element) || element.contains(panel) || isOverlayAbovePeek(element, panel, pageRoots)) continue;
    const box = element.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    // A page-wide list or field has its middle under the Peek, and is still there to use beside it.
    const inPeekColumn = x >= rect.left && x <= rect.right && widthBeside(element, box, rect) < USABLE_BESIDE_PX;
    if (!inPeekColumn) continue;
    const behindPeek = y >= rect.top && y <= rect.bottom;
    // Native Tab can scroll an offscreen control into the Peek before the
    // next scroll event can mark it inert.
    const outsideViewport = y < 0 || y >= window.innerHeight;
    if (behindPeek || outsideViewport) {
      covered.add(element);
      continue;
    }
    // In the inset, a containing scroller may clip the control. Restore its
    // hit testing first if an earlier layout made it inert.
    if (made.has(element)) unsetInert(element, made);
    if (!element.contains(document.elementFromPoint(x, y))) covered.add(element);
  }
  // Release controls that are no longer covered (resize, scroll, reflow).
  for (const element of Array.from(made)) if (!covered.has(element)) unsetInert(element, made);
  for (const element of covered) setInert(element, made);
}

/** Page controls that stay reachable while Peek is open, in DOM order (the Peek itself is excluded). */
export function reachablePageControls(panel: HTMLElement, pageRoots: ReadonlySet<Element>): HTMLElement[] {
  return getTabbables(document.body).filter((element) => !panel.contains(element) && !element.contains(panel) && !isOverlayAbovePeek(element, panel, pageRoots));
}
