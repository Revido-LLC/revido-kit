import { controlHeight, controlIconSize, touchTargetBlock } from "./control-styles";
import { interactiveMotion, surfaceTier } from "./surface-styles";

/**
 * Shared visual contract for Tabs and exclusive segmented controls. The static
 * look lives here; the sliding selected pill lives in `segment-indicator.tsx`.
 */
export const segmentStyles = {
  // A recessed track under a raised pill. The track is not an input surface: in dark mode
  // the control tier equals the raised tier and shadow-card is off, so the pill would vanish.
  // A dark track is barely darker than the page and equal to the app shell, so shadow-track draws a line where it ends.
  track: `inline-flex w-fit max-w-full items-center gap-0.5 rounded-button ${surfaceTier.inset} p-0.5 shadow-track`,
  /** The selected pill's surface, painted by `SegmentIndicator` once it is measured. */
  pill: `${surfaceTier.raised} shadow-card forced-chosen`,
  segment: [
    // `relative` lifts the label above the sliding pill (a positioned sibling rendered before the segments).
    "relative inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-button-inner font-medium",
    "text-foreground-secondary outline-none select-none",
    interactiveMotion,
    touchTargetBlock,
    "hover:text-foreground hover:not-selected:bg-background-hover pressed:bg-background-active selected:bg-background-raised selected:text-foreground selected:shadow-card selected:forced-chosen",
    // Once the sliding pill is measured it paints the raised surface; the frame/track carries `group/segments` + `data-pill`.
    "group-data-pill/segments:selected:bg-transparent group-data-pill/segments:selected:shadow-none group-data-pill/segments:selected:outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--size-step-4)",
  ],
  sizes: {
    sm: `${controlHeight.sm} px-2.5 text-xs ${controlIconSize.sm}`,
    md: `${controlHeight.md} px-3 text-body ${controlIconSize.md}`,
    lg: `${controlHeight.lg} px-3 text-sm ${controlIconSize.lg}`,
  },
} as const;
