// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { parse } from "parse5";
import { normalizePastedHtml } from "./paste-html";

const options = { textStyle: true, alignment: true, allowsNode: () => false };
const spaces = " ".repeat(200_000);
const digits = "1".repeat(200_000);
// Parsing the same amount of plain markup is the baseline; pathological styles must not cost much more than that.
const once = (html: string) => {
  const start = performance.now();
  try { normalizePastedHtml(html, options); } catch { /* refused by the limits; the work is measured */ }
  return performance.now() - start;
};
// Best of three runs: a garbage-collection pause or a busy test runner cannot fail a bound on its own.
const timed = (html: string) => Math.min(once(html), once(html), once(html));

// Timing runs repeat large inputs; under a full parallel suite that can take longer than the default 5 s.
describe("normalizePastedHtml in linear time", { timeout: 60_000 }, () => {
  it.each([
    ["a colour with a run of spaces", `<p style="color: a${spaces}b">x</p>`],
    ["a style padded with spaces and semicolons", `<p style="${spaces};${spaces}color: red;${spaces}">x</p>`],
    ["a font shorthand of digits", `<p style="font: ${digits}!">x</p>`],
    ["a font family of spaces", `<p style="font-family: a${spaces}b">x</p>`],
    ["an alignment padded with spaces", `<div style="text-align:${spaces}center${spaces}!important">x</div>`],
  ])("handles %s in linear time", (_, html) => {
    // Relative to plain markup of the same length (best of two runs), so a loaded test runner cannot fail it.
    const plain = `<p title="${"x".repeat(html.length)}">x</p>`;
    const baseline = timed(plain);
    expect(timed(html)).toBeLessThan(baseline * 4 + 20);
  });

  // Inputs that make an HTML parser's formatting-element handling quadratic or multiply nodes are refused before or
  // while parsing (RangeError), costing no more than reading plain text of the same length.
  it.each([
    ["1,000 distinct unclosed <b> across 5,000 paragraphs", `<p>${Array.from({ length: 1_000 }, (_, i) => `<b id=${i}>`).join("")}x${"<p>x".repeat(5_000)}`],
    ["misnested <b> around nine divs, 9,500 times", `${"<b>" + "<div>".repeat(9) + "</b>"}`.repeat(9_500)],
    ["templates with spans", "<template><span>".repeat(5_000)],
    ["90 distinct <b> re-opened in 50,000 paragraphs", `<p>${Array.from({ length: 90 }, (_, i) => `<b id=${i}>`).join("")}x${"<p>x".repeat(50_000)}`],
    ["<b><div>x</b> repeated 50,000 times", "<b><div>x</b>".repeat(50_000)],
  ])("refuses %s quickly", (_, html) => {
    // Baseline: ordinary HTML of the same length (as many nodes as real mail), not plain text, which builds one node.
    const ordinary = "<p>x</p>".repeat(Math.ceil(html.length / 8));
    const baseline = timed(ordinary);
    expect(() => normalizePastedHtml(html, options)).toThrow(RangeError);
    expect(timed(html)).toBeLessThan(baseline * 4 + 20);
  });

  const nested = (tag: string, depth: number, inner: string) => `${`<${tag}>`.repeat(depth)}${inner}${`</${tag.split(" ")[0]}>`.repeat(depth)}`;
  // Parsing deep HTML itself costs time proportional to depth (the HTML parser checks open elements per tag, as browsers
  // do). The baseline is the larger of parsing this input and normalizing ordinary HTML of the same length; the
  // normalization must stay within four times it, where the old depth × size behaviour cost 10–20 times the parse.
  // The best of two runs keeps garbage collection out of the numbers.
  const parseTime = (html: string) => {
    const start = performance.now();
    parse(html);
    return performance.now() - start;
  };
  it.each([
    ["deeply nested blocks in a table cell (500 divs around 5,000 paragraphs)", `<table><tr><td>${nested("div", 500, "<p>x</p>".repeat(5_000))}</td></tr></table>`],
    ["deeply nested inline wrappers around blocks in a table cell", `<table><tr><td>${nested("b", 500, "<p>x</p>".repeat(5_000))}</td></tr></table>`],
    ["nested tables", nested("table><tr><td", 100, "x")],
    ["deeply nested styled spans", nested('span style="color: red"', 2_000, "x".repeat(10))],
    ["deeply nested blocks", nested("div", 500, "<p>x</p>".repeat(5_000))],
  ])("handles %s in linear time", (_, html) => {
    const ordinary = "<p>x</p>".repeat(Math.ceil(html.length / 8));
    const baseline = Math.max(Math.min(parseTime(html), parseTime(html)), timed(ordinary));
    expect(timed(html)).toBeLessThan(baseline * 4 + 20);
  });

  it("reads 40,000 body tags with attributes in linear time", () => {
    const html = Array.from({ length: 40_000 }, (_, i) => `<body a${i}>`).join("") + "<p>x</p>";
    const ordinary = "<p>x</p>".repeat(Math.ceil(html.length / 8));
    expect(timed(html)).toBeLessThan(timed(ordinary) * 4 + 20);
  });

  it("applies the 1,000,000-character limit to a paste", () => {
    expect(() => normalizePastedHtml(`<p>${"x".repeat(1_000_000)}</p>`, options)).toThrow(new RangeError("HTML exceeds the 1,000,000-character limit"));
  });

  it("flattens a deeply nested cell into one row with a line per block", () => {
    const html = normalizePastedHtml(`<table><tr><td>${nested("div", 50, "<p>One</p>\n  <p>Two</p>")}</td><td>Next</td></tr></table>`, options);
    const body = new DOMParser().parseFromString(html, "text/html").body;
    expect(body.querySelectorAll("p")).toHaveLength(1);
    expect(body.querySelector("p")?.innerHTML).toBe("One<br>Two · Next");
  });
});
