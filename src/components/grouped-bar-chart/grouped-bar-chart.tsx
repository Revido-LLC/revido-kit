"use client";

import type { HTMLAttributes, Ref } from "react";
import { useLocale } from "react-aria";
import { Button as AriaButton } from "react-aria-components";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip/tooltip";

export type GroupedBarChartTone = 1 | 2 | 3 | 4 | 5;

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
  /** Category label to emphasize. Defaults to none. */
  highlight?: string;
  /** Fired when a category group is activated (bar or category label). */
  onCategoryPress?: (label: string) => void;
}

const TONE_CLASS: Record<GroupedBarChartTone, { solid: string; muted: string }> = {
  1: { solid: "bg-chart-1", muted: "bg-chart-1/45" },
  2: { solid: "bg-chart-2", muted: "bg-chart-2/45" },
  3: { solid: "bg-chart-3", muted: "bg-chart-3/45" },
  4: { solid: "bg-chart-4", muted: "bg-chart-4/45" },
  5: { solid: "bg-chart-5", muted: "bg-chart-5/45" },
};

function toneFor(series: GroupedBarChartSeries, index: number): GroupedBarChartTone {
  if (series.tone) return series.tone;
  return (Math.min(index + 1, 5) as GroupedBarChartTone);
}

/** The supplied figure, or 0 when it is missing or not finite. */
function reportedValue(raw: number | undefined): number {
  return Number.isFinite(raw) ? (raw as number) : 0;
}

/** Bar length: negatives clamp to the baseline. Labels keep `reportedValue`. */
function drawnValue(raw: number | undefined): number {
  return Math.max(0, reportedValue(raw));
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
  const { locale } = useLocale();
  const format =
    valueFormat ?? new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format;
  const name = ariaLabel ?? title ?? "Grouped bar chart";
  const vertical = orientation === "vertical";

  const allValues = data.flatMap((category) =>
    series.map((item) => drawnValue(category.values[item.id])),
  );
  const maximum = Math.max(0, ...allValues);
  const roughStep = maximum > 0 ? maximum / 4 : 1;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const niceStep =
    ([1, 2, 2.5, 5, 10].find((step) => step >= roughStep / magnitude) ?? 10) * magnitude;
  const allInteger = allValues.every((value) => Number.isInteger(value));
  const interval = allInteger ? Math.max(1, niceStep) : niceStep;
  const axisMaximum = interval * 4;
  const ticks = Array.from({ length: 5 }, (_, index) => interval * index);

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
    const tone = TONE_CLASS[toneFor(item, seriesIndex)];
    const description = `${category.label} · ${item.label}: ${format(reportedValue(category.values[item.id]))}`;

    return (
      <Tooltip key={item.id} content={description} placement={vertical ? "top" : "right"}>
        <AriaButton
          aria-label={description}
          data-slot="grouped-bar-chart-target"
          onPress={onCategoryPress ? () => onCategoryPress(category.label) : undefined}
          className={cn(
            "relative block outline-none hover:bg-background-hover focus-visible:ring-3 focus-visible:ring-ring/35",
            // Fixed bar width so the cluster stays tight and centered under the category label.
            vertical ? "h-full w-5 shrink-0 rounded-sm" : "h-control w-full rounded-sm",
          )}
        >
          <span
            aria-hidden
            data-slot="grouped-bar-chart-bar"
            data-series={item.id}
            data-highlighted={categoryHighlighted || undefined}
            className={cn(
              "pointer-events-none absolute",
              vertical
                ? "bottom-0 left-0 h-full w-full rounded-t-sm"
                : "top-1/2 left-0 h-3 -translate-y-1/2 rounded-r-sm",
              categoryHighlighted ? tone.solid : tone.muted,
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
        className={vertical ? "flex min-w-14 flex-1 flex-col items-center" : undefined}
      >
        {vertical ? (
          <>
            <div className="flex h-40 w-full items-end justify-center gap-0.5">
              {series.map((item, seriesIndex) =>
                seriesBar(category, item, seriesIndex, categoryHighlighted),
              )}
            </div>
            <div
              aria-hidden
              data-slot="grouped-bar-chart-category-label"
              className={cn(
                "mt-2 w-full truncate text-center text-2xs",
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
                "flex h-control w-28 shrink-0 items-center text-xs",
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
      className={cn("min-w-0", className)}
      {...props}
    >
      <div role="img" aria-label={`${name}. ${summary}`} className="sr-only" />
      <div className="mb-3 flex flex-wrap gap-4 text-body text-foreground-secondary">
        {series.map((item, index) => {
          const tone = TONE_CLASS[toneFor(item, index)];
          return (
            <span key={item.id} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2 rounded-sm", tone.solid)} />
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
          No data to display
        </p>
      ) : vertical ? (
        <div className="flex gap-2">
          <div
            aria-hidden
            data-slot="grouped-bar-chart-axis"
            className="relative mt-5 h-40 w-12 shrink-0 text-right text-2xs tabular-nums text-foreground-tertiary"
          >
            {[...ticks].reverse().map((tick, index) => (
              <span
                key={index}
                className="absolute right-0 -translate-y-1/2"
                style={{ top: `${index * 25}%` }}
              >
                {format(tick)}
              </span>
            ))}
          </div>
          <div
            data-slot="grouped-bar-chart-scroll"
            className="min-w-0 flex-1 overflow-x-auto pt-5 pb-1"
          >
            <div className="relative min-w-max">
              <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40">
                {ticks.slice(1).map((_, index) => (
                  <div
                    key={index}
                    data-slot="grouped-bar-chart-gridline"
                    className="absolute inset-x-0 border-t border-border-subtle"
                    style={{ top: `${index * 25}%` }}
                  />
                ))}
                <div
                  data-slot="grouped-bar-chart-baseline"
                  className="absolute inset-x-0 bottom-0 border-t border-border-subtle"
                />
              </div>
              <div className="relative flex gap-2">
                {data.map((category, index) => categoryGroup(category, index))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="pr-10">
          <div className="relative">
            <div aria-hidden className="pointer-events-none absolute inset-0 left-28">
              {ticks.slice(1).map((_, index) => (
                <div
                  key={index}
                  data-slot="grouped-bar-chart-gridline"
                  className="absolute inset-y-0 border-l border-border-subtle"
                  style={{ left: `${(index + 1) * 25}%` }}
                />
              ))}
              <div
                data-slot="grouped-bar-chart-baseline"
                className="absolute inset-y-0 left-0 border-l border-border-subtle"
              />
            </div>
            <div className="relative flex flex-col gap-2">
              {data.map((category, index) => categoryGroup(category, index))}
            </div>
          </div>
          <div
            aria-hidden
            className="mt-2 ml-28 flex justify-between text-2xs tabular-nums text-foreground-tertiary"
          >
            {ticks.map((tick, index) => (
              <span key={index}>{format(tick)}</span>
            ))}
          </div>
        </div>
      )}
      <table aria-label={`${name} data`} className="sr-only">
        <thead>
          <tr>
            <th scope="col">Category</th>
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
  );
}
