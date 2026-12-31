import { describe, expect, it } from "vitest";
import { SYNTAX_RULES, designRestrictions } from "../../../eslint/restrictions.js";
import { overBaseline, total, type Baseline } from "./baseline";
import { CHECK_RULES, familyOf, kitRule } from "./rules";
import { flaggedPlaces, scoreOf } from "./score";

const baseline = (files: Baseline["files"], rules = ["margin", "restyle"]): Baseline => ({ kit: "0.40.0", rules, files });
const nothingGone = () => false;

describe("rules", () => {
  it("knows every class restriction and syntax rule of the preset, each under its own id", () => {
    const classes = designRestrictions.map(({ message }) => kitRule("better-tailwindcss/no-restricted-classes", message));
    const syntax = SYNTAX_RULES.map(({ kind, message }) => kitRule(kind === "radix-import" ? "no-restricted-imports" : "no-restricted-syntax", typeof message === "function" ? message("@revido/kit") : message));
    const ids = [...classes, ...syntax];
    expect(ids).not.toContain(undefined);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("leaves an app's own use of a shared ESLint rule alone", () => {
    expect(kitRule("no-restricted-syntax", "Use our logger instead of console.")).toBeUndefined();
    expect(kitRule("no-console", "Native form/table element.")).toBeUndefined();
    expect(kitRule(null, "Parsing error")).toBeUndefined();
  });

  it("puts every rule in a family", () => {
    for (const { id, family } of CHECK_RULES) expect(familyOf(id)).toBe(family);
  });
});

describe("score", () => {
  const card = { start: 0, end: 20 };
  const button = { start: 30, end: 50 };

  it("counts an element once, however much is wrong with it", () => {
    expect(flaggedPlaces([card, button], [2, 5, 9])).toEqual({ places: 2, flagged: 1 });
  });

  it("gives a finding in a nested element to that element", () => {
    expect(flaggedPlaces([{ start: 0, end: 100 }, button], [35, 60])).toEqual({ places: 2, flagged: 2 });
  });

  it("counts a finding outside every element as a place of its own", () => {
    expect(flaggedPlaces([card], [25])).toEqual({ places: 2, flagged: 1 });
  });

  it("is 100 only when nothing is left", () => {
    expect(scoreOf(1000, 1)).toBe(99);
    expect(scoreOf(1000, 0)).toBe(100);
    expect(scoreOf(0, 0)).toBe(100);
  });
});

describe("baseline", () => {
  it("allows what was there and reports what came on top", () => {
    const saved = baseline({ "a.tsx": { margin: 2 } });
    expect(overBaseline({ "a.tsx": { margin: 2 } }, saved, nothingGone)).toEqual([]);
    expect(overBaseline({ "a.tsx": { margin: 3, restyle: 1 } }, saved, nothingGone)).toEqual([
      { file: "a.tsx", rule: "margin", found: 3, allowed: 2 },
      { file: "a.tsx", rule: "restyle", found: 1, allowed: 0 },
    ]);
  });

  it("does not let one file use what another file cleaned up", () => {
    const saved = baseline({ "a.tsx": { margin: 5 }, "b.tsx": { margin: 1 } });
    expect(overBaseline({ "a.tsx": { margin: 1 }, "b.tsx": { margin: 2 } }, saved, nothingGone)).toHaveLength(1);
    expect(overBaseline({ "b.tsx": { margin: 1 }, "c.tsx": { margin: 1 } }, saved, nothingGone)).toHaveLength(1);
  });

  it("follows a file that was moved or split, but not beyond what it had", () => {
    const saved = baseline({ "old.tsx": { margin: 3 } });
    const isGone = (file: string) => file === "old.tsx";
    expect(overBaseline({ "new/a.tsx": { margin: 2 }, "new/b.tsx": { margin: 1 } }, saved, isGone)).toEqual([]);
    expect(overBaseline({ "new/a.tsx": { margin: 2 }, "new/b.tsx": { margin: 2 } }, saved, isGone)).toEqual([{ file: "new/b.tsx", rule: "margin", found: 2, allowed: 1 }]);
    expect(overBaseline({ "new/a.tsx": { restyle: 1 } }, saved, isGone)).toHaveLength(1);
  });

  it("allows nothing without a baseline", () => {
    expect(overBaseline({ "a.tsx": { margin: 1 } }, undefined, nothingGone)).toHaveLength(1);
  });

  it("adds up per rule", () => {
    const counts = { "a.tsx": { margin: 2, restyle: 1 }, "b.tsx": { margin: 1 } };
    expect(total(counts)).toBe(4);
    expect(total(counts, "margin")).toBe(3);
  });
});
