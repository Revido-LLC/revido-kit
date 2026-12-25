import { describe, expect, it } from "vitest";
import { findEdit, findNumber, readDigits, resolveSeparators } from "./number-text";

const en = { decimal: ".", group: "," };
const de = { decimal: ",", group: "." };
const fr = { decimal: ",", group: "\u202f" };
/** `typed` holds the separators a person put there. */
const read = (text: string, separators: typeof en, typed: string = text) => {
  const digits = readDigits(text, separators, (at) => typed.includes(text.charAt(at)));
  return digits && Number(`${digits.integer || 0}.${digits.fraction || 0}`);
};

describe("readDigits", () => {
  it.each([
    // The last separator of two kinds is always the decimal one.
    ["12.500,00", 12500, 12500, 12500],
    ["12,500.00", 12500, 12500, 12500],
    ["1.234.567,8", 1234567.8, 1234567.8, 1234567.8],
    ["12 500", 12500, 12500, 12500],
    ["12'500.50", 12500.5, 12500.5, 12500.5],
    ["12 500,50", 12500.5, 12500.5, 12500.5],
    // One separator with three digits after it follows the locale.
    ["12.500", 12.5, 12500, 12500],
    ["12,500", 12500, 12.5, 12.5],
    // Too few or too many digits for a group: only decimals make sense, in every locale.
    ["3,80", 3.8, 3.8, 3.8],
    ["3.80", 3.8, 3.8, 3.8],
    ["0,500", 0.5, 0.5, 0.5],
    ["0.500", 0.5, 0.5, 0.5],
    ["1234,567", 1234.567, 1234.567, 1234.567],
    ["12 345.678", 12345.678, 12345.678, 12345.678],
    ["12,34,567", 1234567, 1234567, 1234567],
    [",5", 0.5, 0.5, 0.5],
    ["3,", 3, 3, 3],
    // Not a number in any reading.
    ["1.2.3", null, null, null],
    ["1,2,3", null, null, null],
    ["3 80", null, null, null],
    ["1.234,5,6", null, null, null],
  ] as const)("%s", (text, english, german, french) => {
    expect([read(text, en), read(text, de), read(text, fr)]).toEqual([english, german, french]);
  });

  it("does not group pairs of digits with a point", () => {
    expect(read("7.00.500", en)).toBeNull();
    expect(read("7.00.500", de)).toBeNull();
    expect(read("7.000.500", de)).toBe(7000500);
  });

  it("treats separators the formatter wrote as grouping only", () => {
    expect(read("1,23", en, "")).toBe(123);
    expect(read("1,2345", en, "")).toBe(12345);
    expect(read("1,234.5", en, ".")).toBe(1234.5);
    expect(read("1.23", de, "")).toBe(123);
  });
});

describe("the field's own separators", () => {
  // Only the last typed character is new; the others came from formatting.
  it.each([["5.5,", en, ","], ["12.50,", en, ","], ["5.5,0", en, ","], ["1.234,", en, ","], ["0,5.", de, "."], ["1.234,50.", de, "."], ["5$50$", { decimal: "$", group: "\u00a0" }, ""], ["5 1,235", en, ""], ["0.125,", en, ".,"], ["0,125.", en, ".,"]] as const)("never make %s a larger number", (text, separators, typed) => {
    expect(read(text, separators, typed)).toBeNull();
  });
});

describe("separators in their own place", () => {
  it("tells a typed separator from the same one the field wrote", () => {
    // The first comma is the field's, from € 95,00; the last one was typed after it.
    expect(readDigits("95,00,853", de, (at) => at === 5)).toBeNull();
    expect(readDigits("95,00,853", de)).toEqual({ integer: "9500853", fraction: undefined });
  });
});

describe("findEdit", () => {
  const edit = (previous: string, next: string, init?: InputEventInit, caret = next.length) => findEdit(init ? Object.assign(new Event("input"), init) : null, previous, next, caret);
  it("finds the part that changed", () => {
    expect(edit("1,234", "1,2.34", undefined, 4)).toEqual({ start: 3, end: 3, data: "." });
    expect(edit("12", "1")).toEqual({ start: 1, end: 2, data: "" });
  });
  it("believes the event about what it put there", () => {
    expect(edit("250.5", "1,250.5", { inputType: "insertText", data: "1,250.5" })).toEqual({ start: 0, end: 5, data: "1,250.5" });
    expect(edit("250.5", "1,250.5", { inputType: "insertText", data: "1," }, 2)).toEqual({ start: 0, end: 0, data: "1," });
    expect(edit("3,800", "3,80", { inputType: "insertText", data: "3,80" })).toEqual({ start: 0, end: 5, data: "3,80" });
    // A composition reports more than it changed.
    expect(edit("1,23", "1,234", { inputType: "insertCompositionText", data: "1,234" })).toEqual({ start: 4, end: 4, data: "4" });
  });
  it("takes the place at the caret when two would do", () => {
    const [typed, deleted] = [{ inputType: "insertText", data: "," }, { inputType: "deleteContentBackward" }];
    expect([1, 2].map((at) => edit("1,23", "1,,23", typed, at + 1))).toEqual([{ start: 1, end: 1, data: "," }, { start: 2, end: 2, data: "," }]);
    expect([1, 2].map((at) => edit("1,,23", "1,23", deleted, at))).toEqual([{ start: 1, end: 2, data: "" }, { start: 2, end: 3, data: "" }]);
    // A caret that is not at the edit does not make more of it.
    expect(edit("1,234,567", "1234,567", deleted, 8)).toEqual({ start: 1, end: 2, data: "" });
  });
  it("takes a text without a named kind of edit as new", () => {
    expect(edit("1,234", "1,23", {})).toEqual({ start: 0, end: 5, data: "1,23" });
  });
});

describe("resolveSeparators", () => {
  it("uses the app's separators and swaps the locale's when only one is given", () => {
    expect(resolveSeparators("en-US")).toEqual(en);
    expect(resolveSeparators("de-DE")).toEqual(de);
    expect(resolveSeparators("en-US", { decimal: "," })).toEqual(de);
    expect(resolveSeparators("en-US", { group: "." })).toEqual(de);
    expect(resolveSeparators("en-US", { decimal: ",", group: " " })).toEqual({ decimal: ",", group: "\u00a0" });
  });
});

describe("findNumber", () => {
  it.each([["€ 1.234,50", "1.234,50"], ["12 500 Lekë", "12 500"], ["-3,80", "3,80"], [".5", ".5"], ["kr. 5", "5"], ["kr.500", "500"], ["Rs.1,500", "1,500"], ["USD.50", ".50"], ["$.50", ".50"], ["12 %", "12"]])("%s", (text, expected) => {
    const range = findNumber(text, en)!;
    expect(text.slice(range.start, range.end)).toBe(expected);
  });
  it.each([["S/.500", "500"], ["B/.1,500", "1,500"], ["रुपये.500", "500"], ["mark (konv.).500", "500"], ["kr,50", ",50"], ["USD .500", ".500"], ["-.500", ".500"]])("knows the point of a word: %s", (text, expected) => {
    const range = findNumber(text, en)!;
    expect(text.slice(range.start, range.end)).toBe(expected);
  });
  it.each(["USD.500", "$.500", "$.1500", "kr,500", "Rs..500"])("does not choose between two readings: %s", (text) => { expect(findNumber(text, en)).toBeNull(); });
  it("uses what it knows about the unit", () => {
    expect(findNumber("usd.500", en, { code: "USD" })).toBeNull();
    expect(findNumber("usd.50", en, { code: "USD" })).toEqual({ start: 3, end: 6 });
    expect(findNumber("¥.50", en, { decimals: 0 })).toBeNull();
    expect(findNumber("$.125", en, { decimals: 3 })).toEqual({ start: 1, end: 5 });
    // Some currencies use their sign as the decimal separator.
    expect(findNumber("$500", { decimal: "$", group: "\u00a0" })).toBeNull();
  });
  it("reads the app's own decimal separator before the first digit", () => {
    const own = { decimal: "·", group: "," };
    expect(findNumber("·5", own)).toEqual({ start: 0, end: 2 });
    expect(findNumber("-·500", own)).toEqual({ start: 1, end: 5 });
    expect(findNumber("USD·500", own)).toBeNull();
  });
  it("finds nothing without digits", () => { expect(findNumber("abc", en)).toBeNull(); });
});
