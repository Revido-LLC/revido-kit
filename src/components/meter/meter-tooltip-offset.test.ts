import { describe, expect, it } from "vitest";
import { meterTooltipOffset } from "./meter-tooltip-offset";

describe("meterTooltipOffset", () => {
  const segments = [{ key: "done", width: 60 }, { key: "review", width: 10 }, { key: "remaining", width: 30 }];
  it("anchors each segment at its own center, including the remainder", () => {
    expect(meterTooltipOffset(segments, "done", 100, 400)).toBe(-80);
    expect(meterTooltipOffset(segments, "review", 100, 400)).toBeCloseTo(60);
    expect(meterTooltipOffset(segments, "remaining", 100, 400)).toBeCloseTo(140);
  });
  it("keeps the full breakdown centered and handles an unavailable layout", () => {
    expect(meterTooltipOffset(segments, null, 100, 400)).toBe(0);
    expect(meterTooltipOffset(segments, "missing", 100, 400)).toBe(0);
    expect(meterTooltipOffset(segments, "done", 100, 0)).toBe(0);
  });
});
