import { forwardRef } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";

/** The Revido assistant glyph, registered with the Kit's Icon component. */
export const RevidoAssistantIcon = forwardRef<SVGSVGElement, LucideProps>(function RevidoAssistantIcon(
  { size = 24, color = "currentColor", absoluteStrokeWidth: _absolute, nonScalingStroke: _nonScaling, ...props }, ref,
) {
  return <svg ref={ref} {...props} data-rev-icon="" width={size} height={size} viewBox="0 0 24 24" fill={color} stroke="none">
    <path d="M10.9 2.3a.8.8 0 0 1 1.4.5v7.5l-5.8 4.1a2.8 2.8 0 0 1-4.3-2.3v-.5a4.1 4.1 0 0 1 1.6-3.2z" />
    <path d="M13.1 21.7a.8.8 0 0 1-1.4-.5v-7.5l5.8-4.1a2.8 2.8 0 0 1 4.3 2.3v.5a4.1 4.1 0 0 1-1.6 3.2z" />
  </svg>;
}) as LucideIcon;
