import { describe, expect, it } from "vitest";
import {
  CHART_TONE_CLASS,
  chartAxis,
  chartToneFor,
  drawnValue,
  reportedValue,
  signedChartAxis,
} from "./chart-scale";

describe("chart-scale", () => {
  it("rounds the axis up to four readable intervals", () => {
    // 42k / 4 = 10.5k, so the step is 15k: a 60k axis, not 80k.
    expect(chartAxis([42_000, 18_000])).toEqual({ maximum: 42_000, axisMaximum: 60_000, ticks: [0, 15_000, 30_000, 45_000, 60_000] });
    expect(chartAxis([7]).ticks).toEqual([0, 2, 4, 6, 8]);
    expect(chartAxis([0, 0])).toEqual({ maximum: 0, axisMaximum: 4, ticks: [0, 1, 2, 3, 4] });
  });

  it("keeps whole-number data on whole-number ticks", () => {
    expect(chartAxis([5]).ticks).toEqual([0, 2, 4, 6, 8]);
    expect(chartAxis([6]).ticks).toEqual([0, 2, 4, 6, 8]);
    expect(chartAxis([10]).ticks).toEqual([0, 5, 10, 15, 20]);
    expect(chartAxis([3]).ticks).toEqual([0, 1, 2, 3, 4]);
    // Large counts can still use 1.5 × a power of ten: 15, 30, 45, 60.
    expect(chartAxis([42]).ticks).toEqual([0, 15, 30, 45, 60]);
  });

  it("keeps fractional ticks for fractional data", () => {
    expect(chartAxis([0.6]).ticks).toEqual([0, 0.15, 0.3, 0.45, 0.6]);
  });

  it("clamps negatives for drawing but reports the real figure", () => {
    expect(drawnValue(-5)).toBe(0);
    expect(reportedValue(-5)).toBe(-5);
    expect(reportedValue(undefined)).toBe(0);
    expect(reportedValue(Number.NaN)).toBe(0);
  });

  it("defaults a tone by order, capped at 5", () => {
    expect(chartToneFor(undefined, 0)).toBe(1);
    expect(chartToneFor(undefined, 9)).toBe(5);
    expect(chartToneFor(3, 0)).toBe(3);
  });

  it("provides stroke token classes for all chart tones", () => {
    for (const tone of [1, 2, 3, 4, 5] as const) {
      expect(CHART_TONE_CLASS[tone].stroke).toBeTruthy();
    }
  });

  it("computes a signed axis for positive-only data", () => {
    const axis = signedChartAxis([42_000, 18_000]);
    expect(axis.hasData).toBe(true);
    expect(axis.axisMin).toBe(0);
    expect(axis.axisMax).toBe(60_000);
    expect(axis.zeroRatio).toBe(1);
    expect(axis.ticks).toEqual([0, 15_000, 30_000, 45_000, 60_000]);
  });

  it("computes a signed axis for negative-only data", () => {
    const axis = signedChartAxis([-12_000, -4_000]);
    expect(axis.hasData).toBe(true);
    expect(axis.axisMax).toBe(0);
    expect(axis.axisMin).toBeLessThanOrEqual(-12_000);
    expect(axis.zeroRatio).toBe(0);
    expect(axis.ticks).toContain(0);
    expect(axis.ticks[0]).toBe(axis.axisMin);
    expect(axis.ticks[axis.ticks.length - 1]).toBe(0);
  });

  it("computes a signed axis for mixed positive and negative values including zero", () => {
    const axis = signedChartAxis([18_000, -4_000, 12_000]);
    expect(axis.hasData).toBe(true);
    expect(axis.axisMin).toBeLessThan(0);
    expect(axis.axisMax).toBeGreaterThanOrEqual(18_000);
    expect(axis.ticks).toContain(0);
    expect(axis.zeroRatio).toBeCloseTo(axis.axisMax / (axis.axisMax - axis.axisMin), 6);
    expect(axis.zeroRatio).toBeGreaterThan(0);
    expect(axis.zeroRatio).toBeLessThan(1);
  });

  it("reports hasData=false when all values are zero or empty", () => {
    expect(signedChartAxis([0, 0]).hasData).toBe(false);
    expect(signedChartAxis([]).hasData).toBe(false);
    expect(signedChartAxis([0, 0]).ticks).toContain(0);
  });
});
