"use client";

import type { HTMLAttributes, Ref } from "react";
import { useNumberFormatter } from "react-aria";
import { cn } from "../../lib/cn";
import { labelSize, type LabelSize } from "../../lib/chip-styles";

export interface CountChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  ref?: Ref<HTMLSpanElement>;
  /** The count. Values above `max` show as `{max}+`. */
  count: number;
  /** Largest value shown exactly. Default 99. */
  max?: number;
  /** `attention` is a solid primary pill for unread/needs-action counts; `neutral` for plain totals. */
  tone?: "neutral" | "attention";
  /** Control size for the count chip; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: LabelSize;
  /** Sit on an icon's corner (nav rail, tab bar): smaller, with a ring that separates it from the icon. */
  overlay?: boolean;
  /** Keep the number in the accessible name (e.g. inside a tab). Otherwise it is decorative and the label carries it. */
  announce?: boolean;
}

/**
 * One readable count style: tabs, nav items, section headers and icon badges. Zero renders nothing for overlays.
 * Not for status labels (use Badge) or metrics (use StatCard).
 */
export function CountChip({ count, max = 99, tone = "neutral", size = "sm", overlay = false, announce = false, className, ref, ...props }: CountChipProps) {
  const format = useNumberFormatter();
  if (overlay && count <= 0) return null;
  const label = count > max ? `${format.format(max)}+` : format.format(Math.max(0, count));
  return <span {...props} ref={ref} data-slot="count-chip" data-tone={tone} aria-hidden={announce ? undefined : true}
    className={cn("inline-flex shrink-0 items-center justify-center rounded-pill font-semibold leading-none tabular-nums", labelSize[size],
      overlay ?
      // position-exception: unread count overlaps its parent icon
      "pointer-events-none absolute top-0 end-0 px-1 text-2xs ring-2 ring-background" : "",
      tone === "attention" ? "bg-primary text-primary-foreground" : "bg-background-active text-foreground-secondary", className)}>{label}</span>;
}
