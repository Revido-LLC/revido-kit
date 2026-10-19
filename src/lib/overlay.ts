import type { CSSProperties } from "react";
import { cn } from "./cn";

/**
 * Shared surface for floating layers (Popover, Menu, ContextMenu, Breadcrumb
 * overflow): popover background, 6px radius, popover shadow, `z-popover`, and
 * a short CSS fade/zoom that slides away from the trigger.
 * @internal
 */
export const popoverSurface = cn(
  "z-popover rounded-control border border-border bg-popover text-body text-popover-foreground shadow-popover outline-none",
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
