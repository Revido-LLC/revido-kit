import { describe, expect, it } from "vitest";
import { findNumber, readDigits, resolveSeparators } from "./number-text";

const en = { decimal: ".", group: "," };
const de = { decimal: ",", group: "." };
const fr = { decimal: ",", group: "\u202f" };
const read = (text: string, separators: typeof en, inserted?: string) => {
  const digits = readDigits(text, separators, inserted);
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

  it("treats separators the formatter wrote as grouping only", () => {
    expect(read("1,23", en, "")).toBe(123);
    expect(read("1,2345", en, "")).toBe(12345);
    expect(read("1,234.5", en, ".")).toBe(1234.5);
    expect(read("1.23", de, "")).toBe(123);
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
  it("finds nothing without digits", () => { expect(findNumber("abc", en)).toBeNull(); });
});
