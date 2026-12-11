/** Scale and value helpers the Kit's multi-series charts share. */

export type ChartTone = 1 | 2 | 3 | 4 | 5;

export const CHART_TONE_CLASS: Record<
  ChartTone,
  { solid: string; muted: string; stroke: string; text: string }
> = {
  1: { solid: "bg-chart-1", muted: "bg-chart-1/45", stroke: "stroke-chart-1", text: "text-chart-1" },
  2: { solid: "bg-chart-2", muted: "bg-chart-2/45", stroke: "stroke-chart-2", text: "text-chart-2" },
  3: { solid: "bg-chart-3", muted: "bg-chart-3/45", stroke: "stroke-chart-3", text: "text-chart-3" },
  4: { solid: "bg-chart-4", muted: "bg-chart-4/45", stroke: "stroke-chart-4", text: "text-chart-4" },
  5: { solid: "bg-chart-5", muted: "bg-chart-5/45", stroke: "stroke-chart-5", text: "text-chart-5" },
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

function cleanFloat(value: number): number {
  const rounded = Number(value.toPrecision(12));
  return Object.is(rounded, -0) ? 0 : rounded;
}

function niceInterval(span: number, wholeOnly: boolean): number {
  const roughStep = span > 0 ? span / 4 : 1;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const isWhole = (step: number) => Number.isInteger(Number((step * magnitude).toPrecision(12)));
  const niceStep =
    (NICE_STEPS.find((step) => step >= roughStep / magnitude && (!wholeOnly || isWhole(step))) ?? 10) *
    magnitude;
  return wholeOnly ? Math.max(1, niceStep) : niceStep;
}

/**
 * Four equal intervals up to a round maximum above the largest drawn value
 * (1, 1.5, 2, 2.5, 5 or 10 × a power of ten), so gridlines land on readable ticks.
 * Whole-number data only uses whole-number steps (a maximum of 6 gets 2, not 1.5).
 */
export function chartAxis(drawn: readonly number[]): { axisMaximum: number; ticks: number[]; maximum: number } {
  const maximum = Math.max(0, ...drawn);
  const wholeOnly = drawn.every((value) => Number.isInteger(value));
  const interval = niceInterval(maximum, wholeOnly);
  return {
    maximum,
    axisMaximum: cleanFloat(interval * 4),
    // toPrecision drops float noise such as 0.44999999999999996.
    ticks: Array.from({ length: 5 }, (_, index) => cleanFloat(interval * index)),
  };
}

export interface SignedChartAxis {
  axisMin: number;
  axisMax: number;
  ticks: number[];
  /** Fraction from top `[0..1]` where `y = 0` sits (1 when all values >= 0, 0 when all values <= 0). */
  zeroRatio: number;
  hasData: boolean;
}

/**
 * Signed Y-axis supporting positive and negative values while always including `0`.
 * Uses nice round intervals (`NICE_STEPS`) so gridlines and zero reference align cleanly.
 */
export function signedChartAxis(values: readonly number[]): SignedChartAxis {
  const finite = values.map(reportedValue);
  const rawMin = Math.min(0, ...finite);
  const rawMax = Math.max(0, ...finite);
  const hasData = rawMax > 0 || rawMin < 0;

  if (!hasData) {
    return {
      axisMin: 0,
      axisMax: 4,
      ticks: [0, 1, 2, 3, 4],
      zeroRatio: 1,
      hasData: false,
    };
  }

  if (rawMin === 0) {
    const positive = chartAxis(finite);
    return {
      axisMin: 0,
      axisMax: positive.axisMaximum,
      ticks: positive.ticks,
      zeroRatio: 1,
      hasData: true,
    };
  }

  if (rawMax === 0) {
    const mirrored = chartAxis(finite.map((value) => Math.abs(value)));
    return {
      axisMin: cleanFloat(-mirrored.axisMaximum),
      axisMax: 0,
      ticks: [...mirrored.ticks].reverse().map((tick) => cleanFloat(-tick)),
      zeroRatio: 0,
      hasData: true,
    };
  }

  const wholeOnly = finite.every((value) => Number.isInteger(value));
  const interval = niceInterval(rawMax - rawMin, wholeOnly);
  const positiveSteps = Math.ceil(rawMax / interval);
  const negativeSteps = Math.ceil(Math.abs(rawMin) / interval);
  const axisMax = cleanFloat(positiveSteps * interval);
  const axisMin = cleanFloat(-negativeSteps * interval);
  const ticks = Array.from({ length: positiveSteps + negativeSteps + 1 }, (_, index) =>
    cleanFloat((index - negativeSteps) * interval),
  );

  return {
    axisMin,
    axisMax,
    ticks,
    zeroRatio: axisMax / (axisMax - axisMin),
    hasData: true,
  };
}
