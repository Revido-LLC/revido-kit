import { CircleCheck, Info, OctagonAlert, TriangleAlert, type LucideIcon } from "lucide-react";

/** The one glyph per meaning. Callout, Notice and InlineStatus share it, so a warning looks the same wherever it stands. */
export const toneIcon = {
  neutral: Info,
  primary: Info,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: OctagonAlert,
} as const satisfies Record<string, LucideIcon>;
