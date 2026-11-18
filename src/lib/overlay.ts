import { createContext, useContext, type CSSProperties } from "react";
import { cn } from "./cn";
import { surfaceTier } from "./surface-styles";

/**
 * Shared surface for floating layers (Popover, Menu, ContextMenu, Breadcrumb
 * overflow): popover background, 6px radius, popover shadow, `z-popover`, and
 * a short CSS fade/zoom that slides away from the trigger.
 * @internal
 */
export const popoverSurface = cn(
  `z-popover rounded-control border border-border ${surfaceTier.popover} text-body text-popover-foreground shadow-popover outline-none`,
  "entering:animate-in entering:fade-in-0 entering:zoom-in-95",
  "exiting:animate-out exiting:fade-out-0 exiting:zoom-out-95",
  "placement-bottom:slide-in-from-top-1 placement-top:slide-in-from-bottom-1",
  "placement-left:slide-in-from-right-1 placement-right:slide-in-from-left-1",
  "duration-(--duration-base) ease-standard motion-reduce:animate-none",
);

/**
 * react-aria positions overlays with an inline `z-index: 100000`, which would
 * beat the Kit layer classes (`z-popover`, …). Spreading this as `style` drops
 * it so the token tiers decide stacking.
 * @internal
 */
export const kitLayerStyle: CSSProperties = { zIndex: undefined };

/** Keeps floating children in their modal's stacking context. @internal */
export const ModalPortalContext = createContext<Element | null>(null);

/** Portal host for a floating surface opened inside a Kit modal. @internal */
export function useModalPortalContainer(): Element | undefined {
  return useContext(ModalPortalContext) ?? undefined;
}

/**
 * Portaled floating layers (Kit + legacy Radix) that open above a Sheet/Dialog.
 * Used so modal dismiss does not treat nested pickers as "outside".
 * @internal
 */
const FLOATING_OVERLAY_SELECTOR = [
  '[data-slot="popover"]',
  '[data-slot="popover-content"]',
  '[data-radix-popper-content-wrapper]',
  '[data-slot="dropdown-menu-content"]',
  '[data-slot="select-content"]',
  '[data-slot="menu"]',
  '[data-slot="tooltip-content"]',
  '[role="listbox"]',
  '[role="menu"]',
].join(",");

/** True when `element` is inside a portaled popover/menu/listbox. @internal */
export function isInFloatingOverlay(element: Element): boolean {
  return !!element.closest(FLOATING_OVERLAY_SELECTOR);
}

/**
 * Whether a Sheet/Dialog should dismiss on an outside interact.
 *
 * Nested Radix `modal` popovers set `body { pointer-events: none }` so clicks on
 * the sheet chrome miss the panel and land on `html`/`body`. React Aria would
 * treat that as outside and close the whole sheet — keep it open while a nested
 * overlay owns pointer lock, and never dismiss for interacts inside the overlay.
 * @internal
 */
export function shouldCloseModalOnInteractOutside(element: Element): boolean {
  if (isInFloatingOverlay(element)) return false;
  if (typeof document !== "undefined" && document.body.style.pointerEvents === "none") {
    return false;
  }
  return true;
}
