import { chipSurface, labelFrame, labelSize } from "../../lib/chip-styles";
import { cn } from "../../lib/cn";
import { focusRing, interactiveMotion } from "../../lib/surface-styles";

/** A record inside a line of text: the ring of a person or tag at the height of a label, shared by composer and read-only chips. */
export const recordChipClassName = cn(
  labelFrame,
  labelSize.md,
  chipSurface.ring,
  "gap-1 align-baseline leading-none no-underline",
  interactiveMotion,
  focusRing,
  "[:is(a,button)&]:cursor-pointer [:is(a,button)&]:hover:bg-secondary",
);
