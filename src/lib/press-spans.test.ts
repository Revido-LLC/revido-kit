import { describe, expect, it } from "vitest";
import { pressSpans } from "./press-spans";

const marks = (...sizes: number[]) => { let at = 0; return sizes.map((size) => ({ start: at, end: at += size })); };
const sizes = (spans: { start: number; end: number }[]) => spans.map(({ start, end }) => end - start);

describe("pressSpans", () => {
  it("leaves marks alone that are large enough", () => {
    expect(pressSpans(marks(30, 24, 80), 24)).toEqual(marks(30, 24, 80));
  });
  it("gives a small mark 24px around its middle", () => {
    expect(pressSpans([{ start: 50, end: 58 }], 24)).toEqual([{ start: 42, end: 66 }]);
  });
  it("gives every mark its room without overlap, in the same order", () => {
    for (const row of [marks(2, 3, 120), marks(60, 1, 1, 1, 60), marks(8, 8, 8), marks(100, 4), marks(0, 40, 0)]) {
      const spans = pressSpans(row, 24);
      for (const size of sizes(spans)) expect(size).toBeGreaterThanOrEqual(24 - 1e-9);
      for (let index = 1; index < spans.length; index++) expect(spans[index]!.start).toBeGreaterThanOrEqual(spans[index - 1]!.end - 1e-9);
    }
  });
  it("keeps the place of a mark that has room, whatever is small elsewhere", () => {
    const spans = pressSpans([{ start: 0, end: 4 }, { start: 200, end: 260 }], 24);
    expect(spans[1]).toEqual({ start: 200, end: 260 });
  });
});
