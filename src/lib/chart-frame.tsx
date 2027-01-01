"use client";

import { useRef, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { useLocale } from "react-aria";
import { Button as AriaButton } from "react-aria-components";
import { useKitMessages } from "../providers/kit-messages";
import { CHART_TONE_CLASS, chartToneFor, reportedValue, type ChartTone } from "./chart-scale";
import { cn } from "./cn";
import { cachedNumberFormat } from "./intl-formatters";
import { useScrollFade } from "./use-scroll-fade";

/**
 * Everything around the marks of a Kit chart. A chart draws its own bars, lines and tooltips; its frame, legend, axes,
 * gridlines and data table come from here. `slot` is the chart's `data-slot`, and every part is named after it
 * (`bar-chart` gives `bar-chart-axis`).
 */

type ValueFormat = (value: number) => string;

interface ChartSeries {
  id: string;
  label: string;
  tone?: ChartTone;
  /** A `line` series has a stroke in the legend, every other one a square. */
  mark?: "bar" | "line" | "both";
  dashed?: boolean;
}

interface ChartCategory {
  label: string;
  values: Readonly<Record<string, number>>;
}

/** The chart's own `valueFormat`, else plain numbers in the reader's language. @internal */
export function useChartFormat(valueFormat: ValueFormat | undefined): ValueFormat {
  const { locale } = useLocale();
  return valueFormat ?? cachedNumberFormat(locale, { maximumFractionDigits: 2 }).format;
}

/** The figures of a chart with several series as one sentence. `total` adds the sum of each category. @internal */
export function seriesSummary<T extends ChartCategory>(data: readonly T[], series: readonly ChartSeries[], format: ValueFormat, total?: (category: T) => number): string {
  return data
    .map((category) => {
      const parts = series.map((item) => `${item.label} ${format(reportedValue(category.values[item.id]))}`).join(", ");
      return `${category.label}: ${parts}${total ? `, total ${format(total(category))}` : ""}`;
    })
    .join("; ");
}

export interface ChartTable {
  /** Column headings; the first names the categories. */
  head: readonly string[];
  rows: readonly { label: string; cells: readonly string[] }[];
}

/** The data table of a chart with several series. `total` adds a last column. @internal */
export function useSeriesTable<T extends ChartCategory>(data: readonly T[], series: readonly ChartSeries[], format: ValueFormat, total?: (category: T) => number): ChartTable {
  const t = useKitMessages();
  return {
    head: [t("Category"), ...series.map((item) => item.label), ...(total ? [t("Total")] : [])],
    rows: data.map((category) => ({
      label: category.label,
      cells: [...series.map((item) => format(reportedValue(category.values[item.id]))), ...(total ? [format(total(category))] : [])],
    })),
  };
}

export interface ChartFrameProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  slot: string;
  orientation?: "vertical" | "horizontal";
  /** Accessible name of the chart and its table. */
  name: string;
  /** The figures as one sentence. */
  summary: string;
  legend?: ReactNode;
  isEmpty: boolean;
  table: ChartTable;
  /** The plot, left out while there is nothing to draw. */
  children: ReactNode;
}

/** The root of a chart: its spoken summary, legend, plot or empty message, and the data table for screen readers. @internal */
export function ChartFrame({ ref, slot, orientation, name, summary, legend, isEmpty, table, className, children, ...props }: ChartFrameProps) {
  const t = useKitMessages();
  return (
    <div ref={ref} data-slot={slot} data-orientation={orientation} className={cn(legend ? "flex min-w-0 flex-col gap-3" : "min-w-0", className)} {...props}>
      {/* Keep the summary separate: role=img would hide focusable descendants. */}
      <div role="img" aria-label={`${name}. ${summary}`} className="sr-only" />
      {legend}
      {isEmpty ? (
        <p data-slot={`${slot}-empty`} className="m-0 py-8 text-center text-body text-foreground-tertiary">{t("No data to display")}</p>
      ) : children}
      {/* A table ignores the 1px width of sr-only and widens the page, so a wrapper hides it. */}
      <div className="sr-only">
        <table aria-label={t("{name} data", { name })}>
          <thead><tr>{table.head.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead>
          <tbody>
            {table.rows.map(({ label, cells }, index) => (
              <tr key={index}>
                <th scope="row">{label}</th>
                {cells.map((cell, column) => <td key={column}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export interface ChartLegendProps {
  slot?: string;
  gap?: "gap-3" | "gap-4";
  series: readonly ChartSeries[];
  /** Makes every item a button that shows or hides its series. */
  toggle?: { hiddenIds: ReadonlySet<string>; onToggle: (id: string) => void };
}

/** Names the series next to their colour. @internal */
export function ChartLegend({ slot, gap = "gap-4", series, toggle }: ChartLegendProps) {
  return (
    <div data-slot={slot} className={cn("flex flex-wrap", gap, "text-body text-foreground-secondary")}>
      {series.map((item, index) => {
        const tone = CHART_TONE_CLASS[chartToneFor(item.tone, index)];
        const swatch = item.mark === "line"
          ? <span aria-hidden className={cn("inline-block w-(--size-step-3) border-t-2", tone.text, item.dashed ? "border-dashed border-current" : "border-solid border-current")} />
          : <span aria-hidden className={cn("size-(--size-step-2) rounded-sm", tone.solid)} />;
        if (!toggle) return <span key={item.id} className="inline-flex items-center gap-1.5">{swatch}{item.label}</span>;
        const isVisible = !toggle.hiddenIds.has(item.id);
        return (
          <AriaButton
            key={item.id}
            aria-pressed={isVisible}
            onPress={() => toggle.onToggle(item.id)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-1 py-0.5 text-body outline-none transition-opacity hover:bg-background-hover focus-visible:ring-2 focus-visible:ring-ring",
              isVisible ? "text-foreground-secondary" : "text-foreground-tertiary opacity-45",
            )}
          >
            {swatch}
            {item.label}
          </AriaButton>
        );
      })}
    </div>
  );
}

const categoryTone = (isHighlighted: boolean) => isHighlighted ? "font-medium text-foreground" : "text-foreground-tertiary";

/** A category's name under its column. @internal */
export function ChartColumnLabel({ slot, label, isHighlighted }: { slot: string; label: string; isHighlighted: boolean }) {
  return <div aria-hidden data-slot={`${slot}-category-label`} className={cn("w-full truncate text-center text-2xs", categoryTone(isHighlighted))} title={label}>{label}</div>;
}

/** A category's name in front of its row. @internal */
export function ChartRowLabel({ label, isHighlighted }: { label: string; isHighlighted: boolean }) {
  return <div aria-hidden title={label} className={cn("flex h-control w-(--size-step-28) shrink-0 items-center text-xs", categoryTone(isHighlighted))}><span className="truncate">{label}</span></div>;
}

/**
 * Room in rem for the longest of some figures at the 11px of a chart, as a padding beside the longest bar. An estimate
 * from the characters, so a page sent by the server has it too: only digits all have one width.
 * @internal
 */
export function figureRoom(figures: readonly string[], atLeast: number): string {
  const widths = figures.map((figure) => Array.from(figure).reduce((sum, character) => sum + (/[\s.,:;'’]/.test(character) ? 0.2 : character > "\u2e7f" ? 0.7 : 0.44), 0));
  return `${Math.max(atLeast, Math.ceil((Math.max(0, ...widths) + 0.5) * 100) / 100)}rem`;
}

export interface VerticalPlotProps {
  slot: string;
  /** Tick values from low to high, evenly spread over the height of the plot. */
  ticks: readonly number[];
  /**
   * Where a value sits, from 0 at the top to 1 at the bottom. Pass it for an axis that can go below zero: the zero line
   * is then drawn at its own height, in place of a baseline at the bottom.
   */
  positionOf?: (value: number) => number;
  format: ValueFormat;
  /** The marks, one column per category. */
  children: ReactNode;
}

/** Value axis and gridlines around upright marks, which scroll sideways when they do not fit; the edge that has more then fades. @internal */
export function VerticalPlot({ slot, ticks, positionOf, format, children }: VerticalPlotProps) {
  const scroller = useRef<HTMLDivElement>(null);
  useScrollFade(scroller);
  const top = (tick: number, indexFromTop: number) => `${positionOf ? positionOf(tick) * 100 : (indexFromTop / (ticks.length - 1)) * 100}%`;
  const hasNegatives = ticks.some((tick) => tick < 0);
  return (
    // The room above the plot is inside the scroller, which would cut off the figure on a bar as high as the axis.
    <div className="flex gap-2">
      <div className="shrink-0 pt-5"><div aria-hidden data-slot={`${slot}-axis`} className={
        // direction-exception: chart x axis uses physical coordinates
        "relative h-(--size-step-40) w-(--size-step-12) text-right text-2xs tabular-nums text-foreground-tertiary"
      }>
        {[...ticks].reverse().map((tick, index) => (
          <span key={index} className={
            // direction-exception: chart x axis uses physical coordinates
            // position-exception: chart marks and gridlines overlay the numeric plot
            "absolute right-0 -translate-y-1/2"
          } style={{ top: top(tick, index) }}>{format(tick)}</span>
        ))}
      </div></div>
      <div ref={scroller} data-slot={`${slot}-scroll`} className="min-w-0 flex-1 overflow-x-auto scroll-fade-x pt-5 pb-1">
        <div className="relative min-w-max">
          <div aria-hidden className={
            // position-exception: chart marks and gridlines overlay the numeric plot
            "pointer-events-none absolute inset-x-0 top-0 h-(--size-step-40)"
          }>
            {positionOf ? ticks.map((tick, index) => (
              <div key={index} data-slot={`${slot}-${tick === 0 ? "zero-line" : "gridline"}`} className={cn(
                // position-exception: chart marks and gridlines overlay the numeric plot
                "absolute inset-x-0 border-t",
                tick === 0 && hasNegatives ? "border-border-strong" : "border-border-subtle",
              )} style={{ top: top(tick, index) }} />
            )) : (
              <>
                {ticks.slice(1).map((tick, index) => (
                  <div key={index} data-slot={`${slot}-gridline`} className={
                    // position-exception: chart marks and gridlines overlay the numeric plot
                    "absolute inset-x-0 border-t border-border-subtle"
                  } style={{ top: top(tick, index) }} />
                ))}
                <div data-slot={`${slot}-baseline`} className={
                  // position-exception: chart marks and gridlines overlay the numeric plot
                  "absolute inset-x-0 bottom-0 border-t border-border-subtle"
                } />
              </>
            )}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export interface HorizontalPlotProps {
  slot: string;
  /** Tick values from zero up, evenly spread over the width of the plot. */
  ticks: readonly number[];
  format: ValueFormat;
  /** Room for the names in front of the bars, which the gridlines and the axis start after. */
  labelRoom?: `var(--${string})`;
  /** Room for the figures after the bars, which the gridlines and the axis end before. */
  figuresRoom?: string;
  /** The marks, one row per category. */
  children: ReactNode;
}

/** Gridlines behind lying marks, with the value axis below. It all starts on the side the text starts on. @internal */
export function HorizontalPlot({ slot, ticks, format, labelRoom, figuresRoom, children }: HorizontalPlotProps) {
  // Long labels need their room sooner, so a narrow plot names every second tick, and a very narrow one its ends.
  const isLong = ticks.some((tick) => format(tick).length > 6);
  return (
    <>
      <div className="relative">
        <div aria-hidden className={
          // position-exception: chart marks and gridlines overlay the numeric plot
          "pointer-events-none absolute inset-y-0"
        } style={{ insetInlineStart: labelRoom ?? 0, insetInlineEnd: figuresRoom ?? 0 }}>
          {ticks.slice(1).map((_, index) => (
            <div key={index} data-slot={`${slot}-gridline`} className={
              // position-exception: chart marks and gridlines overlay the numeric plot
              "absolute inset-y-0 border-s border-border-subtle"
            } style={{
              insetInlineStart: `${((index + 1) / (ticks.length - 1)) * 100}%`,
            }} />
          ))}
          <div data-slot={`${slot}-baseline`} className={
            // position-exception: chart marks and gridlines overlay the numeric plot
            "absolute inset-y-0 start-0 border-s border-border-subtle"
          } />
        </div>
        {children}
      </div>
      <div aria-hidden className={cn("text-2xs tabular-nums text-foreground-tertiary", labelRoom && "pt-2")} style={{ paddingInlineStart: labelRoom, paddingInlineEnd: figuresRoom }}>
        <div className="@container"><div data-slot={`${slot}-axis`} className="flex justify-between">
          {ticks.map((tick, index) => <span key={index} className={cn("whitespace-nowrap", index % 2 ? cn("max-sm:hidden", isLong && "@max-xs:hidden") : isLong && index > 0 && index < ticks.length - 1 && "@max-3xs:hidden")}>{format(tick)}</span>)}
        </div></div>
      </div>
    </>
  );
}
