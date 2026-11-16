/**
 * Shared visual contract for Tabs and exclusive segmented controls. The static
 * look lives here; the sliding selected pill lives in `segment-indicator.tsx`.
 */
export const segmentStyles = {
  track: "inline-flex w-fit max-w-full items-center gap-0.5 rounded-pill bg-background-sunken p-0.5",
  segment: [
    // `relative` lifts the label above the sliding pill (a positioned sibling rendered before the segments).
    "relative inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-pill font-medium",
    "text-foreground-secondary outline-none select-none",
    "transition-[background-color,color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
    "hover:text-foreground hover:not-selected:bg-background-hover selected:bg-background-raised selected:text-foreground selected:shadow-card",
    // Once the sliding pill is measured it paints the raised surface; the frame/track carries `group/segments` + `data-pill`.
    "group-data-pill/segments:selected:bg-transparent group-data-pill/segments:selected:shadow-none",
    "focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:text-foreground-quaternary",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--size-step-4)",
  ],
  sizes: {
    sm: "h-(--size-step-6) px-2.5 text-xs",
    md: "h-control-compact px-3 text-body",
  },
} as const;
