import { cva } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Class merging that knows the Revido Kit utilities. Without this,
 * tailwind-merge would treat `text-2xs` as a colour and drop it next to
 * `text-foreground`, or keep two radii side by side.
 */
const twMerge = extendTailwindMerge<"avatar-tint">({
  extend: {
    classGroups: {
      "font-size": ["text-2xs", "text-body", "chat-text", "text-reading"],
      rounded: ["rounded-control", "rounded-card", "rounded-dialog", "rounded-pill", "rounded-button", "rounded-button-inner", "rounded-button-outer", "rounded-badge", "rounded-bubble", "rounded-frame", "chat-inset"],
      shadow: ["shadow-card", "shadow-bubble", "shadow-track", "shadow-composer", "shadow-control", "shadow-control-hover", "shadow-control-active", "shadow-control-focus", "shadow-button", "shadow-frame", "shadow-sidebar-accent", "shadow-popover", "shadow-dialog"],
      h: ["h-control", "h-control-compact", "h-control-height-sm", "h-control-height-md", "h-control-height-lg", "h-row", "touch-strip"],
      inset: ["touch-area"],
      "min-h": ["min-h-control", "min-h-control-compact", "min-h-control-height-sm", "min-h-control-height-md", "min-h-control-height-lg", "min-h-row"],
      size: ["size-control", "size-control-compact", "size-control-height-sm", "size-control-height-md", "size-control-height-lg"],
      z: ["z-raised", "z-sticky", "z-sticky-header", "z-sticky-corner", "z-popover", "z-overlay", "z-modal", "z-toast", "z-tooltip"],
      "avatar-tint": ["avatar-tint"],
    },
    // The tint of initials paints a background and a text color, so either one from a caller replaces it.
    conflictingClassGroups: { "bg-color": ["avatar-tint"], "bg-image": ["avatar-tint"], "text-color": ["avatar-tint"] },
  },
});

/** Merge class names, letting later Tailwind classes win. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * `cva` whose result goes through `cn`. A caller's `className` then replaces
 * conflicting variant classes instead of sitting beside them: a link button
 * keeps `h-auto` over the size's height, and `px-2` drops the variant's `px-0`.
 * The returned function keeps cva's prop type, so `VariantProps<typeof it>` works.
 */
export function cvaMerged<T>(
  base?: ClassValue,
  config?: Parameters<typeof cva<T>>[1],
): (props?: Parameters<ReturnType<typeof cva<T>>>[0]) => string {
  const variants = cva(base, config);
  return (props) => cn(variants(props));
}
