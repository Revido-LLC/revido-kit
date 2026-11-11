// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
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
    const baseline = timed(`<p title="${"x".repeat(html.length)}">x</p>`);
    expect(timed(html) - baseline).toBeLessThan(50);
  });
});
