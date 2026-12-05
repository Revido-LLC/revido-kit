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

/**
 * Width of the modal panel (Sheet, Dialog, Peek) that hosts floating children, in px; undefined outside a
 * modal. Lets a floating layer choose a layout that fits (one month instead of two). @internal
 */
export const ModalWidthContext = createContext<number | undefined>(undefined);

/** Portal host for a floating surface opened inside a Kit modal. @internal */
export function useModalPortalContainer(): Element | undefined {
  return useContext(ModalPortalContext) ?? undefined;
}

/**
 * Edge padding, in px, for layers inside the modal: the base padding plus how far the panel itself is inset from
 * the viewport edge, so a layer keeps its margin from the panel's edge (a floating drawer inset 12px would otherwise
 * let a popover touch the drawer's border). undefined outside a modal. @internal
 */
export const ModalPaddingContext = createContext<number | undefined>(undefined);

/** Width of the enclosing modal panel in px, or undefined when not inside a Kit modal. @internal */
export function useModalWidth(): number | undefined {
  return useContext(ModalWidthContext);
}

/** Space kept between a floating layer and the edge of the viewport or modal panel, in px. @internal */
export const OVERLAY_EDGE_PADDING = 12;

/**
 * CSS custom property the modal portal host sets: the widest a floating layer may be inside that panel
 * (panel width minus the edge padding on both sides). @internal
 */
export const OVERLAY_MAX_WIDTH_VAR = "--overlay-max-width";

/**
 * Placement props every Kit floating layer shares.
 *
 * - `shouldFlip` and `containerPadding` make React Aria flip to the side with room and shift along the edge so the
 *   layer never leaves the viewport (explicit here, not left to defaults that could change).
 * - Inside a Kit modal the layer portals into the modal's viewport-origin host (see `ModalPortalProvider`), which
 *   is what lets React Aria's shift maths see the real viewport edges instead of the panel's offset origin.
 * @internal
 */
export function useOverlayPlacement() {
  return {
    UNSTABLE_portalContainer: useModalPortalContainer(),
    shouldFlip: true,
    containerPadding: useContext(ModalPaddingContext) ?? OVERLAY_EDGE_PADDING,
  } as const;
}

type OverlayStyle<V> = CSSProperties | ((values: V) => CSSProperties | undefined) | undefined;

/**
 * Style for a floating layer: drops React Aria's inline `z-index` (see `kitLayerStyle`) and caps the width to the
 * space available — the modal panel when inside one, else the viewport — so a fixed-width layer shrinks instead of
 * being cut off. `cap` is an extra CSS length ceiling (a popover size token); `style` is the consumer's own. @internal
 */
export function overlayStyle<V = unknown>(cap?: string, style?: OverlayStyle<V>): (values: V) => CSSProperties {
  const available = `var(${OVERLAY_MAX_WIDTH_VAR}, var(--popover-viewport-max))`;
  const maxWidth = cap ? `min(${cap}, ${available})` : available;
  return (values) => ({
    ...kitLayerStyle,
    maxWidth,
    ...(typeof style === "function" ? style(values) : style),
  });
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
