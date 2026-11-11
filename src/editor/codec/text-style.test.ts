import { describe, expect, it } from "vitest";
import { FONT_FAMILY_PRESETS, FONT_SIZE_PRESETS, safeFontFamily, safeFontSize, safeTextColor } from "./index";
import { isValidTextStyleAttrs, textStyleCss, textStyleFromCss } from "./text-style";

describe("safeTextColor", () => {
  it.each([
    ["#ABC", "#abc"],
    ["#1a2B3c", "#1a2b3c"],
    [" #ffffff ", "#ffffff"],
    ["rgb(1,2,3)", "rgb(1, 2, 3)"],
    ["RGB( 255 , 0 , 10 )", "rgb(255, 0, 10)"],
    ["rgba(1, 2, 3, 0.5)", "rgba(1, 2, 3, 0.5)"],
    ["rgba(1, 2, 3, .25)", "rgba(1, 2, 3, 0.25)"],
    ["rgba(0, 0, 0, 1)", "rgba(0, 0, 0, 1)"],
  ])("accepts the literal colour %s as %s", (value, canonical) => {
    expect(safeTextColor(value)).toBe(canonical);
  });

  it.each([
    "red", "transparent", "currentColor", "var(--x)", "url(https://e.com/x.png)", "expression(alert(1))",
    "#abcd", "#12345", "#ggg", "rgb(256, 0, 0)", "rgb(1, 2)", "rgb(1, 2, 3, 0.5)", "rgba(1, 2, 3)",
    "rgba(1, 2, 3, 2)", "rgb(10%, 0, 0)", "hsl(0, 100%, 50%)", "#fff; background: url(x)", "", 42, null, undefined,
  ])("refuses %s", (value) => {
    expect(safeTextColor(value)).toBeNull();
  });
});

describe("safeFontSize", () => {
  it.each([
    ["14px", "14px"],
    ["8px", "8px"],
    ["72px", "72px"],
    ["10.5pt", "10.5pt"],
    [" 12PX ", "12px"],
    ["14.0px", "14px"],
  ])("accepts %s as %s", (value, canonical) => {
    expect(safeFontSize(value)).toBe(canonical);
  });

  it.each([
    "7px", "73px", "100pt", "14", "1em", "120%", "large", "calc(10px + 2px)", "var(--size)", "14px; color: red",
    "-14px", "14 px", "", 14, null,
  ])("refuses %s", (value) => {
    expect(safeFontSize(value)).toBeNull();
  });

  it("offers every toolbar preset as a safe size", () => {
    expect(FONT_SIZE_PRESETS).toEqual(["10px", "12px", "14px", "16px", "18px", "24px", "32px"]);
    for (const size of FONT_SIZE_PRESETS) expect(safeFontSize(size)).toBe(size);
  });
});

describe("safeFontFamily", () => {
  it.each([
    ["Arial", "Arial"],
    ["Times New Roman", "Times New Roman"],
    ['"Times New Roman", serif', "Times New Roman, serif"],
    ["'Segoe UI',Tahoma ,  sans-serif", "Segoe UI, Tahoma, sans-serif"],
    ["Calibri, SANS-SERIF", "Calibri, sans-serif"],
    ['"serif"', '"serif"'],
    ["Font 3", '"Font 3"'],
    ['"Helvetica_Neue-Light"', "Helvetica_Neue-Light"],
  ])("accepts %s as %s", (value, canonical) => {
    expect(safeFontFamily(value)).toBe(canonical);
  });

  it.each([
    "", " , ", "Arial;color:red", "Arial}", "url(x)", "Arial\\", "var(--font)", '"Arial', "Arial'", '"Ari"al"',
    "inherit", "initial", "unset", "revert", "default", "Arial, inherit", "Ariál", "<b>Arial</b>",
    `${"a".repeat(201)}`, Array.from({ length: 11 }, (_, i) => `Font${i}`).join(", "), 12, null,
  ])("refuses %s", (value) => {
    expect(safeFontFamily(value)).toBeNull();
  });

  it("offers every toolbar preset as a safe family", () => {
    expect(FONT_FAMILY_PRESETS).toEqual(["Arial", "Calibri", "Georgia", "Times New Roman", "Verdana"]);
    for (const family of FONT_FAMILY_PRESETS) expect(safeFontFamily(family)).toBe(family);
  });
});

describe("textStyle attributes", () => {
  it("accepts any combination of safe colours, size and family with at least one value", () => {
    expect(isValidTextStyleAttrs({ color: "#ff0000" })).toBe(true);
    expect(isValidTextStyleAttrs({ fontSize: "14px", fontFamily: "Arial", color: null, backgroundColor: null })).toBe(true);
    expect(isValidTextStyleAttrs({ color: "#000", backgroundColor: "rgb(1, 2, 3)", fontSize: "10pt", fontFamily: "Georgia, serif" })).toBe(true);
  });

  it("refuses empty, unknown, unsafe and non-object attributes", () => {
    for (const attrs of [undefined, null, [], "color: red", {}, { color: null, fontSize: null }, { lineHeight: "2" },
      { color: "#fff", style: "x" }, { fontSize: "200px" }, { fontFamily: "Arial; color: red" }, { color: "red" }])
      expect(isValidTextStyleAttrs(attrs)).toBe(false);
  });

  it("writes only safe declarations in a fixed order", () => {
    expect(textStyleCss({ fontFamily: "Arial", fontSize: "14px", backgroundColor: "#ff0", color: "#00f" }))
      .toBe("color: #00f; background-color: #ff0; font-size: 14px; font-family: Arial");
    expect(textStyleCss({ color: "red", fontSize: "1em", fontFamily: "x;y" })).toBe("");
    expect(textStyleCss(undefined)).toBe("");
  });

  it("reads safe declarations from an inline style and ignores everything else", () => {
    expect(textStyleFromCss('font-size: 18px; FONT-FAMILY: "Times New Roman", serif; color: #F00; background-color: rgb(1,2,3); width: 10px'))
      .toEqual({ color: "#f00", backgroundColor: "rgb(1, 2, 3)", fontSize: "18px", fontFamily: "Times New Roman, serif" });
    expect(textStyleFromCss("background-color: #fff")).toEqual({ backgroundColor: "#fff" });
    expect(textStyleFromCss("font: 12px Arial; color: red; font-size: 2em")).toEqual({});
    expect(textStyleFromCss(undefined)).toEqual({});
  });
});
