/** Shared visual contract for Tabs and exclusive segmented controls. */
export const segmentStyles = {
  track: "inline-flex w-fit items-center gap-0.5 rounded-pill bg-background-sunken p-0.5",
  segment: [
    "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-pill font-medium",
    "text-foreground-secondary outline-none select-none",
    "transition-[background-color,color,box-shadow] duration-(--duration-fast) ease-standard",
    "hovered:text-foreground data-[hovered]:not-data-[selected]:bg-background-hover selected:bg-background-raised selected:text-foreground selected:shadow-card",
    "focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:text-foreground-quaternary",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  sizes: {
    sm: "h-6 px-2.5 text-xs",
    md: "h-control-compact px-3 text-body",
  },
} as const;
