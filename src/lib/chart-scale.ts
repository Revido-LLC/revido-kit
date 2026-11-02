/** Scale and value helpers the Kit's multi-series bar charts share. */

export type ChartTone = 1 | 2 | 3 | 4 | 5;

export const CHART_TONE_CLASS: Record<ChartTone, { solid: string; muted: string }> = {
  1: { solid: "bg-chart-1", muted: "bg-chart-1/45" },
  2: { solid: "bg-chart-2", muted: "bg-chart-2/45" },
  3: { solid: "bg-chart-3", muted: "bg-chart-3/45" },
  4: { solid: "bg-chart-4", muted: "bg-chart-4/45" },
  5: { solid: "bg-chart-5", muted: "bg-chart-5/45" },
};

/** A series' tone: the one it names, else by order (1, 2, … capped at 5). */
export function chartToneFor(tone: ChartTone | undefined, index: number): ChartTone {
  return tone ?? (Math.min(index + 1, 5) as ChartTone);
}

/** The supplied figure, or 0 when it is missing or not finite. */
export function reportedValue(raw: number | undefined): number {
  return Number.isFinite(raw) ? (raw as number) : 0;
}

/** Bar length: negatives clamp to the baseline. Labels keep `reportedValue`. */
export function drawnValue(raw: number | undefined): number {
  return Math.max(0, reportedValue(raw));
}

const NICE_STEPS = [1, 1.5, 2, 2.5, 5, 10];

/**
 * Four equal intervals up to a round maximum above the largest drawn value
 * (1, 1.5, 2, 2.5, 5 or 10 × a power of ten), so gridlines land on readable ticks.
 * Whole-number data only uses whole-number steps (a maximum of 6 gets 2, not 1.5).
 */
export function chartAxis(drawn: readonly number[]): { axisMaximum: number; ticks: number[]; maximum: number } {
  const maximum = Math.max(0, ...drawn);
  const wholeOnly = drawn.every((value) => Number.isInteger(value));
  const roughStep = maximum > 0 ? maximum / 4 : 1;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const isWhole = (step: number) => Number.isInteger(Number((step * magnitude).toPrecision(12)));
  const niceStep =
    (NICE_STEPS.find((step) => step >= roughStep / magnitude && (!wholeOnly || isWhole(step))) ?? 10) *
    magnitude;
  const interval = wholeOnly ? Math.max(1, niceStep) : niceStep;
  return {
    maximum,
    axisMaximum: interval * 4,
    // toPrecision drops float noise such as 0.44999999999999996.
    ticks: Array.from({ length: 5 }, (_, index) => Number((interval * index).toPrecision(12))),
  };
}
