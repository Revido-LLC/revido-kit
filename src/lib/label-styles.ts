/** Compact label sizes shared by Badge and CountChip. Avatar has an identity scale. */
export const labelSize = {
  sm: "h-(--size-step-5) px-1.5 text-2xs",
  md: "h-(--size-step-6) px-2 text-xs",
} as const;
export type LabelSize = keyof typeof labelSize;
