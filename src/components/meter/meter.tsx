"use client";

import { useRef, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from "react";
import { Focusable, ProgressBar } from "react-aria-components";
import { mergeProps, useFocusRing, usePress } from "react-aria";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip/tooltip";

/** Fixed semantic or chart token for a segment; assign by meaning, never by index. */
export type MeterTone = "neutral" | "primary" | "success" | "warning" | "danger" | "info" | "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5";

/** A named part of the scale. Values must be finite, nonnegative, and sum to at most max. */
export interface MeterSegment {
  id: string;
  label: string;
  value: number;
  tone: MeterTone;
}

/** Known progress on a positive scale, with optional named segments and supporting context. */
export interface MeterProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  label: string;
  value: number;
  /** Positive upper bound. @default 100 */
  max?: number;
  /** Summary shared by the visible header and assistive technology. */
  valueText?: string;
  segments?: readonly MeterSegment[];
  /** Show a neutral-text legend with token swatches. @default true */
  showLegend?: boolean;
  details?: ReactNode;
  trailing?: ReactNode;
  /** Fill thickness: sm = 4px, md = 8px. Hover targets remain 16px tall. @default "md" */
  size?: "sm" | "md";
  /** Show the label and summary above the track. @default true */
  showHeader?: boolean;
  /** Hover, keyboard and tap breakdown. @default true */
  tooltip?: boolean;
  className?: string;
}

const FILLS: Record<MeterTone, string> = {
  neutral: "bg-foreground-quaternary",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  info: "bg-info",
  "chart-1": "bg-chart-1",
  "chart-2": "bg-chart-2",
  "chart-3": "bg-chart-3",
  "chart-4": "bg-chart-4",
  "chart-5": "bg-chart-5",
};

/**
 * Thin single or stacked progress with named segment tooltips and an accessible
 * full breakdown. Hover a segment, Tab to the meter, or tap a segment for detail.
 * Use for a known scale; show unavailable text when scope is unknown, and use
 * Spinner for indeterminate work. Invalid or overflowing values throw RangeError.
 */
export function Meter({ label, value, max = 100, valueText, segments, showLegend = true, details, trailing, size = "md", showHeader = true, tooltip = true, className, ref, ...domProps }: MeterProps) {
  const { focusProps, isFocusVisible } = useFocusRing();
  const { pressProps, isPressed } = usePress({ isDisabled: !tooltip, preventFocusOnPress: true });
  const [isOpen, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const focused = useRef(false);
  const hovered = useRef(false);
  const tapped = useRef<string | null>(null);
  const touchInteraction = useRef(false);
  const tapOpen = useRef<boolean | undefined>(undefined);
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0 || value < 0 || value > max) throw new RangeError("Invalid meter value");
  if (segments?.some((segment) => !Number.isFinite(segment.value) || segment.value < 0 || segment.value > max) || (segments && new Set(segments.map((segment) => segment.id)).size !== segments.length)) throw new RangeError("Invalid meter segment");
  const parts: readonly MeterSegment[] = segments ?? [{ id: "value", label, value, tone: "primary" }];
  const total = parts.reduce((sum, segment) => sum + segment.value, 0);
  // Allow only machine rounding error, never normalize overflowing series.
  if (total - max > Number.EPSILON * max * parts.length) throw new RangeError("Meter segments exceed max");
  const remainder = Math.max(0, max - total);
  const number = (amount: number) => amount.toLocaleString("en-US", { maximumFractionDigits: 6 });
  const share = (amount: number) => Math.round(amount / max * 100);
  const summary = valueText ?? `${share(value)}%`;
  const breakdown = [...parts.map((segment) => `${segment.label}: ${number(segment.value)} of ${number(max)} (${share(segment.value)}%)`), ...(remainder > 0 ? [`Not started: ${number(remainder)} of ${number(max)} (${share(remainder)}%)`] : [])];
  const accessibleText = [summary, ...breakdown].join("; ");
  const targets = [...parts.filter((segment) => segment.value > 0).map((segment) => ({ ...segment, key: `segment:${segment.id}`, isRemainder: false })), ...(remainder > 0 ? [{ id: "remainder", key: "remainder", isRemainder: true, label: "Not started", value: remainder, tone: "neutral" as const }] : [])];
  const active = targets.find((segment) => segment.key === activeId);
  const content = active ? `${active.label} · ${number(active.value)} of ${number(max)} · ${share(active.value)}%` : accessibleText;
  const cancelTouch = () => { tapped.current = null; tapOpen.current = undefined; touchInteraction.current = false; setActiveId(null); setOpen(tooltip && focused.current); };
  const thickness = size === "sm" ? "h-1" : "h-2";
  const bar = <ProgressBar
    value={value} minValue={0} maxValue={max} valueLabel={accessibleText} aria-label={label}
    data-slot="meter-bar"
    render={(domProps) => <div {...mergeProps(domProps, focusProps, pressProps, {
      onFocus: () => { focused.current = true; if (tooltip && !touchInteraction.current) { setActiveId(null); setOpen(true); } },
      onBlur: () => { focused.current = false; if (touchInteraction.current || !hovered.current) setOpen(false); touchInteraction.current = false; },
      onMouseEnter: () => { hovered.current = true; },
      onMouseLeave: () => { hovered.current = false; if (!touchInteraction.current) { setActiveId(null); setOpen(focused.current); } },
      onPointerMove: (event: PointerEvent<HTMLDivElement>) => { if (event.pointerType === "mouse") touchInteraction.current = false; },
      onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => { tapped.current = null; tapOpen.current = undefined; touchInteraction.current = false; if (event.key === "Escape") { event.stopPropagation(); setOpen(false); } },
    })}
      tabIndex={tooltip ? 0 : undefined}
      data-focus-visible={tooltip && isFocusVisible || undefined}
      data-pressed={isPressed || undefined}
    />}
    className={cn("relative flex min-h-4 w-full rounded-pill outline-none", tooltip && "cursor-pointer hover:bg-background-hover pressed:bg-background-active focus-visible:ring-3 focus-visible:ring-ring/35", tooltip && isOpen && "bg-background-hover")}
  >
    <span aria-hidden data-slot="meter-track" className={cn("absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-pill bg-background-active", thickness)} />
    {targets.map((segment, index) => <span
      key={segment.key} aria-hidden data-meter-segment={segment.id} data-meter-remainder={segment.isRemainder || undefined}
      className="relative flex min-h-4 shrink-0 items-center"
      style={{ width: `${segment.value / max * 100}%` }}
      onMouseEnter={() => { if (tooltip) { setActiveId(segment.key); setOpen(true); } }}
      onPointerDown={(event) => {
        if (event.pointerType === "touch") {
          // Capture intent before tooltip press handling closes the current tip.
          touchInteraction.current = true;
          tapOpen.current = !(isOpen && activeId === segment.key);
        }
      }}
      onTouchStart={() => {
        touchInteraction.current = true;
        tapOpen.current ??= !(isOpen && activeId === segment.key);
      }}
      onPointerCancel={cancelTouch}
      onTouchCancel={cancelTouch}
      onTouchEnd={(event) => {
        if (!tooltip) return;
        // Touch focus and the emulated click arrive later than touchend.
        // Retain this segment instead of replacing it with the keyboard summary.
        event.stopPropagation();
        tapped.current = segment.key;
        touchInteraction.current = true;
        setActiveId(segment.key);
        setOpen(tapOpen.current ?? !(isOpen && activeId === segment.key));
        tapOpen.current = undefined;
      }}
      onClick={(event) => {
        if (!tooltip) return;
        // Tapping is explicit; prevent a chart inside a linked row from navigating.
        event.stopPropagation();
        if (tapped.current === segment.key) { tapped.current = null; return; }
        setOpen(!(isOpen && activeId === segment.key));
        setActiveId(segment.key);
      }}
    >
      {!segment.isRemainder && <span data-slot="meter-fill" data-tone={segment.tone}
        className={cn("block w-full", thickness, FILLS[segment.tone], index === 0 && "rounded-l-pill", (index === targets.length - 1 || targets[index + 1]?.isRemainder) && "rounded-r-pill", index < targets.length - 1 && "border-r-2 border-background")}
      />}
    </span>)}
  </ProgressBar>;

  return <div {...domProps} ref={ref} data-slot="meter" className={cn("min-w-0 space-y-1.5", className)}>
    {showHeader && <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-2 gap-y-1 text-xs">
      <span className="min-w-0 wrap-anywhere whitespace-normal text-foreground-tertiary">{label}</span>
      <span className="min-w-0 wrap-anywhere whitespace-normal tabular-nums text-foreground">{summary}</span>
    </div>}
    {tooltip ? <Tooltip content={content} className="pointer-events-none wrap-anywhere" isOpen={isOpen} onOpenChange={(open) => { if (!open || !touchInteraction.current) setOpen(open); }}><Focusable>{bar}</Focusable></Tooltip> : bar}
    {segments && showLegend && <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-foreground-tertiary">
      {segments.map((segment) => <li key={segment.id} className="inline-flex min-w-0 items-center gap-1.5">
        <span aria-hidden className={cn("size-2 shrink-0 rounded-pill", FILLS[segment.tone])} />
        <span className="min-w-0 wrap-anywhere">{segment.label}: {number(segment.value)} of {number(max)}</span>
      </li>)}
    </ul>}
    {(details || trailing) && <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-foreground-tertiary"><span className="min-w-0">{details}</span>{trailing}</div>}
  </div>;
}
