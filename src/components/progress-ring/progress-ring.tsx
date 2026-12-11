"use client";

import type { HTMLAttributes, ReactElement, Ref } from "react";
import { ProgressBar } from "react-aria-components";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";

export type ProgressRingTone = "primary" | "success" | "warning" | "danger" | "info";
export type ProgressRingSize = "sm" | "md" | "lg";
export type ProgressRingShape = "circle" | "arc";

const TONE_STROKES: Record<ProgressRingTone, string> = {
  primary: "stroke-primary",
  success: "stroke-success",
  warning: "stroke-warning",
  danger: "stroke-destructive",
  info: "stroke-info",
};

const DIAL_SIZES: Record<ProgressRingShape, Record<ProgressRingSize, { frame: string; strokeWidth: number }>> = {
  circle: {
    sm: { frame: "size-(--size-step-6)", strokeWidth: 14 },
    md: { frame: "size-(--size-step-16)", strokeWidth: 9 },
    lg: { frame: "size-(--size-step-24)", strokeWidth: 8 },
  },
  arc: {
    sm: { frame: "w-(--size-step-7) h-(--size-step-4)", strokeWidth: 12 },
    md: { frame: "w-(--size-step-16) h-(--size-step-9)", strokeWidth: 9 },
    lg: { frame: "w-(--size-step-24) h-(--size-step-14)", strokeWidth: 8 },
  },
};

export interface ProgressRingProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  /** Current value on `[min, max]`; non-finite or out-of-range values are clamped safely. */
  value: number;
  /** Lower bound of the scale. @default 0 */
  min?: number;
  /** Upper bound of the scale; if `max <= min`, completion renders as `0%`. @default 100 */
  max?: number;
  /** Accessible name for the progressbar. @default "Progress" */
  label?: string;
  /** Full 360° ring (`"circle"`) or 180° top gauge (`"arc"`). @default "circle" */
  shape?: ProgressRingShape;
  /** Dial scale: `sm` (24px inline ring + value beside), `md` (64px centered value), `lg` (96px centered value + caption). @default "md" */
  size?: ProgressRingSize;
  /** Semantic stroke colour; never convey status by colour alone—pair with `caption` or surrounding label. @default "primary" */
  tone?: ProgressRingTone;
  /** Explicit visible and accessible value text (e.g. `"18 / 25 seats"`), replacing callback formatters for JSON composition. */
  valueText?: string;
  /** Short secondary caption shown inside `lg` dials or beneath `md`/`arc` values. */
  caption?: string;
}

/**
 * Circular or half-circle gauge for KPI ratios, usage quotas, and goal completion.
 * Use Meter for multi-segment or target-tick scales, ProgressPill for table cells,
 * and Spinner when total completion is unknown.
 */
export function ProgressRing({
  value,
  min = 0,
  max = 100,
  label: labelOverride,
  shape = "circle",
  size = "md",
  tone = "primary",
  valueText,
  caption,
  className,
  ref,
  ...props
}: ProgressRingProps): ReactElement {
  const t = useKitMessages();
  const label = labelOverride === undefined ? t("Progress") : labelOverride;

  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) ? max : 100;
  const validRange = safeMax > safeMin;
  const clampedValue = validRange && Number.isFinite(value)
    ? Math.min(safeMax, Math.max(safeMin, value))
    : safeMin;
  const rawPct = validRange ? ((clampedValue - safeMin) / (safeMax - safeMin)) * 100 : 0;
  const percentage = Math.min(100, Math.max(0, Number.isFinite(rawPct) ? rawPct : 0));
  const roundedPct = Math.round(percentage);
  const strokeDashoffset = String(Math.round((100 - percentage) * 100) / 100);
  const displayValue = valueText ?? `${roundedPct}%`;

  const dialConfig = DIAL_SIZES[shape][size];
  const radius = 50 - dialConfig.strokeWidth / 2;
  const arcPath = `M ${50 - radius} 50 A ${radius} ${radius} 0 0 1 ${50 + radius} 50`;

  return (
    <ProgressBar
      {...props}
      ref={ref}
      value={validRange ? clampedValue : 0}
      minValue={validRange ? safeMin : 0}
      maxValue={validRange ? safeMax : 100}
      aria-label={label}
      valueLabel={displayValue}
      data-slot="progress-ring"
      data-shape={shape}
      data-tone={tone}
      data-percentage={roundedPct}
      className={cn(
        "inline-flex min-w-0 items-center",
        size === "sm" ? "gap-2" : "flex-col gap-1",
        className,
      )}
    >
      <div
        data-slot="progress-ring-dial"
        className={cn("grid shrink-0 place-items-center [&>*]:col-start-1 [&>*]:row-start-1", dialConfig.frame)}
      >
        <svg
          aria-hidden="true"
          viewBox={shape === "circle" ? "0 0 100 100" : "0 0 100 56"}
          className={cn("size-full overflow-visible", shape === "circle" && "-rotate-90")}
        >
          {shape === "circle" ? (
            <>
              <circle
                data-slot="progress-ring-track"
                cx={50}
                cy={50}
                r={radius}
                fill="none"
                strokeWidth={dialConfig.strokeWidth}
                className="stroke-background-active"
              />
              <circle
                data-slot="progress-ring-fill"
                cx={50}
                cy={50}
                r={radius}
                fill="none"
                strokeWidth={dialConfig.strokeWidth}
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className={cn("transition-[stroke-dashoffset] duration-(--duration-base) ease-standard", TONE_STROKES[tone])}
              />
            </>
          ) : (
            <>
              <path
                data-slot="progress-ring-track"
                d={arcPath}
                fill="none"
                strokeWidth={dialConfig.strokeWidth}
                strokeLinecap="round"
                className="stroke-background-active"
              />
              <path
                data-slot="progress-ring-fill"
                d={arcPath}
                fill="none"
                strokeWidth={dialConfig.strokeWidth}
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className={cn("transition-[stroke-dashoffset] duration-(--duration-base) ease-standard", TONE_STROKES[tone])}
              />
            </>
          )}
        </svg>

        {size === "md" ? (
          <span
            aria-hidden="true"
            data-slot="progress-ring-value"
            className={cn("text-xs font-semibold tabular-nums text-foreground", shape === "arc" && "self-end")}
          >
            {displayValue}
          </span>
        ) : size === "lg" ? (
          <div className={cn("flex flex-col items-center gap-0.5 text-center", shape === "arc" && "self-end")}>
            <span aria-hidden="true" data-slot="progress-ring-value" className="text-sm font-semibold tabular-nums text-foreground">
              {displayValue}
            </span>
            {caption ? (
              <span data-slot="progress-ring-caption" className="text-2xs text-foreground-tertiary">
                {caption}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {size === "sm" ? (
        <span aria-hidden="true" data-slot="progress-ring-value" className="text-xs font-medium tabular-nums text-foreground">
          {displayValue}
        </span>
      ) : null}
      {size !== "lg" && caption ? (
        <span data-slot="progress-ring-caption" className="text-2xs text-foreground-tertiary">
          {caption}
        </span>
      ) : null}
    </ProgressBar>
  );
}
