import { describe, expect, it } from "vitest";
import { pinnedShareExceeded, pinnedTotals, pinPlacements, scrollEdges, type PinColumn } from "./data-table.pin";

const cols = (spec: [string, number, ("start" | "end")?][]): PinColumn[] => spec.map(([id, width, pin]) => ({ id, width, pin }));

describe("pinPlacements", () => {
  it("stacks start-pinned columns with cumulative offsets and marks the innermost as the edge", () => {
    const result = pinPlacements(cols([["sel", 40, "start"], ["number", 120, "start"], ["client", 200], ["total", 100], ["actions", 90, "end"]]));
    expect(result.sel).toEqual({ side: "start", offset: 0, edge: false });
    expect(result.number).toEqual({ side: "start", offset: 40, edge: true });
    expect(result.client).toBeUndefined();
    expect(result.actions).toEqual({ side: "end", offset: 0, edge: true });
  });

  it("stacks end-pinned columns from the last one inward", () => {
    const result = pinPlacements(cols([["a", 100], ["status", 80, "end"], ["total", 100, "end"], ["actions", 60, "end"]]));
    expect(result.actions).toEqual({ side: "end", offset: 0, edge: false });
    expect(result.total).toEqual({ side: "end", offset: 60, edge: false });
    expect(result.status).toEqual({ side: "end", offset: 160, edge: true });
  });

  it("ignores columns that are not passed in: hidden columns take no part in the offsets", () => {
    const all = cols([["number", 120, "start"], ["issued", 100, "start"], ["due", 100, "end"], ["actions", 90, "end"]]);
    const visible = all.filter((column) => column.id !== "issued" && column.id !== "due");
    expect(pinPlacements(all).issued!.offset).toBe(120);
    expect(pinPlacements(all).actions!.offset).toBe(0);
    expect(pinPlacements(all).due!.offset).toBe(90);
    const without = pinPlacements(visible);
    expect(without.issued).toBeUndefined();
    expect(without.due).toBeUndefined();
    expect(without.number).toEqual({ side: "start", offset: 0, edge: true });
    expect(without.actions).toEqual({ side: "end", offset: 0, edge: true });
  });

  it("is logical: the same offsets serve left-to-right and right-to-left (applied as inset-inline-start/end)", () => {
    const columns = cols([["number", 120, "start"], ["actions", 90, "end"]]);
    expect(pinPlacements(columns)).toEqual(pinPlacements([...columns]));
    expect(Object.values(pinPlacements(columns)).map((placement) => placement.side)).toEqual(["start", "end"]);
  });

  it("returns nothing when nothing is pinned", () => {
    expect(pinPlacements(cols([["a", 10], ["b", 10]]))).toEqual({});
  });
});

describe("pinnedTotals and the 60% share", () => {
  it("sums each side", () => {
    expect(pinnedTotals(cols([["a", 40, "start"], ["b", 100, "start"], ["c", 50], ["d", 90, "end"]]))).toEqual({ start: 140, end: 90 });
  });
  it("flags pinned columns wider than 60% of the container", () => {
    expect(pinnedShareExceeded({ start: 300, end: 100 }, 800)).toBe(false);
    expect(pinnedShareExceeded({ start: 400, end: 100 }, 800)).toBe(true);
    expect(pinnedShareExceeded({ start: 400, end: 100 }, 0)).toBe(false);
  });
});

describe("scrollEdges", () => {
  it("shows the end edge at rest and the start edge once scrolled (LTR)", () => {
    expect(scrollEdges({ scrollLeft: 0, scrollWidth: 1200, clientWidth: 600 })).toEqual({ start: false, end: true });
    expect(scrollEdges({ scrollLeft: 300, scrollWidth: 1200, clientWidth: 600 })).toEqual({ start: true, end: true });
    expect(scrollEdges({ scrollLeft: 600, scrollWidth: 1200, clientWidth: 600 })).toEqual({ start: true, end: false });
  });
  it("uses the magnitude of a negative scrollLeft (RTL)", () => {
    expect(scrollEdges({ scrollLeft: 0, scrollWidth: 1200, clientWidth: 600 })).toEqual({ start: false, end: true });
    expect(scrollEdges({ scrollLeft: -300, scrollWidth: 1200, clientWidth: 600 })).toEqual({ start: true, end: true });
    expect(scrollEdges({ scrollLeft: -600, scrollWidth: 1200, clientWidth: 600 })).toEqual({ start: true, end: false });
  });
  it("has no edges when the content fits", () => {
    expect(scrollEdges({ scrollLeft: 0, scrollWidth: 600, clientWidth: 600 })).toEqual({ start: false, end: false });
  });
});
