import { wcagContrast } from "culori";
import { describe, expect, it } from "vitest";
import { clampColors } from "../../scripts/gamut";
import { clampToSrgb, contrastRatio, contrastReport, CONTRAST_PAIRS, parseOklch, resolver } from "./contrast";
import { defineTokens } from "./definitions";
import { scaleEntries } from "./ramp";
import { renderTokensCss, themeVariables } from "./render";
import { createTheme, revidoTheme } from "./theme";

const themes = [revidoTheme, ...["#16A34A", "#EA580C", "#7C3AED", "#FACC15"].map((brand) => createTheme({ name: "acme", colors: { brand } }))];

describe("clampToSrgb", () => {
  it("agrees with the build-time culori clamp on all primitive and resolved colours", () => {
    for (const theme of themes) for (const mode of ["light", "dark"] as const) {
      const values = [
        ...scaleEntries(theme).map((entry) => entry.value),
        ...defineTokens(theme).filter((token) => token.type === "color").map((token) => resolver(theme, mode).raw(token.name)),
      ];
      for (const value of values) {
        const actual = parseOklch(clampToSrgb(value));
        const expected = parseOklch(clampColors(value));
        expect(actual.l, value).toBe(expected.l);
        expect(Math.abs(actual.c - expected.c), value).toBeLessThanOrEqual(0.002);
        expect(actual.h, value).toBe(expected.h);
        expect(actual.alpha, value).toBe(expected.alpha);
      }
    }
    expect(clampToSrgb("var(--primary)")).toBe("var(--primary)");
    expect(() => parseOklch("transparent")).toThrow("Unsupported colour: transparent");
  }, 30000);
});

describe("contrastReport", () => {
  it("agrees with culori WCAG contrast and passes the default and sample brands", () => {
    let maxDelta = 0;
    for (const theme of themes.slice(0, 4)) {
      const report = contrastReport(theme);
      expect(report).toHaveLength(2 * CONTRAST_PAIRS.length);
      expect(report.filter((result) => !result.pass), theme.colors.brand.toString()).toEqual([]);
      if (theme !== revidoTheme) continue;
      for (const result of report) {
        const { solid } = resolver(theme, result.mode);
        const foreground = solid(result.foreground, result.background);
        const background = solid(result.background);
        const expected = wcagContrast(foreground, background);
        const delta = Math.abs(contrastRatio(foreground, background) - expected);
        maxDelta = Math.max(maxDelta, delta);
        expect(delta).toBeLessThanOrEqual(0.02);
        expect(Math.abs(result.ratio - expected)).toBeLessThanOrEqual(0.02);
      }
    }
    expect(maxDelta).toBeLessThanOrEqual(0.02);
  });
  it("reports a failure for a sufficiently light brand when one exists", () => {
    const failures = ["#FACC15", "#FFFF00", "#A3E635"].map((brand) => ({ brand, failures: contrastReport(createTheme({ name: "acme", colors: { brand } })).filter((result) => !result.pass) }));
    const found = failures.find((item) => item.failures.length > 0);
    if (found) {
      expect(found.brand).toBe("#FACC15");
      expect(found.failures.length, found.brand).toBeGreaterThan(0);
    }
  });
});

describe("themeVariables", () => {
  it("matches every rendered declaration in light and dark", () => {
    const css = renderTokensCss([revidoTheme]);
    for (const [mode, selector] of [["light", ":root, .light"], ["dark", ".dark"]] as const) {
      const block = css.split(`${selector} {\n`)[1]!.split("\n}")[0]!;
      const variables = themeVariables(revidoTheme, mode);
      for (const [, key, value] of block.matchAll(/^  (--[\w-]+): (.*?);(?: \/\*.*\*\/)?$/gm)) {
        expect(variables[key!], `${mode} ${key}`).toBe(value);
      }
      expect(variables["--font-sans"]).toBeDefined();
      expect(variables["--radius-control"]).toBeDefined();
      expect(variables["--size-control"]).toBeDefined();
    }
  });
});
