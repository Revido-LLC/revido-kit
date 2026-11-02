import { describe, expect, it } from "vitest";
import { getChecklistSummary } from "./checklist-summary";

describe("getChecklistSummary", () => {
  it("counts done and required conditions while excluding optional ones", () => {
    expect(getChecklistSummary([{ state: "done" }, { state: "missing" }, { state: "blocked" }, { state: "optional" }])).toEqual({ done: 1, total: 3 });
  });
  it("does not invent progress for an empty or entirely optional set", () => {
    expect(getChecklistSummary([])).toEqual({ done: 0, total: 0 });
    expect(getChecklistSummary([{ state: "optional" }])).toEqual({ done: 0, total: 0 });
  });
});
