"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useState, type HTMLAttributes, type Ref } from "react";
import { Button as AriaButton } from "react-aria-components";
import { ChartColumnLabel, ChartFrame, ChartLegend, seriesSummary, useChartFormat, useSeriesTable, VerticalPlot } from "../../lib/chart-frame";
import {
  CHART_TONE_CLASS,
  chartToneFor,
  reportedValue,
  signedChartAxis,
  type ChartTone,
} from "../../lib/chart-scale";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip/tooltip";

export type ComboChartTone = ChartTone;
export type ComboChartMark = "bar" | "line" | "both";

export interface ComboChartSeries {
  /**
   * Key into each category's `values` map. Named `id`, not `key`: the Kit
   * manifest blocks `key` (React's reserved prop) at every depth.
   */
  id: string;
  /** Legend, tooltip, and accessible table column label. */
  label: string;
  /** Visual representation for this series. @default "bar" */
  mark?: ComboChartMark;
  /** Maps to `chart-{n}` color tokens. Defaults by series order (1–5). */
  tone?: ComboChartTone;
  /** Draws a dashed stroke for line marks to improve colorblind legibility. */
  dashed?: boolean;
}

export interface ComboChartCategory {
  label: string;
  values: Readonly<Record<string, number>>;
}

export interface ComboChartProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Categories in axis order. Each holds one numeric value per series `id`. */
  data: readonly ComboChartCategory[];
  /** Series definitions rendered as bars, lines, or both on a shared Y-axis. */
  series: readonly ComboChartSeries[];
  /** Formats axis ticks, tooltip values, and accessible table cells. */
  valueFormat?: (value: number) => string;
  /** Optional delta formatter shown beside each series value in the category tooltip. */
  deltaFormat?: (current: number, previous: number | undefined, seriesId: string) => string | null;
  /** Category to emphasize with a band behind it. Defaults to none. */
  highlight?: string;
  /** Allows clicking legend items to toggle series visibility (keeps at least one visible). @default true */
  interactiveLegend?: boolean;
  /** Fired when a category column is activated. */
  onCategoryPress?: (label: string) => void;
}

const SVG_HEIGHT = 160;
const SVG_COL_WIDTH = 100;

const pointsAttribute = (points: readonly { x: number; y: number }[]) => points.map(({ x, y }) => `${x},${y}`).join(" ");

/**
 * Multi-series combination chart supporting positive/negative bars and overlaid lines
 * on a shared Y-axis with an emphasized zero baseline, interactive legend, and shared
 * category tooltips.
 */
export function ComboChart({
  data,
  series,
  valueFormat,
  deltaFormat,
  highlight,
  interactiveLegend = true,
  onCategoryPress,
  title,
  "aria-label": ariaLabel,
  className,
  ref,
  ...props
}: ComboChartProps) {
  const t = useKitMessages();
  const format = useChartFormat(valueFormat);
  const table = useSeriesTable(data, series, format);
  const name = ariaLabel ?? title ?? t("Combo chart");

  const [hiddenIds, setHiddenIds] = useState<ReadonlySet<string>>(() => new Set());

  const visibleSeries = series.filter((item) => !hiddenIds.has(item.id));
  const activeSeries = visibleSeries.length > 0 ? visibleSeries : series;

  function toggleSeries(id: string) {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        const remainingVisible = series.filter((item) => item.id !== id && !next.has(item.id));
        if (remainingVisible.length === 0) return prev;
        next.add(id);
      }
      return next;
    });
  }

  const axis = signedChartAxis(
    data.flatMap((category) =>
      activeSeries.map((item) => reportedValue(category.values[item.id])),
    ),
  );
  const span = axis.axisMax - axis.axisMin || 1;

  function yFraction(value: number): number {
    return (axis.axisMax - value) / span;
  }

  function linePoints(item: ComboChartSeries) {
    return data.map((category, index) => ({
      x: (index + 0.5) * SVG_COL_WIDTH,
      y: yFraction(reportedValue(category.values[item.id])) * SVG_HEIGHT,
    }));
  }

  const seriesIndexById = new Map(series.map((item, index) => [item.id, index]));
  const barSeries = activeSeries.filter((item) => (item.mark ?? "bar") !== "line");
  const lineSeries = activeSeries.filter(
    (item) => item.mark === "line" || item.mark === "both",
  );

  const svgWidth = Math.max(data.length, 1) * SVG_COL_WIDTH;

  function buildCategoryColumn(category: ComboChartCategory, categoryIndex: number) {
    const categoryHighlighted = highlight === category.label;
    const previousCategory = categoryIndex > 0 ? data[categoryIndex - 1] : undefined;

    const entries = activeSeries.map((item) => {
      const toneIndex = seriesIndexById.get(item.id) ?? 0;
      const tone = CHART_TONE_CLASS[chartToneFor(item.tone, toneIndex)];
      const current = reportedValue(category.values[item.id]);
      const previous = previousCategory ? reportedValue(previousCategory.values[item.id]) : undefined;
      const delta = deltaFormat ? deltaFormat(current, previous, item.id) : null;
      return { item, tone, current, delta };
    });

    const columnLabel = `${category.label}: ${entries
      .map(({ item, current, delta }) =>
        delta ? `${item.label} ${format(current)} (${delta})` : `${item.label} ${format(current)}`,
      )
      .join(", ")}`;

    const tooltipContent = (
      <div className="flex flex-col gap-1">
        <div className="font-medium text-foreground">{category.label}</div>
        {entries.map(({ item, tone, current, delta }) => (
          <div key={item.id} className="flex items-center justify-between gap-3 tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-foreground-secondary">
              <span aria-hidden className={cn("size-(--size-step-2) rounded-full", tone.solid)} />
              {item.label}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              {format(current)}
              {delta ? <span className="text-foreground-tertiary">{delta}</span> : null}
            </span>
          </div>
        ))}
      </div>
    );

    return (
      <div
        key={`${category.label}-${categoryIndex}`}
        data-slot="combo-chart-category"
        data-highlighted={categoryHighlighted || undefined}
        className={cn(
          "flex min-w-(--size-step-14) flex-1 flex-col items-center gap-2 rounded-sm",
          categoryHighlighted && "bg-background-hover",
        )}
      >
        <Tooltip content={tooltipContent} placement="top" size="wide">
          <AriaButton
            aria-label={columnLabel}
            data-slot="combo-chart-target"
            onPress={onCategoryPress ? () => onCategoryPress(category.label) : undefined}
            className="relative flex h-(--size-step-40) w-full items-stretch justify-center gap-0.5 rounded-sm outline-none hover:bg-background-hover/50 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {barSeries.map((item) => {
              const toneIndex = seriesIndexById.get(item.id) ?? 0;
              const tone = CHART_TONE_CLASS[chartToneFor(item.tone, toneIndex)];
              const value = reportedValue(category.values[item.id]);
              const negative = value < 0;
              const topPercent = negative ? axis.zeroRatio * 100 : yFraction(value) * 100;
              const heightPercent = (Math.abs(value) / span) * 100;

              return (
                <span
                  key={item.id}
                  aria-hidden
                  className="relative h-full w-(--size-step-5) shrink-0"
                >
                  <span
                    data-slot="combo-chart-bar"
                    data-series={item.id}
                    data-sign={negative ? "negative" : "positive"}
                    data-highlighted={categoryHighlighted || undefined}
                    className={cn(
                      // position-exception: chart marks overlay the numeric plot
                      "pointer-events-none absolute inset-x-0",
                      negative ? "rounded-b-sm" : "rounded-t-sm",
                      // Always the legend's fill: a paler bar reads as another series.
                      tone.solid,
                    )}
                    style={{
                      top: `${topPercent}%`,
                      height: `${heightPercent}%`,
                    }}
                  />
                </span>
              );
            })}
          </AriaButton>
        </Tooltip>
        <ChartColumnLabel slot="combo-chart" label={category.label} isHighlighted={categoryHighlighted} />
      </div>
    );
  }

  return (
    <ChartFrame
      ref={ref}
      slot="combo-chart"
      name={name}
      summary={seriesSummary(data, activeSeries, format)}
      legend={<ChartLegend slot="combo-chart-legend" gap="gap-3" series={series} toggle={interactiveLegend ? { hiddenIds, onToggle: toggleSeries } : undefined} />}
      isEmpty={!axis.hasData || data.length === 0}
      table={table}
      className={className}
      {...props}
    >
      <VerticalPlot slot="combo-chart" ticks={axis.ticks} positionOf={yFraction} format={format}>
        <div className="relative flex gap-2">
          {data.map((category, index) => buildCategoryColumn(category, index))}
        </div>

        {lineSeries.length > 0 && (
          // Cut off sideways, or the half gaps would make a plot that fits scroll.
          <div className={
            // position-exception: chart marks and gridlines overlay the numeric plot
            "pointer-events-none absolute inset-x-0 top-0 h-(--size-step-40) overflow-x-clip"
          }>
            <svg
              aria-hidden="true"
              data-slot="combo-chart-overlay"
              viewBox={`0 0 ${svgWidth} ${SVG_HEIGHT}`}
              preserveAspectRatio="none"
              className={
                // Half a gap wider than the columns at both ends, so each point is at the center of its column. Mirrored where they are.
                // position-exception: chart marks and gridlines overlay the numeric plot
                "absolute -inset-x-1 top-0 h-full w-[calc(100%+var(--size-step-2))] overflow-visible rtl:-scale-x-100"
              }
            >
              {/* A page-coloured edge under every line and point keeps them readable on a bar of the same hue. */}
              {lineSeries.map((item) => (
                <g key={item.id} className="fill-background stroke-background">
                  <polyline
                    data-slot="combo-chart-line-edge"
                    fill="none"
                    strokeWidth={6}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    points={pointsAttribute(linePoints(item))}
                  />
                  {linePoints(item).map((pt, pointIndex) => (
                    <circle key={pointIndex} data-slot="combo-chart-dot-edge" cx={pt.x} cy={pt.y} r={3} strokeWidth={4} vectorEffect="non-scaling-stroke" />
                  ))}
                </g>
              ))}
              {lineSeries.map((item) => {
                const toneIndex = seriesIndexById.get(item.id) ?? 0;
                const tone = CHART_TONE_CLASS[chartToneFor(item.tone, toneIndex)];
                const points = linePoints(item);
                return (
                  <g key={item.id} className={tone.text}>
                    <polyline
                      data-slot="combo-chart-line"
                      data-series={item.id}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      strokeDasharray={item.dashed ? "5 3" : undefined}
                      vectorEffect="non-scaling-stroke"
                      points={pointsAttribute(points)}
                    />
                    {points.map((pt, pointIndex) => (
                      <circle
                        key={`${item.id}-${pointIndex}`}
                        data-slot="combo-chart-dot"
                        data-series={item.id}
                        cx={pt.x}
                        cy={pt.y}
                        r={3}
                        fill="currentColor"
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </VerticalPlot>
    </ChartFrame>
  );
}
