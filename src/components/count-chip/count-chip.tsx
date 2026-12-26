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
  /** `attention` is solid, for unread or needs action; `neutral` is a total; `quiet` a total as plain text. */
  tone?: "neutral" | "attention" | "quiet";
  /** 20px (`sm`, default) or 24px (`md`). */
  size?: LabelSize;
  /** Sit on an icon's corner (nav rail, tab bar): smaller, with a ring that separates it from the icon. */
  overlay?: boolean;
  /** Keep the number in the accessible name (e.g. inside a tab). Otherwise it is decorative and the label carries it. */
  announce?: boolean;
}

const TONE = {
  neutral: "bg-background-active text-foreground-secondary",
  attention: "bg-primary text-primary-foreground",
  quiet: "text-foreground-tertiary",
} as const;

/**
 * One readable count style: tabs, nav items, section headers and icon badges. Zero renders nothing for overlays.
 * Not for status labels (use Badge) or metrics (use StatCard).
 */
export function CountChip({ count, max = 99, tone = "neutral", size = "sm", overlay = false, announce = false, className, ref, ...props }: CountChipProps) {
  const format = useNumberFormatter();
  if (overlay && count <= 0) return null;
  const label = count > max ? `${format.format(max)}+` : format.format(Math.max(0, count));
  return <span {...props} ref={ref} data-slot="count-chip" data-tone={tone} aria-hidden={announce ? undefined : true}
    className={cn("inline-flex shrink-0 items-center justify-center rounded-pill leading-none tabular-nums", tone === "quiet" ? "font-medium" : "font-semibold", labelSize[size],
      overlay ?
      // position-exception: unread count overlaps its parent icon
      "pointer-events-none absolute top-0 end-0 h-(--size-step-4) min-w-(--size-step-4) px-1 text-2xs ring-2 ring-background" : "",
      TONE[tone], className)}>{label}</span>;
}
