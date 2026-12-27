import { describe, expect, it } from "vitest";
import { optionMatches } from "./option-filter";

const contains = (text: string, query: string) => text.toLowerCase().includes(query.toLowerCase());

describe("optionMatches", () => {
  it("matches a role chip while rejecting unrelated roles", () => {
    const reviewer = { label: "Ada", meta: "QA" };
    expect(optionMatches(reviewer, "qa", contains)).toBe(true);
    expect(optionMatches(reviewer, "sales", contains)).toBe(false);
  });
  it("matches labels and aliases without matching unrelated choices with the same label", () => {
    const engineer = { label: "Alex", keywords: ["engineer"] };
    const designer = { label: "Alex", keywords: ["designer"] };
    expect(optionMatches(engineer, "alex", contains)).toBe(true);
    expect(optionMatches(engineer, "ENGINEER", contains)).toBe(true);
    expect(optionMatches(designer, "engineer", contains)).toBe(false);
    expect(optionMatches(engineer, "designer", contains)).toBe(false);
  });
});
