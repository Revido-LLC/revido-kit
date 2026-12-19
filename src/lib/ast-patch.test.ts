import { describe, expect, it } from "vitest";
import { applyReplacements, parseSource, type TextReplacement } from "./ast-patch";

const replace = (source: string, needle: string, text: string): TextReplacement => {
  const start = source.indexOf(needle);
  if (start === -1) throw new Error(`fixture is missing ${needle}`);
  return { start, end: start + needle.length, text };
};

describe("applyReplacements", () => {
  it("returns the source unchanged when there is nothing to do", () => {
    expect(applyReplacements("const a = 1;\n", [])).toBe("const a = 1;\n");
  });

  it("applies replacements given out of order without shifting earlier offsets", () => {
    const source = 'import { A } from "old-a";\nimport { B } from "old-b";\n';
    const replacements = [replace(source, "old-b", "new-b"), replace(source, "old-a", "new-a")];
    expect(applyReplacements(source, replacements)).toBe(
      'import { A } from "new-a";\nimport { B } from "new-b";\n',
    );
  });

  it("supports insertions, deletions and adjacent ranges", () => {
    const source = "abcdef";
    expect(
      applyReplacements(source, [
        { start: 0, end: 1, text: "" }, // delete a
        { start: 1, end: 2, text: "B" }, // replace b (adjacent to the deletion)
        { start: 6, end: 6, text: "!" }, // insert at the end
      ]),
    ).toBe("Bcdef!");
  });

  it("throws an explicit error for overlapping ranges", () => {
    const source = "abcdef";
    expect(() =>
      applyReplacements(source, [
        { start: 1, end: 4, text: "x" },
        { start: 3, end: 5, text: "y" },
      ]),
    ).toThrow(/Overlapping replacements: \[1, 4\) overlaps \[3, 5\)/);
  });

  it("rejects two insertions at the same offset as ambiguous", () => {
    expect(() =>
      applyReplacements("abc", [
        { start: 1, end: 1, text: "x" },
        { start: 1, end: 1, text: "y" },
      ]),
    ).toThrow(/Overlapping replacements/);
  });

  it("rejects inverted and out-of-bounds ranges", () => {
    expect(() => applyReplacements("abc", [{ start: 2, end: 1, text: "" }])).toThrow(/outside the source/);
    expect(() => applyReplacements("abc", [{ start: 0, end: 4, text: "" }])).toThrow(/outside the source/);
    expect(() => applyReplacements("abc", [{ start: -1, end: 1, text: "" }])).toThrow(/outside the source/);
  });

  it("rejects non-integer offsets", () => {
    expect(() => applyReplacements("abc", [{ start: 0.5, end: 1, text: "" }])).toThrow(/non-integer/);
  });
});

describe("parseSource", () => {
  it("parses TSX into a source file with statements", () => {
    const source = parseSource("fixture.tsx", "export const value = <div />;\n");
    expect(source.statements).toHaveLength(1);
    expect(source.fileName).toBe("fixture.tsx");
  });

  it("parses plain TypeScript", () => {
    const source = parseSource("fixture.ts", "export const value: number = 1;\n");
    expect(source.statements).toHaveLength(1);
  });
});
