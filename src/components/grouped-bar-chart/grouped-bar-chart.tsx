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

export type GroupedBarChartTone = ChartTone;

export interface GroupedBarChartSeries {
  /**
   * Key into each category's `values` map. Named `id`, not `key`: the Kit
   * manifest blocks `key` (React's reserved prop) at every depth, so a JSON
   * spec could not set it.
   */
  id: string;
  /** Legend / tooltip / table column label. */
  label: string;
  /** Maps to `bg-chart-{n}`. Defaults by series order (1, 2, …). */
  tone?: GroupedBarChartTone;
}

export interface GroupedBarChartCategory {
  label: string;
  values: Readonly<Record<string, number>>;
}

export interface GroupedBarChartProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Categories in axis order. Each holds one value per series `id`. */
  data: readonly GroupedBarChartCategory[];
  /** Two or more series drawn side-by-side within each category. */
  series: readonly GroupedBarChartSeries[];
  /** Vertical for short sequences; horizontal when category labels are long. */
  orientation?: "vertical" | "horizontal";
  /** Formats axis ticks, direct labels, tooltips and the accessible table. */
  valueFormat?: (value: number) => string;
  /** Category to emphasize with a band behind it. Defaults to none. */
  highlight?: string;
  /** Fired when a category group is activated (bar or category label). */
  onCategoryPress?: (label: string) => void;
}

/**
 * Side-by-side bars for two or more series sharing a category axis (e.g. revenue
 * and profit by month). Prefer `BarChart` for a single series. Bars draw
 * non-negative values only — a negative bar clamps to the baseline, while its
 * tooltip, accessible label and data table keep the real (negative) figure.
 */
export function GroupedBarChart({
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
}: GroupedBarChartProps) {
  const t = useKitMessages();
  const frameRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(ref, frameRef), [ref]);
  // Across, each bar stands on a row of its own.
  usePressSpans(frameRef, '[data-slot="grouped-bar-chart-target"][data-column]', "x");
  const format = useChartFormat(valueFormat);
  const table = useSeriesTable(data, series, format);
  const name = ariaLabel ?? title ?? t("Grouped bar chart");
  const vertical = orientation === "vertical";

  const { maximum, axisMaximum, ticks } = chartAxis(
    data.flatMap((category) => series.map((item) => drawnValue(category.values[item.id]))),
  );

  function seriesBar(
    category: GroupedBarChartCategory,
    item: GroupedBarChartSeries,
    seriesIndex: number,
    categoryHighlighted: boolean,
  ) {
    const value = drawnValue(category.values[item.id]);
    const percentage = `${(value / axisMaximum) * 100}%`;
    const tone = CHART_TONE_CLASS[chartToneFor(item.tone, seriesIndex)];
    const description = `${category.label} · ${item.label}: ${format(reportedValue(category.values[item.id]))}`;

    return (
      <Tooltip key={item.id} content={description} placement={vertical ? "top" : "right"}>
        <AriaButton
          aria-label={description}
          data-slot="grouped-bar-chart-target"
          data-column={vertical ? "" : undefined}
          onPress={onCategoryPress ? () => onCategoryPress(category.label) : undefined}
          className={cn(
            "block outline-none hover:bg-background-hover focus-visible:ring-2 focus-visible:ring-ring",
            // Fixed bar width so the cluster stays tight and centered under the category label.
            vertical ? ["h-full w-(--size-step-5) shrink-0 rounded-sm", pressSpanTarget.x] : "relative h-control w-full rounded-sm",
          )}
        >
          <span
            aria-hidden
            data-slot="grouped-bar-chart-bar"
            data-series={item.id}
            data-highlighted={categoryHighlighted || undefined}
            className={cn(

              // position-exception: chart marks and gridlines overlay the numeric plot
              "pointer-events-none absolute",
              vertical
                ?
                // direction-exception: chart x axis uses physical coordinates
                "bottom-0 left-0 h-full w-full rounded-t-sm"
                :
                // direction-exception: chart x axis uses physical coordinates
                "top-1/2 left-0 h-(--size-step-3) -translate-y-1/2 rounded-r-sm",
              // Always the legend's fill: a paler bar reads as another series.
              tone.solid,
            )}
            style={vertical ? { height: percentage } : { width: percentage }}
          />
        </AriaButton>
      </Tooltip>
    );
  }

  function categoryGroup(category: GroupedBarChartCategory, index: number) {
    const categoryHighlighted = highlight === category.label;
    return (
      <div
        key={`${category.label}-${index}`}
        data-slot="grouped-bar-chart-category"
        data-highlighted={categoryHighlighted || undefined}
        className={cn(
          "rounded-sm",
          vertical && "flex min-w-(--size-step-14) flex-1 flex-col items-center gap-2",
          categoryHighlighted && "bg-background-hover",
        )}
      >
        {vertical ? (
          <>
            <div className="flex h-(--size-step-40) w-full items-end justify-center gap-0.5">
              {series.map((item, seriesIndex) =>
                seriesBar(category, item, seriesIndex, categoryHighlighted),
              )}
            </div>
            <ChartColumnLabel slot="grouped-bar-chart" label={category.label} isHighlighted={categoryHighlighted} />
          </>
        ) : (
          <div className="flex items-center gap-2">
            <ChartRowLabel label={category.label} isHighlighted={categoryHighlighted} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              {series.map((item, seriesIndex) => seriesBar(category, item, seriesIndex, categoryHighlighted))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <ChartFrame
      ref={mergedRef}
      slot="grouped-bar-chart"
      orientation={orientation}
      name={name}
      summary={seriesSummary(data, series, format)}
      legend={<ChartLegend series={series} />}
      isEmpty={maximum === 0}
      table={table}
      className={className}
      {...props}
    >
      {vertical ? (
        <VerticalPlot slot="grouped-bar-chart" ticks={ticks} format={format}>
          <div className="relative flex gap-2">
            {data.map((category, index) => categoryGroup(category, index))}
          </div>
        </VerticalPlot>
      ) : (
        <div className={
          // direction-exception: chart x axis uses physical coordinates
          "pr-10"
        }>
          <HorizontalPlot
            slot="grouped-bar-chart"
            ticks={ticks}
            format={format}
            gridInset={
              // direction-exception: chart x axis uses physical coordinates
              "inset-0 left-28"
            }
            axisInset={
              // direction-exception: chart x axis uses physical coordinates
              "pl-28 pt-2"
            }
          >
            <div className="relative flex flex-col gap-2">
              {data.map((category, index) => categoryGroup(category, index))}
            </div>
          </HorizontalPlot>
        </div>
      )}
    </ChartFrame>
  );
}
