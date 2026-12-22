"use client";

import { useKitMessages } from "../../providers/kit-messages";
import type { HTMLAttributes, Ref } from "react";
import { useLocale } from "react-aria";
import { Button as AriaButton } from "react-aria-components";
import { cn } from "../../lib/cn";
import {
  CHART_TONE_CLASS,
  chartAxis,
  chartToneFor,
  drawnValue,
  reportedValue,
  type ChartTone,
} from "../../lib/chart-scale";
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
  const { locale } = useLocale();
  const format =
    valueFormat ?? new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format;
  const name = ariaLabel ?? title ?? t("Stacked bar chart");
  const vertical = orientation === "vertical";
  const totalOf = (category: StackedBarChartCategory) =>
    series.reduce((sum, item) => sum + drawnValue(category.values[item.id]), 0);
  const { maximum, axisMaximum, ticks } = chartAxis(data.map(totalOf));

  const summary = data
    .map((category) => {
      const parts = series
        .map((item) => `${item.label} ${format(reportedValue(category.values[item.id]))}`)
        .join(", ");
      return `${category.label}: ${parts}, total ${format(totalOf(category))}`;
    })
    .join("; ");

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
              "relative block shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
                // Dim with opacity, not the paler `muted` tone: a light part of a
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
                    "absolute left-1/2 -translate-x-1/2"
                  }
                  style={{ bottom: `calc(${(totalOf(category) / axisMaximum) * 100}% + 0.25rem)` }}
                >
                  {totalLabel(category)}
                </div>
              </div>
            </div>
            <div
              aria-hidden
              data-slot="stacked-bar-chart-category-label"
              className={cn(
                "w-full truncate text-center text-2xs",
                categoryHighlighted ? "font-medium text-foreground" : "text-foreground-tertiary",
              )}
              title={category.label}
            >
              {category.label}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <div
              aria-hidden
              title={category.label}
              className={cn(
                "flex h-control w-(--size-step-28) shrink-0 items-center text-xs",
                categoryHighlighted ? "font-medium text-foreground" : "text-foreground-tertiary",
              )}
            >
              <span className="truncate">{category.label}</span>
            </div>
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
    <div
      ref={ref}
      data-slot="stacked-bar-chart"
      data-orientation={orientation}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <div role="img" aria-label={`${name}. ${summary}`} className="sr-only" />
      <div className="flex flex-wrap gap-4 text-body text-foreground-secondary">
        {series.map((item, index) => (
          <span key={item.id} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className={cn("size-(--size-step-2) rounded-sm", CHART_TONE_CLASS[chartToneFor(item.tone, index)].solid)}
            />
            {item.label}
          </span>
        ))}
      </div>
      {maximum === 0 ? (
        <p
          data-slot="stacked-bar-chart-empty"
          className="py-8 text-center text-body text-foreground-tertiary"
        >
          {t("No data to display")}
        </p>
      ) : vertical ? (
        <div className="flex gap-2 pt-5">
          <div
            aria-hidden
            data-slot="stacked-bar-chart-axis"
            className={
              // direction-exception: chart x axis uses physical coordinates
              "relative h-(--size-step-40) w-(--size-step-12) shrink-0 text-right text-2xs tabular-nums text-foreground-tertiary"
            }
          >
            {[...ticks].reverse().map((tick, index) => (
              <span
                key={index}
                className={
                  // direction-exception: chart x axis uses physical coordinates

                  // position-exception: chart marks and gridlines overlay the numeric plot
                  "absolute right-0 -translate-y-1/2"
                }
                style={{ top: `${index * 25}%` }}
              >
                {format(tick)}
              </span>
            ))}
          </div>
          <div
            data-slot="stacked-bar-chart-scroll"
            className="min-w-0 flex-1 overflow-x-auto pb-1"
          >
            <div className="relative min-w-max">
              <div aria-hidden className={
                // position-exception: chart marks and gridlines overlay the numeric plot
                "pointer-events-none absolute inset-x-0 top-0 h-(--size-step-40)"
              }>
                {ticks.slice(1).map((_, index) => (
                  <div
                    key={index}
                    data-slot="stacked-bar-chart-gridline"
                    className={
                      // position-exception: chart marks and gridlines overlay the numeric plot
                      "absolute inset-x-0 border-t border-border-subtle"
                    }
                    style={{ top: `${index * 25}%` }}
                  />
                ))}
                <div
                  data-slot="stacked-bar-chart-baseline"
                  className={
                    // position-exception: chart marks and gridlines overlay the numeric plot
                    "absolute inset-x-0 bottom-0 border-t border-border-subtle"
                  }
                />
              </div>
              <div className="relative flex gap-2">
                {data.map((category, index) => categoryGroup(category, index))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="relative">
            <div aria-hidden className={
              // direction-exception: chart x axis uses physical coordinates

              // position-exception: chart marks and gridlines overlay the numeric plot
              "pointer-events-none absolute inset-y-0 left-30 right-14"
            }>
              {ticks.slice(1).map((_, index) => (
                <div
                  key={index}
                  data-slot="stacked-bar-chart-gridline"
                  className={
                    // direction-exception: chart x axis uses physical coordinates

                    // position-exception: chart marks and gridlines overlay the numeric plot
                    "absolute inset-y-0 border-l border-border-subtle"
                  }
                  style={{
                    // direction-exception: chart gridlines use a physical x axis
                    left: `${(index + 1) * 25}%` }}
                />
              ))}
              <div
                data-slot="stacked-bar-chart-baseline"
                className={
                  // direction-exception: chart x axis uses physical coordinates

                  // position-exception: chart marks and gridlines overlay the numeric plot
                  "absolute inset-y-0 left-0 border-l border-border-subtle"
                }
              />
            </div>
            <div className="relative flex flex-col gap-0.5">
              {data.map((category, index) => categoryGroup(category, index))}
            </div>
          </div>
          <div
            aria-hidden
            className={
              // direction-exception: chart x axis uses physical coordinates
              "flex justify-between pl-30 pr-14 pt-2 text-2xs tabular-nums text-foreground-tertiary"
            }
          >
            {ticks.map((tick, index) => (
              <span key={index} className={index % 2 ? "max-sm:hidden" : undefined}>{format(tick)}</span>
            ))}
          </div>
        </div>
      )}
      {/* A table ignores the 1px width of sr-only and widens the page, so a wrapper hides it. */}
      <div className="sr-only">
        <table aria-label={t("{name} data", { name })}>
          <thead>
            <tr>
              <th scope="col">{t("Category")}</th>
              {series.map((item) => (
                <th key={item.id} scope="col">
                  {item.label}
                </th>
              ))}
              <th scope="col">{t("Total")}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((category, index) => (
              <tr key={`${category.label}-${index}`}>
                <th scope="row">{category.label}</th>
                {series.map((item) => (
                  <td key={item.id}>{format(reportedValue(category.values[item.id]))}</td>
                ))}
                <td>{format(totalOf(category))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
