import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Class merging that knows the Revido Kit utilities. Without this,
 * tailwind-merge would treat `text-2xs` as a colour and drop it next to
 * `text-foreground`, or keep two radii side by side.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": ["text-2xs", "text-body"],
      rounded: ["rounded-control", "rounded-card", "rounded-dialog", "rounded-pill"],
      shadow: ["shadow-card", "shadow-popover", "shadow-dialog"],
      h: ["h-control", "h-control-compact", "h-row"],
      "min-h": ["min-h-control", "min-h-control-compact", "min-h-row"],
      size: ["size-control", "size-control-compact"],
      z: ["z-drawer", "z-dialog", "z-lightbox", "z-confirmation", "z-popover", "z-toast"],
    },
  },
});

/** Merge class names, letting later Tailwind classes win. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
