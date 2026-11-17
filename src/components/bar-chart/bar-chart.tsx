"use client";

import { useKitMessages } from "../../providers/kit-messages";
import type { HTMLAttributes, Ref } from "react";
import { useLocale } from "react-aria";
import { Button as AriaButton } from "react-aria-components";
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
  const { locale } = useLocale();
  const format = valueFormat ?? new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format;
  const name = ariaLabel ?? title ?? "Bar chart";
  const maximum = Math.max(0, ...data.map(({ value }) => Number.isFinite(value) ? value : 0));
  const maximumIndex = data.findIndex(({ value }) => value === maximum);
  const highlightedIndex = highlight === undefined ? maximumIndex : data.findIndex(({ label }) => label === highlight);
  const vertical = orientation === "vertical";
  const roughStep = maximum > 0 ? maximum / 4 : 1;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const niceStep = ([1, 2, 2.5, 5, 10].find((step) => step >= roughStep / magnitude) ?? 10) * magnitude;
  // Counts never imply fractional projects; measurements can retain decimals.
  const interval = data.every(({ value }) => Number.isInteger(value)) ? Math.max(1, niceStep) : niceStep;
  const axisMaximum = interval * 4;
  const ticks = Array.from({ length: 5 }, (_, index) => interval * index);

  function bar({ label, value }: BarChartProps["data"][number], index: number) {
    const percentage = `${(Math.max(0, Number.isFinite(value) ? value : 0) / axisMaximum) * 100}%`;
    const emphasized = index === highlightedIndex;
    const directLabel = emphasized || index === maximumIndex || index === data.length - 1;
    const description = `${label}: ${format(value)}`;

    return (
      <Tooltip content={description} placement={vertical ? "top" : "right"}>
        <AriaButton
          aria-label={description}
          data-slot="bar-chart-target"
          className={cn(
            "relative block w-full rounded-sm outline-none hover:bg-background-hover focus-visible:ring-3 focus-visible:ring-ring/35",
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
    <div ref={ref} data-slot="bar-chart" data-orientation={orientation} className={cn("min-w-0", className)} {...props}>
      {/* Keep the summary separate: role=img would hide focusable descendants. */}
      <div role="img" aria-label={`${name}. ${data.map(({ label, value }) => `${label}: ${format(value)}`).join("; ")}`} className="sr-only" />
      {maximum === 0 ? (
        <p data-slot="bar-chart-empty" className="py-8 text-center text-body text-foreground-tertiary">{t("No data to display")}</p>
      ) : vertical ? (
        <div className="flex gap-2 pt-5">
          <div aria-hidden data-slot="bar-chart-axis" className={
            // direction-exception: chart x axis uses physical coordinates
            "relative h-(--size-step-40) w-(--size-step-12) shrink-0 text-right text-2xs tabular-nums text-foreground-tertiary"
          }>
            {[...ticks].reverse().map((tick, index) => <span key={index} className={
              // direction-exception: chart x axis uses physical coordinates

              // position-exception: chart marks and gridlines overlay the numeric plot
              "absolute right-0 -translate-y-1/2"
            } style={{ top: `${index * 25}%` }}>{format(tick)}</span>)}
          </div>
          <div data-slot="bar-chart-scroll" className="min-w-0 flex-1 overflow-x-auto pb-1">
            <div className="relative min-w-max">
              <div aria-hidden className={
                // position-exception: chart marks and gridlines overlay the numeric plot
                "pointer-events-none absolute inset-x-0 top-0 h-(--size-step-40)"
              }>
                {ticks.slice(1).map((_, index) => (
                  <div key={index} data-slot="bar-chart-gridline" className={
                    // position-exception: chart marks and gridlines overlay the numeric plot
                    "absolute inset-x-0 border-t border-border-subtle"
                  } style={{ top: `${index * 25}%` }} />
                ))}
                <div data-slot="bar-chart-baseline" className={
                  // position-exception: chart marks and gridlines overlay the numeric plot
                  "absolute inset-x-0 bottom-0 border-t border-border-subtle"
                } />
              </div>
              <div className="relative flex gap-0.5">
                {data.map((item, index) => (
                  <div key={`${item.label}-${index}`} className="flex min-w-(--size-step-8) flex-1 flex-col gap-2">
                    <div className="h-(--size-step-40)">{bar(item, index)}</div>
                    <div aria-hidden className="max-w-(--size-step-24) truncate text-center text-2xs text-foreground-tertiary" title={item.label}>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex gap-3">
          <div aria-hidden className="flex w-(--size-step-28) shrink-0 flex-col gap-0.5">
            {data.map(({ label }, index) => <div key={`${label}-${index}`} title={label} className="flex h-control items-center text-xs text-foreground-tertiary"><span className="truncate">{label}</span></div>)}
          </div>
          <div className={
            // direction-exception: chart x axis uses physical coordinates
            "flex min-w-0 flex-1 flex-col gap-2 pr-10"
          }>
            <div className="relative">
              <div aria-hidden className={
                // position-exception: chart marks and gridlines overlay the numeric plot
                "pointer-events-none absolute inset-0"
              }>
                {ticks.slice(1).map((_, index) => <div key={index} data-slot="bar-chart-gridline" className={
                  // direction-exception: chart x axis uses physical coordinates

                  // position-exception: chart marks and gridlines overlay the numeric plot
                  "absolute inset-y-0 border-l border-border-subtle"
                } style={{
                    // direction-exception: chart gridlines use a physical x axis
                    left: `${(index + 1) * 25}%` }} />)}
                <div data-slot="bar-chart-baseline" className={
                  // direction-exception: chart x axis uses physical coordinates

                  // position-exception: chart marks and gridlines overlay the numeric plot
                  "absolute inset-y-0 left-0 border-l border-border-subtle"
                } />
              </div>
              <div className="relative flex flex-col gap-0.5">
                {data.map((item, index) => <div key={`${item.label}-${index}`}>{bar(item, index)}</div>)}
              </div>
            </div>
            <div aria-hidden className="flex justify-between text-2xs tabular-nums text-foreground-tertiary">
              {ticks.map((tick, index) => <span key={index}>{format(tick)}</span>)}
            </div>
          </div>
        </div>
      )}
      <table aria-label={t("{name} data", { name })} className="sr-only">
        <thead><tr><th scope="col">{t("Label")}</th><th scope="col">{t("Value")}</th></tr></thead>
        <tbody>{data.map(({ label, value }, index) => <tr key={`${label}-${index}`}><th scope="row">{label}</th><td>{format(value)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
