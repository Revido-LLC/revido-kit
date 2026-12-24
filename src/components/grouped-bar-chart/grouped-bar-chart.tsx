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
  /** Category to emphasize with a quiet band and a stronger label. Bars keep their series colour. Defaults to none. */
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
  const { locale } = useLocale();
  const format =
    valueFormat ?? new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format;
  const name = ariaLabel ?? title ?? t("Grouped bar chart");
  const vertical = orientation === "vertical";

  const { maximum, axisMaximum, ticks } = chartAxis(
    data.flatMap((category) => series.map((item) => drawnValue(category.values[item.id]))),
  );

  const summary = data
    .map((category) => {
      const parts = series
        .map((item) => `${item.label} ${format(reportedValue(category.values[item.id]))}`)
        .join(", ");
      return `${category.label}: ${parts}`;
    })
    .join("; ");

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
          onPress={onCategoryPress ? () => onCategoryPress(category.label) : undefined}
          className={cn(
            "relative block outline-none hover:bg-background-hover focus-visible:ring-2 focus-visible:ring-ring",
            // Fixed bar width so the cluster stays tight and centered under the category label.
            vertical ? "h-full w-(--size-step-5) shrink-0 rounded-sm" : "h-control w-full rounded-sm",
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
            <div
              aria-hidden
              data-slot="grouped-bar-chart-category-label"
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
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              {series.map((item, seriesIndex) => seriesBar(category, item, seriesIndex, categoryHighlighted))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-slot="grouped-bar-chart"
      data-orientation={orientation}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <div role="img" aria-label={`${name}. ${summary}`} className="sr-only" />
      <div className="flex flex-wrap gap-4 text-body text-foreground-secondary">
        {series.map((item, index) => {
          const tone = CHART_TONE_CLASS[chartToneFor(item.tone, index)];
          return (
            <span key={item.id} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={cn("size-(--size-step-2) rounded-sm", tone.solid)} />
              {item.label}
            </span>
          );
        })}
      </div>
      {maximum === 0 ? (
        <p
          data-slot="grouped-bar-chart-empty"
          className="py-8 text-center text-body text-foreground-tertiary"
        >
          {t("No data to display")}
        </p>
      ) : vertical ? (
        <div className="flex gap-2 pt-5">
          <div
            aria-hidden
            data-slot="grouped-bar-chart-axis"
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
            data-slot="grouped-bar-chart-scroll"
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
                    data-slot="grouped-bar-chart-gridline"
                    className={
                      // position-exception: chart marks and gridlines overlay the numeric plot
                      "absolute inset-x-0 border-t border-border-subtle"
                    }
                    style={{ top: `${index * 25}%` }}
                  />
                ))}
                <div
                  data-slot="grouped-bar-chart-baseline"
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
        <div className={
          // direction-exception: chart x axis uses physical coordinates
          "pr-10"
        }>
          <div className="relative">
            <div aria-hidden className={
              // direction-exception: chart x axis uses physical coordinates

              // position-exception: chart marks and gridlines overlay the numeric plot
              "pointer-events-none absolute inset-0 left-28"
            }>
              {ticks.slice(1).map((_, index) => (
                <div
                  key={index}
                  data-slot="grouped-bar-chart-gridline"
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
                data-slot="grouped-bar-chart-baseline"
                className={
                  // direction-exception: chart x axis uses physical coordinates

                  // position-exception: chart marks and gridlines overlay the numeric plot
                  "absolute inset-y-0 left-0 border-l border-border-subtle"
                }
              />
            </div>
            <div className="relative flex flex-col gap-2">
              {data.map((category, index) => categoryGroup(category, index))}
            </div>
          </div>
          <div
            aria-hidden
            className={
              // direction-exception: chart x axis uses physical coordinates
              "flex justify-between pl-28 pt-2 text-2xs tabular-nums text-foreground-tertiary"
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
            </tr>
          </thead>
          <tbody>
            {data.map((category, index) => (
              <tr key={`${category.label}-${index}`}>
                <th scope="row">{category.label}</th>
                {series.map((item) => (
                  <td key={item.id}>{format(reportedValue(category.values[item.id]))}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
