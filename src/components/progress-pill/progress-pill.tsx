"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { useRef, useState, type ReactNode } from "react";
import { Focusable, ProgressBar } from "react-aria-components";
import { useFocusRing } from "react-aria";
import { cn } from "../../lib/cn";
import { interactiveMotion } from "../../lib/surface-styles";
import { Tooltip } from "../tooltip/tooltip";

export interface ProgressPillProps {
  /** Progress from 0 to 100; out-of-range values are clamped. */
  value: number;
  /** Accessible name. @default "Progress" */
  label?: string;
  /** Supporting detail shown by progress pill; provide it when the main value needs clarification. */
  detail?: ReactNode;
  /** Visible and accessible completion text, e.g. "11% of items". */
  valueText?: string;
  /** Reveal detail or descriptive valueText on hover/focus. Defaults on for detail or text longer than the percentage. */
  tooltip?: boolean;
  /** Semantic colour treatment for the progress pill; choose it to convey status or action intent. */
  tone?: "primary" | "success" | "warning";
  /** Bordered bar chip, or a chip-less ghost track inside a rail value. @default "outline" */
  variant?: "outline" | "ghost";
  className?: string;
}

const FILLS = { primary: "bg-primary", success: "bg-success", warning: "bg-warning" } as const;

/**
 * Small, tabular percentage with a progress track for a record property bar.
 * Optional detail appears in a tooltip on hover or focus. Use for known
 * completion; omit when there is no scope, and use Spinner for pending actions.
 */
export function ProgressPill({ value, label: labelMessageOverride, detail, valueText: customValueText, tooltip, tone = "primary", variant = "outline", className }: ProgressPillProps) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Progress") : labelMessageOverride;
  const { focusProps, isFocusVisible } = useFocusRing();
  const [isOpen, setOpen] = useState(false);
  const focused = useRef(false);
  const hovered = useRef(false);
  const progress = Number.isNaN(value) ? 0 : Math.min(100, Math.max(0, value));
  const tooltipContent = detail ?? customValueText ?? `${Math.round(progress)}%`;
  const hasDetail = tooltip !== false && tooltipContent != null && (tooltip === true || detail != null || (customValueText?.length ?? 0) > `${Math.round(progress)}%`.length);
  const bar = (
    <ProgressBar
      value={progress}
      minValue={0}
      maxValue={100}
      aria-label={label}
      valueLabel={customValueText}
      data-slot="progress-pill"
      data-tone={tone}
      // ProgressBar filters focus props because progress is normally passive.
      // Use its DOM render API to make optional detail reachable by keyboard.
      render={hasDetail ? (domProps) => (
        <div
          {...domProps}
          tabIndex={0}
          data-focus-visible={isFocusVisible || undefined}
          onFocus={(event) => { focusProps.onFocus?.(event); focused.current = true; setOpen(true); }}
          onBlur={(event) => { focusProps.onBlur?.(event); focused.current = false; if (!hovered.current) setOpen(false); }}
          onMouseEnter={() => { hovered.current = true; setOpen(true); }}
          onMouseLeave={() => { hovered.current = false; if (!focused.current) setOpen(false); }}
          onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
        />
      ) : undefined}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-pill px-2 text-xs leading-4 tabular-nums text-foreground-secondary outline-none",
        interactiveMotion,
        "hover:bg-background-hover active:bg-background-active focus-visible:ring-3 focus-visible:ring-ring/35",
        variant === "outline" ? "border border-input py-1.25 hover:border-border-strong" : "bg-transparent py-1.5",
        className,
      )}
    >
      {({ percentage, valueText }) => (
        <>
          <span aria-hidden data-slot="progress-pill-track" className={cn("h-(--size-step-1) overflow-hidden rounded-pill bg-background-active", variant === "ghost" ? "w-(--size-step-8)" : "w-(--size-step-16)")}>
            <span data-slot="progress-pill-fill" className={cn("block h-full rounded-pill", FILLS[tone])} style={{ width: `${percentage ?? 0}%` }} />
          </span>
          <span aria-hidden data-slot="progress-pill-value">{customValueText ?? valueText}</span>
        </>
      )}
    </ProgressBar>
  );

  return hasDetail ? <Tooltip content={tooltipContent} isOpen={isOpen} onOpenChange={setOpen}><Focusable>{bar}</Focusable></Tooltip> : bar;
}
