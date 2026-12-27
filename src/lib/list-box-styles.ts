import { cn } from "./cn";
import { popoverMotion } from "./overlay";
import { surfaceTier } from "./surface-styles";

/** Popover surface for listbox overlays (Select, ComboBox). */
export const listBoxPopoverClassName = cn(
  `z-popover min-w-(--trigger-width) overflow-hidden rounded-control border border-border-subtle ${surfaceTier.popover} text-popover-foreground shadow-popover outline-none`,
  popoverMotion,
  "duration-(--duration-base)",
);

export const listBoxClassName = "max-h-(--size-step-72) overflow-auto p-1 outline-none";
