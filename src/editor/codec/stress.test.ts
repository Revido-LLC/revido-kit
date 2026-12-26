import { describe, expect, it } from "vitest";
import { fromHtml } from "./html";
import { fromMarkdown } from "./from-markdown";
import { toMarkdown } from "./to-markdown";
import { validateRichDoc } from "./schema";
import { safeFontFamily, safeFontSize, safeTextColor, textStyleFromCss } from "./text-style";

// Server gates run on untrusted input: every pathological shape must stay linear.
const LIMIT_MS = 50;
const timed = (run: () => unknown) => {
  const start = performance.now();
  run();
  return performance.now() - start;
};
// Best of three runs: a garbage-collection pause or a busy test runner cannot fail a bound on its own.
const best = (run: () => unknown) => Math.min(timed(run), timed(run), timed(run));
// Ordinary HTML of the given length (paragraphs, as many nodes as real mail), read the way the input is.
const ordinaryTime = (length: number) => best(() => { try { fromHtml("<p>x</p>".repeat(Math.ceil(length / 8))); } catch { /* the gate may refuse its size; the work is measured */ } });
const spaces = " ".repeat(200_000);
const digits = "1".repeat(200_000);
const styled = (attrs: Record<string, unknown>) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "textStyle", attrs }] }] }] });

// Timing runs repeat large inputs; under a full parallel suite that can take longer than the default 5 s.
describe("linear-time text style and HTML parsing", { timeout: 60_000 }, () => {
  it.each([
    ["colour with a run of spaces", { color: `a${spaces}b` }],
    ["size with a run of spaces", { fontSize: `a${spaces}b` }],
    ["family with a run of spaces", { fontFamily: `a${spaces}b` }],
    ["colour ending in spaces and !important", { color: `red${spaces}!${spaces}important` }],
    ["size made of digits", { fontSize: `${digits}px` }],
  ])("validateRichDoc refuses a %s quickly", (_, attrs) => {
    let result: ReturnType<typeof validateRichDoc> | undefined;
    // Values this long are refused by length before any pattern runs: constant time.
    expect(best(() => { result = validateRichDoc(styled(attrs)); })).toBeLessThan(LIMIT_MS);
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
    ["tables nested in cells", `${"<table><tr><td>".repeat(20)}x`],
  ])("fromHtml reads %s in linear time and returns a valid document", (_, html) => {
    // Large inputs are compared with plain text of the same length read the same way (best of two runs), so the bound
    // holds under a loaded test runner: the old quadratic reader took seconds where this allows milliseconds.
    const baseline = Math.max(best(() => fromHtml(`<p>${"x".repeat(html.length)}</p>`)), ordinaryTime(html.length));
    // Either a valid document or a RangeError from the reader's limits (nesting deeper than 100, the gate's size).
    let doc: ReturnType<typeof fromHtml> | undefined, refused: unknown;
    const read = () => { try { doc = fromHtml(html); } catch (error) { refused = error; } };
    expect(best(read)).toBeLessThan(baseline * 4 + 20);
    if (refused) expect(refused).toBeInstanceOf(RangeError);
    else expect(validateRichDoc(doc).ok).toBe(true);
  });

  it("parses each pathological style value in linear time", () => {
    // Refused by length before any pattern runs: constant time.
    for (const value of [`a${spaces}b`, `${digits}px`, `#fff${spaces}!important`, `${spaces}`]) {
      expect(best(() => { safeTextColor(value); safeFontSize(value); safeFontFamily(value); })).toBeLessThan(LIMIT_MS);
    }
    // A whole style attribute is scanned once per property: compared with a plain style of the same length.
    const hostile = `font: ${digits}!; color: a${spaces}b; background: ${spaces}x`;
    const plain = `x: ${"y".repeat(hostile.length)}`;
    expect(best(() => textStyleFromCss(hostile))).toBeLessThan(best(() => textStyleFromCss(plain)) * 4 + 20);
  });
});

describe("Markdown made to be slow", () => {
  it.each([["closed brackets", `@[${"[[]".repeat(2000)}`], ["open brackets", `@[${"[".repeat(5000)}`], ["escapes", `@[${"[a\\]".repeat(2000)}`], ["mentions in mentions", "@[".repeat(20_000)], ["plain signs", "<".repeat(40_000)]])("reads marks that never end: %s", (_, text) => {
    const from = performance.now();
    fromMarkdown(text);
    expect(performance.now() - from).toBeLessThan(3000);
  });
  it("still reads brackets in the name of a mention", () => {
    for (const [name, label] of [["Mark [sales]", "Mark [sales]"], ["Mark [sales", "Mark [sales"], ["a \\] b", "a ] b"]]) {
      const paragraph = fromMarkdown(`@[${name}](user:7) hello`).content![0]!;
      expect(paragraph.content![0]).toMatchObject({ type: "reference", attrs: { label, id: "7" } });
    }
  });
  it("writes bold text with many spaces, and keeps spaces at its ends outside the mark", () => {
    const write = (text: string) => toMarkdown({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text, marks: [{ type: "bold" }] }, { type: "text", text: "end" }] }] });
    const from = performance.now();
    write(`a${" ".repeat(50_000)}b`);
    expect(performance.now() - from).toBeLessThan(1000);
    expect(write("a b  c ")).toBe("**a b  c** end");
  });
});
