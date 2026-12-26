import { createContext, useContext, type CSSProperties } from "react";
import { cn } from "./cn";
import { surfaceTier } from "./surface-styles";

/**
 * No transition while React Aria still hides an opening layer with `clip-path`. When it shows the layer it cancels what
 * runs, so a layer closed before that (a quick double tap) would wait for ever for a transition that never ends.
 * @internal
 */
export const stillUntilReady = "[&[style*=clip-path]]:transition-none";

/**
 * The short fade and zoom of every floating layer. Transitions, not keyframes: a layer closed while it is still
 * opening turns around from where it is.
 * @internal
 */
export const popoverMotion = cn(
  "transition-[opacity,scale,translate] ease-standard motion-reduce:transition-none",
  "entering:opacity-0 entering:scale-95 exiting:opacity-0 exiting:scale-95",
  stillUntilReady,
  // Grow from the trigger, not from the layer's own centre. React Aria sets the point; without it the centre is used.
  "origin-(--trigger-anchor-point)",
);

/**
 * Shared surface for floating layers (Popover, Menu, ContextMenu, Breadcrumb
 * overflow): popover background, 6px radius, popover shadow, `z-popover`, and
 * a short fade and zoom that slides away from the trigger.
 * @internal
 */
export const popoverSurface = cn(
  `z-popover rounded-control border border-border ${surfaceTier.popover} text-body text-popover-foreground shadow-popover outline-none`,
  popoverMotion,
  "placement-bottom:entering:-translate-y-1 placement-top:entering:translate-y-1",
  "placement-left:entering:translate-x-1 placement-right:entering:-translate-x-1",
  "duration-(--duration-base)",
);

/**
 * Widths of Popover and Menu by `size`, from the Kit layout tokens. Every fixed width is capped by
 * `--popover-viewport-max` (the viewport, or the drawer when the layer opens inside a Kit modal); `auto` follows its
 * content up to the wide limit or that cap, whichever is smaller. @internal
 */
export const popoverWidths = {
  auto: "max-w-[min(var(--popover-width-lg),var(--popover-viewport-max))]",
  xs: "w-(--popover-width-xs) max-w-(--popover-viewport-max)",
  compact: "w-(--popover-width-compact) max-w-(--popover-viewport-max)",
  sm: "w-(--popover-width-sm) max-w-(--popover-viewport-max)",
  md: "w-(--popover-width-md) max-w-(--popover-viewport-max)",
  lg: "w-(--popover-width-lg) max-w-(--popover-viewport-max)",
  xl: "w-(--popover-width-xl) max-w-(--popover-viewport-max)",
} as const;

/**
 * react-aria positions overlays with an inline `z-index: 100000`, which would
 * beat the Kit layer classes (`z-popover`, …). Spreading this as `style` drops
 * it so the token tiers decide stacking.
 * @internal
 */
export const kitLayerStyle: CSSProperties = { zIndex: undefined };

/**
 * What a Kit modal panel (Sheet, Dialog, Peek) offers the floating layers opened inside it: the portal `host`
 * (see `ModalPortalProvider`), the panel's `width` in px and the `padding` to keep from the viewport edge.
 * @internal
 */
export interface ModalPortal {
  host: Element | null;
  width: number | undefined;
  padding: number | undefined;
}

/** Keeps floating children in their modal's stacking context. @internal */
export const ModalPortalContext = createContext<ModalPortal | null>(null);

/** Portal host for a floating surface opened inside a Kit modal. @internal */
export function useModalPortalContainer(): Element | undefined {
  return useContext(ModalPortalContext)?.host ?? undefined;
}

/** Width of the enclosing modal panel in px, or undefined when not inside a Kit modal. @internal */
export function useModalWidth(): number | undefined {
  return useContext(ModalPortalContext)?.width;
}

/**
 * Where every Kit floating layer (Popover, Menu, Select, ComboBox, DatePicker, Tooltip…) opens: inside the modal's
 * portal host when there is one, keeping the modal's edge padding. Everything else (flip to the side with room,
 * shift along the edge, the 12px margin) is React Aria's default, so the layers share one behaviour and no
 * component sets its own. Width needs no prop: the host re-defines `--popover-viewport-max` for the panel.
 * @internal
 */
export function useOverlayPlacement() {
  const modal = useContext(ModalPortalContext);
  return { UNSTABLE_portalContainer: modal?.host ?? undefined, containerPadding: modal?.padding };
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
