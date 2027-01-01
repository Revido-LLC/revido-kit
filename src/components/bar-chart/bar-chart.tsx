"use client";

import { useKitMessages } from "../../providers/kit-messages";
import type { HTMLAttributes, Ref } from "react";
import { Button as AriaButton } from "react-aria-components";
import { ChartFrame, HorizontalPlot, useChartFormat, VerticalPlot } from "../../lib/chart-frame";
import { chartAxis, drawnValue } from "../../lib/chart-scale";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip/tooltip";

export interface BarChartProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** One non-negative quantitative series, in the intended axis order. */
  data: readonly { label: string; value: number }[];
  /** Horizontal for longer category labels; vertical for short sequences. */
  orientation?: "vertical" | "horizontal";
  /** Formats axis ticks, direct labels, tooltips and the accessible table. */
  valueFormat?: (value: number) => string;
  /** Label of the one emphasized bar. Defaults to the first maximum. */
  highlight?: string;
}

/**
 * A single-series comparison with thin cobalt bars, a zero baseline, keyboard
 * tooltips and a screen-reader data table. Use for distributions or sequences;
 * use StatCard for headline totals and avoid repeating the same totals here.
 * For two+ series on the same categories, use `GroupedBarChart`.
 */
export function BarChart({
  data,
  orientation = "vertical",
  valueFormat,
  highlight,
  title,
  "aria-label": ariaLabel,
  className,
  ref,
  ...props
}: BarChartProps) {
  const t = useKitMessages();
  const format = useChartFormat(valueFormat);
  const name = ariaLabel ?? title ?? t("Bar chart");
  const { axisMaximum, ticks, maximum } = chartAxis(data.map(({ value }) => drawnValue(value)));
  const maximumIndex = data.findIndex(({ value }) => value === maximum);
  const highlightedIndex = highlight === undefined ? maximumIndex : data.findIndex(({ label }) => label === highlight);
  const vertical = orientation === "vertical";

  function bar({ label, value }: BarChartProps["data"][number], index: number) {
    const percentage = `${(drawnValue(value) / axisMaximum) * 100}%`;
    const emphasized = index === highlightedIndex;
    const directLabel = emphasized || index === maximumIndex || index === data.length - 1;
    const description = `${label}: ${format(value)}`;

    return (
      <Tooltip content={description} placement={vertical ? "top" : "right"}>
        <AriaButton
          aria-label={description}
          data-slot="bar-chart-target"
          className={cn(
            "relative block w-full rounded-sm outline-none hover:bg-background-hover focus-visible:ring-2 focus-visible:ring-ring",
            vertical ? "h-full min-w-(--size-step-8)" : "h-control",
          )}
        >
          <span
            aria-hidden
            data-slot="bar-chart-bar"
            data-highlighted={emphasized || undefined}
            className={cn(

              // position-exception: chart marks and gridlines overlay the numeric plot
              "pointer-events-none absolute",
              vertical ?
              // direction-exception: chart x axis uses physical coordinates
              "bottom-0 left-1/2 w-full max-w-(--size-step-8) -translate-x-1/2 rounded-t-sm" :
              // direction-exception: chart x axis uses physical coordinates
              "top-1/2 left-0 h-(--size-step-3) -translate-y-1/2 rounded-r-sm",
              emphasized ? "bg-chart-1" : "bg-chart-1/45",
              "forced-data",
            )}
            style={vertical ? { height: percentage } : { width: percentage }}
          />
          {directLabel ? (
            <span
              aria-hidden
              data-slot="bar-chart-value"
              className={cn(

                // position-exception: chart marks and gridlines overlay the numeric plot
                "pointer-events-none absolute whitespace-nowrap text-2xs tabular-nums text-foreground-tertiary",
                vertical ?
                // direction-exception: chart x axis uses physical coordinates

                // position-exception: chart marks and gridlines overlay the numeric plot
                "left-1/2 -translate-x-1/2 -translate-y-1" :
                // direction-exception: chart x axis uses physical coordinates
                "top-1/2 left-[calc(100%+0.5rem)] -translate-y-1/2",
              )}
              style={vertical ? { bottom: percentage } : undefined}
            >
              {format(value)}
            </span>
          ) : null}
        </AriaButton>
      </Tooltip>
    );
  }

  return (
    <ChartFrame
      ref={ref}
      slot="bar-chart"
      orientation={orientation}
      name={name}
      summary={data.map(({ label, value }) => `${label}: ${format(value)}`).join("; ")}
      isEmpty={maximum === 0}
      table={{ head: [t("Label"), t("Value")], rows: data.map(({ label, value }) => ({ label, cells: [format(value)] })) }}
      className={className}
      {...props}
    >
      {vertical ? (
        <VerticalPlot slot="bar-chart" ticks={ticks} format={format}>
          <div className="relative flex gap-0.5">
            {data.map((item, index) => (
              <div key={`${item.label}-${index}`} className="flex min-w-(--size-step-8) flex-1 flex-col gap-2">
                <div className="h-(--size-step-40)">{bar(item, index)}</div>
                <div aria-hidden className="max-w-(--size-step-24) truncate text-center text-2xs text-foreground-tertiary" title={item.label}>{item.label}</div>
              </div>
            ))}
          </div>
        </VerticalPlot>
      ) : (
        <div className="flex gap-3">
          <div aria-hidden className="flex w-(--size-step-28) shrink-0 flex-col gap-0.5">
            {data.map(({ label }, index) => <div key={`${label}-${index}`} title={label} className="flex h-control items-center text-xs text-foreground-tertiary"><span className="truncate">{label}</span></div>)}
          </div>
          <div className={
            // direction-exception: chart x axis uses physical coordinates
            "flex min-w-0 flex-1 flex-col gap-2 pr-10"
          }>
            <HorizontalPlot slot="bar-chart" ticks={ticks} format={format} gridInset="inset-0">
              <div className="relative flex flex-col gap-0.5">
                {data.map((item, index) => <div key={`${item.label}-${index}`}>{bar(item, index)}</div>)}
              </div>
            </HorizontalPlot>
          </div>
        </div>
      )}
    </ChartFrame>
  );
}
