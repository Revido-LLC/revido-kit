"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from "react";
import { Focusable, ProgressBar } from "react-aria-components";
import { mergeProps, useFocusRing, useLocale, usePress } from "react-aria";
import { cn } from "../../lib/cn";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { Tooltip } from "../tooltip/tooltip";
import { meterTooltipOffset } from "./meter-tooltip-offset";

/** Fixed semantic or chart token for a segment; assign by meaning, never by index. */
export type MeterTone = "neutral" | "primary" | "success" | "warning" | "danger" | "info" | "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5";

/** A named part of the scale. Values must be finite, nonnegative, and sum to at most the scale maximum. */
export interface MeterSegment {
  id: string;
  label: string;
  value: number;
  tone: MeterTone;
  /**
   * "projected" draws a lighter, outlined fill for planned or forecast amounts and is announced
   * with `projectedLabel` ("(projected)" by default). It never counts toward `value` or toward the amount remaining to `target`;
   * without a target, the unfilled ("Not started") part is what is left after solid and projected segments.
   * @default "solid"
   */
  variant?: "solid" | "projected";
}

/** A reference value on the scale: the goal line or a tick. */
export interface MeterMark {
  /** Stable key; defaults to the label. */
  id?: string;
  /** Finite, greater than 0 and at most the scale maximum. */
  value: number;
  /** Name announced in the value text, for example "Target" or "Milestone 1". */
  label: string;
}

/** Known progress on a positive scale, with optional named segments and supporting context. */
export interface MeterProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  /** Accessible name for the meter; provide it when the control needs a clear label. */
  label: string;
  /** Controlled value displayed by the meter; provide it when the application owns the current value. */
  value: number;
  /**
   * Positive upper bound of the scale. When `target` is set and `max` is omitted, the scale extends to
   * the largest of target, value, segment total and markers, so progress past the target never throws.
   * An explicit max still throws on overflow.
   * @default 100
   */
  max?: number;
  /** Goal line. Percentages in the summary, tooltip and breakdown are measured against it, so they can exceed 100%. */
  target?: MeterMark;
  /** Ticks on the scale, for example milestones beyond the target. Ids (or labels) must be unique. */
  markers?: readonly MeterMark[];
  /**
   * Print target and marker labels under the track (use at most 4 marks). Otherwise labels appear only in the tooltip and legend.
   * A label that would overlap another at the current width is hidden (target first, then scale order); its tick stays,
   * and every mark is still named in the tooltip, the legend (when shown) and accessible text. @default false
   */
  showMarkLabels?: boolean;
  /** Show the formatted zero and maximum under the scale. Useful for percentages and thresholds. @default false */
  showScaleLabels?: boolean;
  /** Formats every number in the tooltip, legend and accessible text. @default KitProvider locale number format, up to 6 fraction digits */
  valueFormat?: (value: number) => string;
  /** Name of the unfilled part; "Remaining" when `target` is set. @default "Not started" */
  remainderLabel?: string;
  /** Word after a projected segment's label, shown in parentheses. Pass a translation for non-English UIs. @default "projected" */
  projectedLabel?: string;
  /**
   * Joins an amount and the total it is measured against, both already formatted. Pass a translation for
   * non-English UIs. @default (value, total) => `${value} of ${total}`
   */
  valueOfLabel?: (value: string, total: string) => string;
  /** Summary shared by the visible header and assistive technology. */
  valueText?: string;
  /** Segments rendered by the meter; provide them when configuring its content. */
  segments?: readonly MeterSegment[];
  /** Show a neutral-text legend with token swatches. @default true */
  showLegend?: boolean;
  /** Secondary details displayed by meter; provide them when the main text needs more context. */
  details?: ReactNode;
  /** Content placed after the main label in meter; use it for metadata or a secondary control. */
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

// Projected fills keep a tone-coloured outline so the boundary stays visible at 3:1 (WCAG 1.4.11).
const PROJECTED_FILLS: Record<MeterTone, string> = {
  neutral: "bg-foreground-quaternary/25 ring-1 ring-inset ring-foreground-quaternary",
  primary: "bg-primary/25 ring-1 ring-inset ring-primary",
  success: "bg-success/25 ring-1 ring-inset ring-success",
  warning: "bg-warning/25 ring-1 ring-inset ring-warning",
  danger: "bg-destructive/25 ring-1 ring-inset ring-destructive",
  info: "bg-info/25 ring-1 ring-inset ring-info",
  "chart-1": "bg-chart-1/25 ring-1 ring-inset ring-chart-1",
  "chart-2": "bg-chart-2/25 ring-1 ring-inset ring-chart-2",
  "chart-3": "bg-chart-3/25 ring-1 ring-inset ring-chart-3",
  "chart-4": "bg-chart-4/25 ring-1 ring-inset ring-chart-4",
  "chart-5": "bg-chart-5/25 ring-1 ring-inset ring-chart-5",
};

const markKey = (mark: MeterMark) => mark.id ?? mark.label;

// Minimum horizontal room between two printed mark labels, in CSS pixels (the spacing-1 step).
const MARK_LABEL_GAP = 4;
const NO_COLLISIONS: ReadonlySet<string> = new Set();

/**
 * Keys of mark labels that overlap a label kept before them: the target is kept first, then labels in
 * scale order. Returns none when the layout cannot be measured (zero-width boxes), so nothing is hidden blindly.
 */
function collidingMarkLabels(container: HTMLElement): ReadonlySet<string> {
  const labels = [...container.querySelectorAll<HTMLElement>("[data-meter-mark-label]")].map((element) => ({
    key: element.dataset.meterMarkLabel!, isTarget: element.dataset.meterMarkTarget !== undefined, box: element.getBoundingClientRect(),
  }));
  if (labels.some((label) => label.box.width <= 0)) return NO_COLLISIONS;
  labels.sort((a, b) => Number(b.isTarget) - Number(a.isTarget) || a.box.left - b.box.left);
  const kept: DOMRect[] = [];
  const hidden = new Set<string>();
  for (const label of labels) {
    if (kept.some((box) => label.box.left < box.right + MARK_LABEL_GAP && box.left < label.box.right + MARK_LABEL_GAP)) hidden.add(label.key);
    else kept.push(label.box);
  }
  return hidden.size ? hidden : NO_COLLISIONS;
}

const sameKeys = (a: ReadonlySet<string>, b: ReadonlySet<string>) => a.size === b.size && [...a].every((key) => b.has(key));

/**
 * Thin single or stacked progress with named segment tooltips and an accessible
 * full breakdown. Hover a segment, Tab to the meter, or tap a segment for detail.
 * Use for a known scale, or for progress toward a goal that values may pass (set `target`,
 * optionally with `markers` and projected segments). Show unavailable text when scope is
 * unknown, and use Spinner for indeterminate work. Invalid or overflowing values throw RangeError.
 */

export function Meter({ label, value, max, target, markers, showMarkLabels = false, showScaleLabels = false, valueFormat, remainderLabel, projectedLabel: projectedLabelMessageOverride, valueOfLabel: valueOfLabelOverride, valueText, segments, showLegend = true, details, trailing, size = "md", showHeader = true, tooltip = true, className, ref, ...domProps }: MeterProps) {
  const t = useKitMessages();
  const valueOfLabel = valueOfLabelOverride ?? ((amount: string, total: string) => t("{value} of {total}", { value: amount, total }));
  const projectedLabel = projectedLabelMessageOverride === undefined ? t("projected") : projectedLabelMessageOverride;
  const { focusProps, isFocusVisible } = useFocusRing();
  const { pressProps, isPressed } = usePress({ isDisabled: !tooltip, preventFocusOnPress: true });
  const [isOpen, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [barWidth, setBarWidth] = useState(0);
  const focused = useRef(false);
  const hovered = useRef(false);
  const tapped = useRef<string | null>(null);
  const touchInteraction = useRef(false);
  const tapOpen = useRef<boolean | undefined>(undefined);
  const { locale } = useLocale();
  const localeFormat = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format, [locale]);
  const number = valueFormat ?? localeFormat;
  const marks = [...(target ? [target] : []), ...(markers ?? [])];
  const markLabels = useRef<HTMLDivElement>(null);
  const [collidingLabels, setCollidingLabels] = useState(NO_COLLISIONS);
  const markLayout = marks.map((mark) => `${markKey(mark)}:${mark.value}:${mark.label}`).join("|");
  if (marks.some((mark) => !Number.isFinite(mark.value) || mark.value <= 0) || new Set(marks.map(markKey)).size !== marks.length) throw new RangeError("Invalid meter mark");
  if (!Number.isFinite(value) || value < 0) throw new RangeError("Invalid meter value");
  if (segments?.some((segment) => !Number.isFinite(segment.value) || segment.value < 0) || (segments && new Set(segments.map((segment) => segment.id)).size !== segments.length)) throw new RangeError("Invalid meter segment");
  // Solid segments first; projected ones are drawn after them and never count toward progress.
  const given: readonly MeterSegment[] = segments ?? [{ id: "value", label, value, tone: "primary" }];
  const parts = [...given.filter((segment) => segment.variant !== "projected"), ...given.filter((segment) => segment.variant === "projected")];
  const total = parts.reduce((sum, segment) => sum + segment.value, 0);
  const solidTotal = parts.reduce((sum, segment) => sum + (segment.variant === "projected" ? 0 : segment.value), 0);
  const scaleMax = max ?? (target ? Math.max(target.value, value, total, ...marks.map((mark) => mark.value)) : 100);
  if (!Number.isFinite(scaleMax) || scaleMax <= 0 || value > scaleMax) throw new RangeError("Invalid meter value");
  if (marks.some((mark) => mark.value > scaleMax)) throw new RangeError("Invalid meter mark");
  if (parts.some((segment) => segment.value > scaleMax)) throw new RangeError("Invalid meter segment");
  // Allow only machine rounding error, never normalize overflowing series.
  if (total - scaleMax > Number.EPSILON * scaleMax * parts.length) throw new RangeError("Meter segments exceed max");
  // Progress is measured against the target when there is one, so it may pass 100%.
  const basis = target ? target.value : scaleMax;
  const share = (amount: number) => Math.round(amount / basis * 100);
  // Amounts within floating-point error of zero (e.g. 0.3 + 0.3 + 0.3 + 0.1 of 1) are zero: no sliver, no "0" remainder.
  const tolerance = Number.EPSILON * scaleMax * Math.max(1, parts.length);
  const unlessRoundingError = (amount: number) => amount > tolerance ? amount : 0;
  const emptyWidth = unlessRoundingError(scaleMax - total);
  // With a target, what is left to reach it (projected amounts are not achieved yet); without one, the unfilled track.
  const remainder = target ? unlessRoundingError(target.value - solidTotal) : emptyWidth;
  const remainderName = remainderLabel ?? (target ? t("Remaining") : t("Not started"));
  const summary = valueText ?? `${share(value)}%`;
  const isProjected = (segment: MeterSegment) => segment.variant === "projected";
  const projectedName = (segment: MeterSegment) => `${segment.label} (${projectedLabel})`;
  const ofBasis = (amount: number) => valueOfLabel(number(amount), number(basis));
  const breakdown = [
    ...parts.map((segment) => isProjected(segment) ? `${projectedName(segment)}: ${number(segment.value)} (${share(segment.value)}%)` : `${segment.label}: ${ofBasis(segment.value)} (${share(segment.value)}%)`),
    ...(remainder > 0 ? [`${remainderName}: ${ofBasis(remainder)} (${share(remainder)}%)`] : []),
    ...marks.map((mark) => `${mark.label}: ${number(mark.value)}`),
  ];
  const accessibleText = [summary, ...breakdown].join("; ");
  const targets = [
    ...parts.filter((segment) => segment.value > 0).map((segment) => ({
      ...segment, key: `segment:${segment.id}`, isRemainder: false, width: segment.value,
      tip: isProjected(segment) ? `${projectedName(segment)} · ${number(segment.value)} · ${share(segment.value)}%` : `${segment.label} · ${ofBasis(segment.value)} · ${share(segment.value)}%`,
    })),
    // The unfilled track spans to the scale end; its tip falls back to the summary once the target is met.
    ...(emptyWidth > 0 ? [{ id: "remainder", key: "remainder", isRemainder: true, tone: "neutral" as const, variant: undefined, width: emptyWidth, tip: remainder > 0 ? `${remainderName} · ${ofBasis(remainder)} · ${share(remainder)}%` : accessibleText }] : []),
  ];
  const active = targets.find((segment) => segment.key === activeId);
  const content = active ? active.tip : accessibleText;
  const tooltipOffset = meterTooltipOffset(targets, activeId, scaleMax, barWidth);
  const cancelTouch = () => { tapped.current = null; tapOpen.current = undefined; touchInteraction.current = false; setActiveId(null); setOpen(tooltip && focused.current); };
  const thickness = size === "sm" ? "h-(--size-step-1)" : "h-(--size-step-2)";
  useIsomorphicLayoutEffect(() => {
    const element = barRef.current;
    if (!element) return;
    const measure = () => setBarWidth(element.getBoundingClientRect().width);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [tooltip]);
  useIsomorphicLayoutEffect(() => {
    const container = markLabels.current;
    if (!container) { setCollidingLabels(NO_COLLISIONS); return; }
    const measure = () => {
      const next = collidingMarkLabels(container);
      setCollidingLabels((previous) => sameKeys(previous, next) ? previous : next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    // A label can change width without the container changing (a web font loads, the text changes).
    for (const labelElement of container.querySelectorAll("[data-meter-mark-label]")) observer.observe(labelElement);
    return () => observer.disconnect();
  }, [showMarkLabels, markLayout, scaleMax]);
  const bar = <ProgressBar ref={barRef}
    value={value} minValue={0} maxValue={scaleMax} valueLabel={accessibleText} aria-label={label}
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
    className={cn("relative flex min-h-(--size-step-4) w-full rounded-pill outline-none", tooltip && "cursor-pointer hover:bg-background-hover pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring", tooltip && isOpen && "bg-background-hover")}
  >
    <span aria-hidden data-slot="meter-track" className={cn(
    // position-exception: meter track and markers overlay the numeric scale
    "absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-pill bg-background-active", thickness)} />
    {targets.map((segment, index) => <span
      key={segment.key} aria-hidden data-meter-segment={segment.id} data-meter-remainder={segment.isRemainder || undefined}
      className="relative flex min-h-(--size-step-4) shrink-0 items-center"
      style={{ width: `${segment.width / scaleMax * 100}%` }}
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
      {!segment.isRemainder && <span data-slot="meter-fill" data-tone={segment.tone} data-variant={segment.variant === "projected" ? "projected" : undefined}
        className={cn("block w-full", thickness, segment.variant === "projected" ? PROJECTED_FILLS[segment.tone] : FILLS[segment.tone], index === 0 && "rounded-s-pill", (index === targets.length - 1 || targets[index + 1]?.isRemainder) && "rounded-e-pill", index < targets.length - 1 && "border-e-2 border-background")}
      />}
    </span>)}
    {target && <span aria-hidden data-meter-target className={cn(
    // position-exception: meter track and markers overlay the numeric scale
    "pointer-events-none absolute top-1/2 w-(--size-step-0-5) -translate-x-1/2 -translate-y-1/2 rounded-pill bg-foreground ring-1 ring-background", size === "sm" ? "h-(--size-step-3)" : "h-(--size-step-4)")} style={{
      // direction-exception: meter markers use a physical numeric x axis
      left: `${target.value / scaleMax * 100}%`,
    }} />}
    {markers?.map((mark) => <span key={markKey(mark)} aria-hidden data-meter-marker={markKey(mark)} className={cn(
    // position-exception: meter track and markers overlay the numeric scale
    "pointer-events-none absolute top-1/2 w-px -translate-x-1/2 -translate-y-1/2 bg-foreground-tertiary ring-1 ring-background", size === "sm" ? "h-(--size-step-2)" : "h-(--size-step-3)")} style={{
      // direction-exception: meter markers use a physical numeric x axis
      left: `${mark.value / scaleMax * 100}%`,
    }} />)}
  </ProgressBar>;

  return <div {...domProps} ref={ref} data-slot="meter" data-over-target={target && value > target.value || undefined} className={cn("min-w-0 flex flex-col gap-1.5", className)}>
    {showHeader && <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-2 gap-y-1 text-xs">
      <span className="min-w-0 wrap-anywhere whitespace-normal text-foreground-tertiary">{label}</span>
      <span className="min-w-0 wrap-anywhere whitespace-normal tabular-nums text-foreground">{summary}</span>
    </div>}
    {tooltip ? <Tooltip content={content} crossOffset={tooltipOffset} className="pointer-events-none wrap-anywhere" isOpen={isOpen} onOpenChange={(open) => { if (!open || !touchInteraction.current) setOpen(open); }}><Focusable>{bar}</Focusable></Tooltip> : bar}
    {showMarkLabels && marks.length > 0 && <div ref={markLabels} aria-hidden data-slot="meter-mark-labels" className="relative h-(--size-step-4) text-2xs">
      {marks.map((mark) => {
        const at = mark.value / scaleMax * 100;
        const collides = collidingLabels.has(markKey(mark));
        // Keep labels near either end of the track inside the meter. A colliding label keeps its box
        // (invisible, not removed) so the next measurement sees the same layout.
        return <span key={markKey(mark)} data-meter-mark-label={markKey(mark)} data-meter-mark-target={mark === target || undefined} data-collides={collides || undefined}
          className={cn(
          // position-exception: meter track and markers overlay the numeric scale
          "absolute top-0 whitespace-nowrap tabular-nums", mark === target ? "text-foreground" : "text-foreground-tertiary", at >= 90 ? "-translate-x-full" : at > 10 && "-translate-x-1/2", collides && "invisible")} style={{
            // direction-exception: meter labels use a physical numeric x axis
            left: `${at}%`,
          }}>{mark.label}</span>;
      })}
    </div>}
    {showScaleLabels && <div aria-hidden data-slot="meter-scale-labels" className="flex justify-between text-2xs tabular-nums text-foreground-tertiary"><span>{number(0)}</span><span>{number(scaleMax)}</span></div>}
    {segments && showLegend && <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-foreground-tertiary">
      {parts.map((segment) => <li key={segment.id} className="inline-flex min-w-0 items-center gap-1.5">
        <span aria-hidden className={cn("size-(--size-step-2) shrink-0 rounded-pill", isProjected(segment) ? PROJECTED_FILLS[segment.tone] : FILLS[segment.tone])} />
        <span className="min-w-0 wrap-anywhere">{isProjected(segment) ? `${projectedName(segment)}: ${number(segment.value)}` : `${segment.label}: ${ofBasis(segment.value)}`}</span>
      </li>)}
      {marks.map((mark) => <li key={markKey(mark)} className="inline-flex min-w-0 items-center gap-1.5">
        <span aria-hidden className={cn("h-(--size-step-3) shrink-0", mark === target ? "w-(--size-step-0-5) bg-foreground" : "w-px bg-foreground-tertiary")} />
        <span className="min-w-0 wrap-anywhere">{mark.label}: {number(mark.value)}</span>
      </li>)}
    </ul>}
    {(details || trailing) && <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-foreground-tertiary"><span className="min-w-0">{details}</span>{trailing}</div>}
  </div>;
}
