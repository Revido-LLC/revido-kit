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

/** Panel rectangle from layout (ignores the slide-in transform, so it is right from the first frame). */
function panelRect(panel: HTMLElement) {
  return { left: panel.offsetLeft, top: panel.offsetTop, right: panel.offsetLeft + panel.offsetWidth, bottom: panel.offsetTop + panel.offsetHeight };
}

/** Full-width Peek: everything else in the document is inert, so Peek behaves as a modal. */
export function inertEverythingElse(panel: HTMLElement, made: Set<Element>, pageRoots: ReadonlySet<Element>) {
  for (const child of Array.from(document.body.children)) {
    if (child === panel || child.contains(panel) || !pageRoots.has(child) || child.tagName === "SCRIPT" || child.tagName === "STYLE") continue;
    setInert(child, made);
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
    const inPeekColumn = x >= rect.left && x <= rect.right;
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

/** Layers a Peek's own controls open: dialogs, popovers, menus and lists, inside the panel or portaled to <body>. */
const LAYER = '[role="dialog"], [role="alertdialog"], [aria-modal="true"], [data-react-aria-top-layer], [role="listbox"], [role="menu"], [data-slot="popover"], [data-slot="popover-content"], [data-radix-popper-content-wrapper]';

/**
 * Is a layer open that owns the next outside press: a select, combobox or menu of the Peek (expanded popup trigger, or
 * an open list inside the panel) or a dialog, popover or menu portaled to <body> since the Peek opened? Disclosures,
 * tooltips and toasts do not count. That press closes the layer first and the Peek stays.
 */
export function hasOpenLayer(panel: HTMLElement, pageRoots: ReadonlySet<Element>): boolean {
  if (panel.querySelector('[aria-expanded="true"][aria-haspopup], [role="combobox"][aria-expanded="true"]')) return true;
  // The panel's own dialog is the Peek itself; a layer inside it is a nested one.
  if (Array.from(panel.querySelectorAll(LAYER)).some((layer) => layer.getAttribute("role") !== "dialog" || layer.parentElement?.closest('[role="dialog"]'))) return true;
  return Array.from(document.body.children).some((child) => child !== panel && !pageRoots.has(child) && (child.matches(LAYER) || child.querySelector(LAYER) !== null));
}
