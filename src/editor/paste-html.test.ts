// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { parse } from "parse5";
import { normalizePastedHtml } from "./paste-html";

const options = { textStyle: true, alignment: true, allowsNode: () => false };
const spaces = " ".repeat(200_000);
const digits = "1".repeat(200_000);
// Parsing the same amount of plain markup is the baseline; pathological styles must not cost much more than that.
const timed = (html: string) => {
  const start = performance.now();
  normalizePastedHtml(html, options);
  return performance.now() - start;
};

describe("normalizePastedHtml in linear time", () => {
  it.each([
    ["a colour with a run of spaces", `<p style="color: a${spaces}b">x</p>`],
    ["a style padded with spaces and semicolons", `<p style="${spaces};${spaces}color: red;${spaces}">x</p>`],
    ["a font shorthand of digits", `<p style="font: ${digits}!">x</p>`],
    ["a font family of spaces", `<p style="font-family: a${spaces}b">x</p>`],
    ["an alignment padded with spaces", `<div style="text-align:${spaces}center${spaces}!important">x</div>`],
  ])("handles %s in under 50 ms beyond parsing", (_, html) => {
    const plain = `<p title="${"x".repeat(html.length)}">x</p>`;
    const baseline = Math.min(timed(plain), timed(plain));
    expect(Math.min(timed(html), timed(html)) - baseline).toBeLessThan(50);
  });

  const nested = (tag: string, depth: number, inner: string) => `${`<${tag}>`.repeat(depth)}${inner}${`</${tag.split(" ")[0]}>`.repeat(depth)}`;
  // Parsing deep HTML itself costs time proportional to depth (the HTML parser checks open elements per tag, as browsers
  // do). The normalization, its own parse included, must stay within twice the parse plus 50 ms, where the old
  // depth × size behaviour cost 10–20 times the parse. The best of two runs keeps garbage collection out of the numbers.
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
    const parse = Math.min(parseTime(html), parseTime(html));
    expect(Math.min(timed(html), timed(html))).toBeLessThan(parse * 2 + 50);
  });

  it("flattens a deeply nested cell into one row with a line per block", () => {
    const html = normalizePastedHtml(`<table><tr><td>${nested("div", 50, "<p>One</p>\n  <p>Two</p>")}</td><td>Next</td></tr></table>`, options);
    const body = new DOMParser().parseFromString(html, "text/html").body;
    expect(body.querySelectorAll("p")).toHaveLength(1);
    expect(body.querySelector("p")?.innerHTML).toBe("One<br>Two · Next");
  });
});
