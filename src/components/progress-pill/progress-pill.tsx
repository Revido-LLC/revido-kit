"use client";

import { useRef, useState, type ReactNode } from "react";
import { Focusable, ProgressBar } from "react-aria-components";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip/tooltip";

export interface ProgressPillProps {
  /** Progress from 0 to 100; out-of-range values are clamped. */
  value: number;
  /** Accessible name. @default "Progress" */
  label?: string;
  detail?: ReactNode;
  tone?: "primary" | "success" | "warning";
  className?: string;
}

const FILLS = { primary: "bg-primary", success: "bg-success", warning: "bg-warning" } as const;

/**
 * Small, tabular percentage with a progress track for a record property bar.
 * Optional detail appears in a tooltip on hover or focus. Use for known
 * completion; omit when there is no scope, and use Spinner for pending actions.
 */
export function ProgressPill({ value, label = "Progress", detail, tone = "primary", className }: ProgressPillProps) {
  const [isOpen, setOpen] = useState(false);
  const focused = useRef(false);
  const hovered = useRef(false);
  const progress = Number.isNaN(value) ? 0 : Math.min(100, Math.max(0, value));
  const hasDetail = detail !== undefined && detail !== null;
  const bar = (
    <ProgressBar
      value={progress}
      minValue={0}
      maxValue={100}
      aria-label={label}
      data-slot="progress-pill"
      data-tone={tone}
      // ProgressBar filters focus props because progress is normally passive.
      // Use its DOM render API to make optional detail reachable by keyboard.
      render={hasDetail ? (domProps) => (
        <div
          {...domProps}
          tabIndex={0}
          onFocus={() => { focused.current = true; setOpen(true); }}
          onBlur={() => { focused.current = false; if (!hovered.current) setOpen(false); }}
          onMouseEnter={() => { hovered.current = true; setOpen(true); }}
          onMouseLeave={() => { hovered.current = false; if (!focused.current) setOpen(false); }}
          onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
        />
      ) : undefined}
      className={cn(
        "inline-flex h-control-compact shrink-0 items-center gap-2 rounded-pill bg-background-sunken px-2 text-xs tabular-nums text-foreground-secondary outline-none",
        "focus-visible:ring-3 focus-visible:ring-ring/35",
        className,
      )}
    >
      {({ percentage, valueText }) => (
        <>
          <span aria-hidden className="h-1 w-16 overflow-hidden rounded-pill bg-background-active">
            <span data-slot="progress-pill-fill" className={cn("block h-full rounded-pill", FILLS[tone])} style={{ width: `${percentage ?? 0}%` }} />
          </span>
          <span aria-hidden>{valueText}</span>
        </>
      )}
    </ProgressBar>
  );

  return hasDetail ? <Tooltip content={detail} isOpen={isOpen} onOpenChange={setOpen}><Focusable>{bar}</Focusable></Tooltip> : bar;
}
