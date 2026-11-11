import { describe, expect, it } from "vitest";
import { fromHtml } from "./html";
import { validateRichDoc } from "./schema";
import { safeFontFamily, safeFontSize, safeTextColor, textStyleFromCss } from "./text-style";

// Server gates run on untrusted input: every pathological shape must stay linear.
const LIMIT_MS = 50;
const timed = (run: () => unknown) => {
  const start = performance.now();
  run();
  return performance.now() - start;
};
const spaces = " ".repeat(200_000);
const digits = "1".repeat(200_000);
const styled = (attrs: Record<string, unknown>) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "textStyle", attrs }] }] }] });

describe("linear-time text style and HTML parsing", () => {
  it.each([
    ["colour with a run of spaces", { color: `a${spaces}b` }],
    ["size with a run of spaces", { fontSize: `a${spaces}b` }],
    ["family with a run of spaces", { fontFamily: `a${spaces}b` }],
    ["colour ending in spaces and !important", { color: `red${spaces}!${spaces}important` }],
    ["size made of digits", { fontSize: `${digits}px` }],
  ])("validateRichDoc refuses a %s quickly", (_, attrs) => {
    let result: ReturnType<typeof validateRichDoc> | undefined;
    expect(timed(() => { result = validateRichDoc(styled(attrs)); })).toBeLessThan(LIMIT_MS);
    expect(result?.ok).toBe(false);
  });

  it.each([
    ["a colour with a run of spaces", `<p style="color: a${spaces}b">x</p>`],
    ["a font shorthand of digits", `<p style="font: ${digits}!">x</p>`],
    ["a font shorthand of digits with a unit", `<p style="font: ${digits}px ${digits}">x</p>`],
    ["a style padded with spaces", `<p style="${spaces}color: red${spaces};${spaces}">x</p>`],
    ["many unclosed tags", "<a".repeat(100_000)],
    ["many unclosed quoted tags", '<a title="'.repeat(50_000)],
    ["a tag padded with spaces", `<span${spaces}>x</span>`],
    ["a long attribute name", `<span ${"a".repeat(200_000)}>x</span>`],
    ["many unclosed script tags", "<script".repeat(50_000)],
    ["many unclosed comments", "<!--".repeat(50_000)],
    ["many head tags", "<head>".repeat(50_000)],
    ["many entities without semicolons", "&#x1".repeat(50_000)],
    ["unclosed paragraphs", "<p>x".repeat(2_000)],
    ["blocks nested to the depth limit around many paragraphs", `${"<div>".repeat(95)}${"<p>x</p>".repeat(2_000)}`],
    ["inline wrappers nested to the depth limit around blocks", `${"<b>".repeat(95)}${"<p>x</p>".repeat(2_000)}`],
    ["tables nested in cells", `${"<table><tr><td>".repeat(30)}x`],
  ])("fromHtml reads %s in linear time and returns a valid document", (_, html) => {
    // Large inputs are compared with plain text of the same length read the same way (best of two runs), so the bound
    // holds under a loaded test runner: the old quadratic reader took seconds where this allows milliseconds.
    const baseline = Math.min(timed(() => fromHtml(`<p>${"x".repeat(html.length)}</p>`)), timed(() => fromHtml(`<p>${"x".repeat(html.length)}</p>`)));
    let doc: ReturnType<typeof fromHtml> | undefined;
    expect(Math.min(timed(() => { doc = fromHtml(html); }), timed(() => { doc = fromHtml(html); }))).toBeLessThan(baseline * 3 + LIMIT_MS);
    expect(validateRichDoc(doc).ok).toBe(true);
  });

  it("parses each pathological style value in under 50 ms", () => {
    for (const value of [`a${spaces}b`, `${digits}px`, `#fff${spaces}!important`, `${spaces}`]) {
      expect(timed(() => { safeTextColor(value); safeFontSize(value); safeFontFamily(value); })).toBeLessThan(LIMIT_MS);
    }
    expect(timed(() => textStyleFromCss(`font: ${digits}!; color: a${spaces}b; background: ${spaces}x`))).toBeLessThan(LIMIT_MS);
  });
});
