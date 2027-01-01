"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useMemo, useRef, type HTMLAttributes, type Ref } from "react";
import { mergeRefs } from "react-aria/mergeRefs";
import { Button as AriaButton } from "react-aria-components";
import { ChartColumnLabel, ChartFrame, ChartLegend, ChartRowLabel, HorizontalPlot, seriesSummary, useChartFormat, useSeriesTable, VerticalPlot } from "../../lib/chart-frame";
import {
  CHART_TONE_CLASS,
  chartAxis,
  chartToneFor,
  drawnValue,
  reportedValue,
  type ChartTone,
} from "../../lib/chart-scale";
import { cn } from "../../lib/cn";
import { pressSpanTarget } from "../../lib/control-styles";
import { usePressSpans } from "../../lib/press-spans";
import { Tooltip } from "../tooltip/tooltip";

export type StackedBarChartTone = ChartTone;

export interface StackedBarChartSeries {
  /**
   * Key into each category's `values` map. Named `id`, not `key`: the Kit
   * manifest blocks `key` (React's reserved prop) at every depth, so a JSON
   * spec could not set it.
   */
  id: string;
  /** Legend / tooltip / table column label. */
  label: string;
  /** Maps to `bg-chart-{n}`. Defaults by series order (1, 2, …). */
  tone?: StackedBarChartTone;
}

export interface StackedBarChartCategory {
  label: string;
  values: Readonly<Record<string, number>>;
}

export interface StackedBarChartProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Categories in axis order. Each holds one value per series `id`. */
  data: readonly StackedBarChartCategory[];
  /** Segments of each bar, in drawing order: from the baseline outward. */
  series: readonly StackedBarChartSeries[];
  /** Vertical for short sequences; horizontal when category labels are long. */
  orientation?: "vertical" | "horizontal";
  /** Formats axis ticks, totals, tooltips and the accessible table. */
  valueFormat?: (value: number) => string;
  /** Category label to emphasize; the other bars dim. Defaults to none. */
  highlight?: string;
  /** Fired when a segment is activated. */
  onCategoryPress?: (label: string) => void;
}

/**
 * One bar per category, split into its series (e.g. revenue split into profit
 * and expenses). The bar's length is the sum of its parts, and the total sits
 * at the bar's end. Use `GroupedBarChart` to compare series side by side and
 * `BarChart` for a single series. Parts draw non-negative values only: a
 * negative part draws as zero, so it has no segment or tooltip; the real figure
 * stays in the accessible summary and data table.
 */
export function StackedBarChart({
  data,
  series,
  orientation = "vertical",
  valueFormat,
  highlight,
  onCategoryPress,
  title,
  "aria-label": ariaLabel,
  className,
  ref,
  ...props
}: StackedBarChartProps) {
  const t = useKitMessages();
  const frameRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(ref, frameRef), [ref]);
  usePressSpans(frameRef, '[data-slot="stacked-bar-chart-target"]', orientation === "vertical" ? "y" : "x");
  const format = useChartFormat(valueFormat);
  const name = ariaLabel ?? title ?? t("Stacked bar chart");
  const vertical = orientation === "vertical";
  const totalOf = (category: StackedBarChartCategory) =>
    series.reduce((sum, item) => sum + drawnValue(category.values[item.id]), 0);
  const { maximum, axisMaximum, ticks } = chartAxis(data.map(totalOf));
  const table = useSeriesTable(data, series, format, totalOf);

  function segments(category: StackedBarChartCategory) {
    const dimmed = highlight !== undefined && highlight !== category.label;
    const visible = series.filter((item) => drawnValue(category.values[item.id]) > 0);
    const lastVisible = visible.at(-1)?.id;
    return series.map((item, seriesIndex) => {
      const value = drawnValue(category.values[item.id]);
      if (value === 0) return null;
      const tone = CHART_TONE_CLASS[chartToneFor(item.tone, seriesIndex)];
      const size = `${(value / axisMaximum) * 100}%`;
      const description = `${category.label} · ${item.label}: ${format(reportedValue(category.values[item.id]))}`;
      return (
        <Tooltip key={item.id} content={description} placement={vertical ? "right" : "top"}>
          <AriaButton
            aria-label={description}
            data-slot="stacked-bar-chart-target"
            onPress={onCategoryPress ? () => onCategoryPress(category.label) : undefined}
            className={cn(
              "block shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring",
              pressSpanTarget[vertical ? "y" : "x"],
              vertical ? "w-full" : "h-control",
            )}
            style={vertical ? { height: size } : { width: size }}
          >
            <span
              aria-hidden
              data-slot="stacked-bar-chart-bar"
              data-series={item.id}
              data-dimmed={dimmed || undefined}
              className={cn(

                // position-exception: chart marks and gridlines overlay the numeric plot
                "pointer-events-none absolute",
                vertical
                  ? "inset-x-0 bottom-0 top-0"
                  :
                  // direction-exception: chart x axis uses physical coordinates
                  "top-1/2 left-0 right-0 h-(--size-step-3) -translate-y-1/2",
                item.id === lastVisible && (vertical ? "rounded-t-sm" :
                // direction-exception: chart x axis uses physical coordinates
                "rounded-r-sm"),
                // Dim with opacity, not a paler tone: a light part of a
                // stack would disappear against the page.
                tone.solid,
                dimmed && "opacity-60",
              )}
            />
          </AriaButton>
        </Tooltip>
      );
    });
  }

  function totalLabel(category: StackedBarChartCategory) {
    return (
      <span
        aria-hidden
        data-slot="stacked-bar-chart-total"
        className={cn(
          "text-2xs tabular-nums",
          highlight === category.label ? "font-medium text-foreground" : "text-foreground-tertiary",
        )}
      >
        {format(totalOf(category))}
      </span>
    );
  }

  function categoryGroup(category: StackedBarChartCategory, index: number) {
    const categoryHighlighted = highlight === category.label;
    return (
      <div
        key={`${category.label}-${index}`}
        data-slot="stacked-bar-chart-category"
        data-highlighted={categoryHighlighted || undefined}
        className={vertical ? "flex min-w-(--size-step-14) flex-1 flex-col items-center gap-2" : undefined}
      >
        {vertical ? (
          <>
            <div className="flex h-(--size-step-40) w-full items-end justify-center">
              <div className="relative h-full w-(--size-step-8)">
                <div className={
                  // position-exception: chart marks and gridlines overlay the numeric plot
                  "absolute inset-x-0 bottom-0 flex h-full flex-col-reverse justify-start"
                }>
                  {segments(category)}
                </div>
                <div
                  className={
                    // direction-exception: chart x axis uses physical coordinates

                    // position-exception: chart marks and gridlines overlay the numeric plot
                    "pointer-events-none absolute left-1/2 -translate-x-1/2"
                  }
                  style={{ bottom: `calc(${(totalOf(category) / axisMaximum) * 100}% + 0.25rem)` }}
                >
                  {totalLabel(category)}
                </div>
              </div>
            </div>
            <ChartColumnLabel slot="stacked-bar-chart" label={category.label} isHighlighted={categoryHighlighted} />
          </>
        ) : (
          <div className="flex items-center gap-2">
            <ChartRowLabel label={category.label} isHighlighted={categoryHighlighted} />
            {/* The total follows the last segment; pr-14 keeps room for it when a bar spans the axis. */}
            <div className={
              // direction-exception: chart x axis uses physical coordinates
              "flex min-w-0 flex-1 items-center pr-14"
            }>
              {segments(category)}
              <span className="shrink-0 ps-2">{totalLabel(category)}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <ChartFrame
      ref={mergedRef}
      slot="stacked-bar-chart"
      orientation={orientation}
      name={name}
      summary={seriesSummary(data, series, format, totalOf)}
      legend={<ChartLegend series={series} />}
      isEmpty={maximum === 0}
      table={table}
      className={className}
      {...props}
    >
      {vertical ? (
        <VerticalPlot slot="stacked-bar-chart" ticks={ticks} format={format}>
          <div className="relative flex gap-2">
            {data.map((category, index) => categoryGroup(category, index))}
          </div>
        </VerticalPlot>
      ) : (
        <div>
          <HorizontalPlot
            slot="stacked-bar-chart"
            ticks={ticks}
            format={format}
            gridInset={
              // direction-exception: chart x axis uses physical coordinates
              "inset-y-0 left-30 right-14"
            }
            axisInset={
              // direction-exception: chart x axis uses physical coordinates
              "pl-30 pr-14 pt-2"
            }
          >
            <div className="relative flex flex-col gap-0.5">
              {data.map((category, index) => categoryGroup(category, index))}
            </div>
          </HorizontalPlot>
        </div>
      )}
    </ChartFrame>
  );
}
