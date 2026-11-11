import { describe, expect, it } from "vitest";
import { FONT_FAMILY_PRESETS, FONT_SIZE_PRESETS, safeFontFamily, safeFontSize, safeTextColor } from "./index";
import { CSS_NAMED_COLORS, dropUnsafePresentation, elementAlignment, elementTextStyle, isValidTextStyleAttrs, textStyleCss, textStyleFromCss } from "./text-style";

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
    ["red", "#ff0000"],
    ["DarkSlateGray", "#2f4f4f"],
    ["rebeccapurple", "#663399"],
    ["#1F497D !important", "#1f497d"],
    ["navy!important", "#000080"],
  ])("accepts the colour %s as %s", (value, canonical) => {
    expect(safeTextColor(value)).toBe(canonical);
  });

  it.each([
    "transparent", "currentColor", "inherit", "var(--x)", "url(https://e.com/x.png)", "expression(alert(1))", "redd",
    "constructor", "toString", "__proto__", "#abcd", "#12345", "#ggg", "rgb(256, 0, 0)", "rgb(1, 2)", "rgb(1, 2, 3, 0.5)",
    "rgba(1, 2, 3)", "rgba(1, 2, 3, 2)", "rgb(10%, 0, 0)", "hsl(0, 100%, 50%)", "#fff; background: url(x)", "", 42, null, undefined,
  ])("refuses %s", (value) => {
    expect(safeTextColor(value)).toBeNull();
  });

  it("maps all 148 CSS named colours to six-digit hex", () => {
    expect(Object.keys(CSS_NAMED_COLORS)).toHaveLength(148);
    for (const hex of Object.values(CSS_NAMED_COLORS)) expect(hex).toMatch(/^[0-9a-f]{6}$/);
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
    ["14.6667px", "14.67px"],
    ["7.5pt", "8pt"],
    ["1px", "8px"],
    ["73px", "72px"],
    ["100pt", "72pt"],
    [".5pt", "8pt"],
    ["12pt !important", "12pt"],
  ])("accepts %s as %s", (value, canonical) => {
    expect(safeFontSize(value)).toBe(canonical);
  });

  it.each([
    "0px", "14", "1em", "120%", "large", "calc(10px + 2px)", "var(--size)", "14px; color: red",
    "-14px", "14 px", "99999px", "", 14, null,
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
    // Outlook on the web
    ["'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif",
      'Segoe UI, "Segoe UI Web (West European)", -apple-system, BlinkMacSystemFont, Roboto, Helvetica Neue, sans-serif'],
    ["Aptos, Aptos_EmbeddedFont, Aptos_MSFontService, Calibri, Helvetica, sans-serif", "Aptos, Aptos_EmbeddedFont, Aptos_MSFontService, Calibri, Helvetica, sans-serif"],
    // Unsafe names are left out; the safe ones stay.
    ["Arial, inherit", "Arial"],
    ["url(x), Georgia", "Georgia"],
    ['"Ari"al", Verdana', "Verdana"],
    ["Ariál, Arial", "Arial"],
    ["Calibri !important", "Calibri"],
    [Array.from({ length: 12 }, (_, i) => `Font${i}`).join(", "), Array.from({ length: 10 }, (_, i) => `Font${i}`).join(", ")],
  ])("accepts %s as %s", (value, canonical) => {
    expect(safeFontFamily(value)).toBe(canonical);
  });

  it.each([
    "", " , ", "Arial;color:red", "Arial}", "url(x)", "Arial\\", "var(--font)", '"Arial', "Arial'",
    "inherit", "initial", "unset", "revert", "default", "Ariál", "<b>Arial</b>", "x".repeat(1001), 12, null,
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
      { color: "#fff", style: "x" }, { fontSize: "2em" }, { fontFamily: "Arial; color: red" }, { color: "transparent" }])
      expect(isValidTextStyleAttrs(attrs)).toBe(false);
  });

  it("accepts only canonical values, so validation never rewrites what it stores", () => {
    for (const attrs of [{ color: "red" }, { color: "red !important" }, { color: "#ABC" }, { fontSize: "9999px" }, { fontSize: "7.5pt" },
      { fontFamily: "Arial, </span><script>alert(1)</script>" }, { fontFamily: "Arial, x;background:url(https://evil.example/t.gif)" }, { fontFamily: "'Arial'" }])
      expect(isValidTextStyleAttrs(attrs)).toBe(false);
    for (const attrs of [{ color: "#abc" }, { color: "rgba(1, 2, 3, 0.5)" }, { fontSize: "14.67px" }, { fontSize: "8pt" }, { fontFamily: 'Segoe UI, "Segoe UI Web (West European)", sans-serif' }])
      expect(isValidTextStyleAttrs(attrs)).toBe(true);
  });

  it("reads Word and Outlook highlight, colour values only", () => {
    expect(textStyleFromCss("background: yellow")).toEqual({ backgroundColor: "#ffff00" });
    expect(textStyleFromCss("mso-highlight: yellow")).toEqual({ backgroundColor: "#ffff00" });
    expect(textStyleFromCss("background: #FF0 !important")).toEqual({ backgroundColor: "#ff0" });
    expect(textStyleFromCss("mso-highlight: lime; background: yellow; background-color: #00f")).toEqual({ backgroundColor: "#00f" });
    expect(textStyleFromCss("mso-highlight: lime; background: yellow")).toEqual({ backgroundColor: "#00ff00" });
    expect(textStyleFromCss("background: url(https://e.com/x.png) yellow")).toEqual({});
    expect(textStyleFromCss("background: yellow no-repeat")).toEqual({});
    expect(textStyleFromCss("mso-highlight: auto")).toEqual({});
  });

  it("reads the size and family of the font shorthand, longhands winning", () => {
    expect(textStyleFromCss("font: 11pt Calibri, sans-serif")).toEqual({ fontSize: "11pt", fontFamily: "Calibri, sans-serif" });
    expect(textStyleFromCss("font: italic bold 14.6667px/1.2 'Segoe UI', sans-serif")).toEqual({ fontSize: "14.67px", fontFamily: "Segoe UI, sans-serif" });
    expect(textStyleFromCss("font: 12pt Arial; font-size: 10pt")).toEqual({ fontSize: "10pt", fontFamily: "Arial" });
    expect(textStyleFromCss("font: small-caps 2em Georgia")).toEqual({ fontFamily: "Georgia" });
    expect(textStyleFromCss("font: caption")).toEqual({});
    expect(textStyleFromCss("font: 700 11pt Calibri")).toEqual({ fontSize: "11pt", fontFamily: "Calibri" });
  });

  it.each(['{"toString":"x"}', '{"constructor":"x"}', '{"__proto__":"x"}', '{"hasOwnProperty":1}', '{"color":"#fff","constructor":null}', '{"valueOf":"#fff"}'])(
    "refuses the inherited object key in %s without throwing", (json) => {
      const attrs = JSON.parse(json);
      expect(isValidTextStyleAttrs(attrs)).toBe(false);
      expect(() => textStyleCss(attrs)).not.toThrow();
    },
  );

  it("writes only safe declarations in a fixed order", () => {
    expect(textStyleCss({ fontFamily: "Arial", fontSize: "14px", backgroundColor: "#ff0", color: "#00f" }))
      .toBe("color: #00f; background-color: #ff0; font-size: 14px; font-family: Arial");
    expect(textStyleCss({ color: "transparent", fontSize: "1em", fontFamily: "x;y" })).toBe("");
    expect(textStyleCss({ fontSize: "100px" })).toBe("font-size: 72px");
    expect(textStyleCss(undefined)).toBe("");
  });

  it("reads safe declarations from an inline style and ignores everything else", () => {
    expect(textStyleFromCss('font-size: 18px; FONT-FAMILY: "Times New Roman", serif; color: #F00; background-color: rgb(1,2,3); width: 10px'))
      .toEqual({ color: "#f00", backgroundColor: "rgb(1, 2, 3)", fontSize: "18px", fontFamily: "Times New Roman, serif" });
    expect(textStyleFromCss("background-color: #fff")).toEqual({ backgroundColor: "#fff" });
    expect(textStyleFromCss("color: currentColor; font-size: 2em")).toEqual({});
    expect(textStyleFromCss("color: black !important; font-size: 7.5pt")).toEqual({ color: "#000000", fontSize: "8pt" });
    expect(textStyleFromCss(undefined)).toEqual({});
  });

  it("reads an element's own style over legacy font attributes, and its alignment", () => {
    expect(elementTextStyle("FONT", { color: "#008000", face: "Georgia", style: "color: navy" })).toEqual({ color: "#000080", fontFamily: "Georgia" });
    expect(elementTextStyle("span", { color: "#008000", face: "Georgia" })).toEqual({});
    expect(elementAlignment({ style: "TEXT-ALIGN: Center !important" })).toBe("center");
    expect(elementAlignment({ align: "RIGHT" })).toBe("right");
    expect(elementAlignment({ style: "text-align: start", align: "justify" })).toBe("justify");
    expect(elementAlignment({ style: "text-align: start" })).toBeNull();
  });
});

describe("dropUnsafePresentation", () => {
  it("keeps the safe attributes of a mark, drops the rest and leaves valid documents untouched", () => {
    const valid = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Ok", marks: [{ type: "textStyle", attrs: { color: "#fff", fontSize: null } }] }] }] };
    expect(dropUnsafePresentation(valid)).toBe(valid);
    const unsafe = { type: "doc", content: [{ type: "paragraph", content: [
      { type: "text", text: "A", marks: [{ type: "bold" }, { type: "textStyle", attrs: JSON.parse('{"color":"#fff","constructor":"x","fontFamily":"x;y"}') }] },
      { type: "text", text: "B", marks: [{ type: "textStyle", attrs: { toString: "x" } }] },
    ] }] };
    expect(dropUnsafePresentation(unsafe)).toEqual({ type: "doc", content: [{ type: "paragraph", content: [
      { type: "text", text: "A", marks: [{ type: "bold" }, { type: "textStyle", attrs: { color: "#fff" } }] },
      { type: "text", text: "B" },
    ] }] });
  });

  it("drops alignment outside left, center, right and justify from any node, keeping valid alignment", () => {
    const doc = { type: "doc", content: [
      { type: "paragraph", attrs: { textAlign: "start", blockId: "b1" }, content: [{ type: "text", text: "Start" }] },
      { type: "paragraph", attrs: { textAlign: "center" }, content: [{ type: "text", text: "Center" }] },
      { type: "table", content: [{ type: "tableRow", content: [{ type: "tableCell", attrs: { textAlign: "middle", colspan: 1 }, content: [{ type: "paragraph", content: [{ type: "text", text: "Cell" }] }] }] }] },
    ] };
    expect(dropUnsafePresentation(doc)).toEqual({ type: "doc", content: [
      { type: "paragraph", attrs: { textAlign: null, blockId: "b1" }, content: [{ type: "text", text: "Start" }] },
      doc.content[1],
      { type: "table", content: [{ type: "tableRow", content: [{ type: "tableCell", attrs: { textAlign: null, colspan: 1 }, content: [{ type: "paragraph", content: [{ type: "text", text: "Cell" }] }] }] }] },
    ] });
    expect(dropUnsafePresentation(doc.content[1])).toBe(doc.content[1]);
  });

  it("drops an unsafe table-cell align attribute", () => {
    const cell = { type: "tableCell", attrs: { align: "left; background-image: url(https://attacker.example/pixel.gif)", colspan: 1 }, content: [] };
    expect(dropUnsafePresentation(cell)).toEqual({ ...cell, attrs: { align: null, colspan: 1 } });
  });

  it("stops at the depth limit on arrays nested in arrays instead of overflowing the stack", () => {
    let content: unknown = [];
    for (let i = 0; i < 3_000; i++) content = [content];
    const doc = { type: "doc", content };
    expect(() => dropUnsafePresentation(doc)).not.toThrow();
    expect(dropUnsafePresentation(doc)).toBe(doc);
  });
});
