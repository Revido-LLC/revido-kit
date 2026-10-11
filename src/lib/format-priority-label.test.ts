import { describe, expect, it } from "vitest";
import { formatPriorityLabel } from "./format-priority-label";

describe("formatPriorityLabel", () => {
  it("capitalizes all-lowercase slugs", () => {
    expect(formatPriorityLabel("urgent")).toBe("Urgent");
    expect(formatPriorityLabel("high")).toBe("High");
    expect(formatPriorityLabel("medium")).toBe("Medium");
    expect(formatPriorityLabel("low")).toBe("Low");
  });

  it("sentence-cases multi-word lowercase names", () => {
    expect(formatPriorityLabel("must have")).toBe("Must have");
  });

  it("preserves mixed-case DB labels", () => {
    expect(formatPriorityLabel("Must have")).toBe("Must have");
    expect(formatPriorityLabel("Urgent")).toBe("Urgent");
  });

  it("handles empty input", () => {
    expect(formatPriorityLabel("")).toBe("");
    expect(formatPriorityLabel(null)).toBe("");
    expect(formatPriorityLabel(undefined)).toBe("");
  });
});
