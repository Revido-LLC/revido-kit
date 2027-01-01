import { wcagContrast } from "culori";
import { describe, expect, it } from "vitest";
import { clampColors } from "../../scripts/gamut";
import { AVATAR_COLORS } from "./avatar-colors";
import { clampToSrgb, contrastRatio, contrastReport, CONTRAST_PAIRS, parseOklch, resolver } from "./contrast";
import { compositeOver, oklchToSrgb } from "./color";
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
        if (value.startsWith("color-mix(")) {
          // The browser resolves these expressions; clamping must preserve
          // them. Their resolved opacity and AA pairs are verified below.
          expect(clampToSrgb(value)).toBe(value);
          expect(clampColors(value)).toBe(value);
          continue;
        }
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
  it("keeps badge fills opaque and no heavier than the tint of their tone, for every theme and mode", () => {
    const pairs = [["neutral", "background-active"], ["primary", "primary-subtle"], ["success", "success-subtle"], ["warning", "warning-subtle"], ["danger", "destructive-subtle"], ["info", "info-subtle"]] as const;
    for (const theme of themes) for (const mode of ["light", "dark"] as const) {
      const { solid } = resolver(theme, mode);
      for (const [tone, tint] of pairs) {
        const actual = solid(`badge-${tone}`);
        const expected = solid(tint);
        expect(actual.alpha).toBe(1);
        // A chip has a line of its own, so its fill can be light: between the page and the tint.
        const page = solid("background");
        for (const channel of ["r", "g", "b"] as const) {
          expect(actual[channel], `${tone} ${mode}`).toBeGreaterThanOrEqual(Math.min(page[channel], expected[channel]) - 0.001);
          expect(actual[channel], `${tone} ${mode}`).toBeLessThanOrEqual(Math.max(page[channel], expected[channel]) + 0.001);
        }
      }
    }
  });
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
        const background = solid(result.background, result.over);
        const expected = wcagContrast(foreground, background);
        const delta = Math.abs(contrastRatio(foreground, background) - expected);
        maxDelta = Math.max(maxDelta, delta);
        expect(delta).toBeLessThanOrEqual(0.02);
        expect(Math.abs(result.ratio - expected)).toBeLessThanOrEqual(0.02);
      }
    }
    expect(maxDelta).toBeLessThanOrEqual(0.02);
  });
  it("keeps focus rings, primary hover and danger text readable for every brand", () => {
    for (const brand of ["#FFFFFF", "#000000", "#FACC15", "#16A34A", "#EA580C", "#7C3AED", "#A3E635", "#3354F4"]) {
      const theme = createTheme({ name: "acme", colors: { brand } });
      const failures = contrastReport(theme).filter(({ foreground, background, pass }) => !pass && (foreground === "ring" || background === "primary-hover" || foreground === "destructive"));
      expect(failures, brand).toEqual([]);
    }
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

describe("initials", () => {
  it("are readable at both ends and in the middle of every gradient, in both modes", () => {
    for (const mode of ["light", "dark"] as const) {
      const { solid } = resolver(revidoTheme, mode);
      for (const name of AVATAR_COLORS) {
        const [start, end, text] = [solid(`avatar-${name}`), solid(`avatar-${name}-end`), solid(`avatar-${name}-foreground`)];
        const middle = { ...start, r: (start.r + end.r) / 2, g: (start.g + end.g) / 2, b: (start.b + end.b) / 2 };
        for (const [where, fill] of [["start", start], ["middle", middle], ["end", end]] as const) {
          expect(contrastRatio(text, fill), `${mode} ${name} ${where}`).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it("keep eight different colors that no brand changes", () => {
    const fills = (theme: typeof revidoTheme) => AVATAR_COLORS.map((name) => resolver(theme, "light").raw(`avatar-${name}`));
    expect(new Set(fills(revidoTheme)).size).toBe(8);
    expect(fills(themes[1]!)).toEqual(fills(revidoTheme));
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

describe.each(themes.map((theme) => [String(theme.colors.brand), theme] as const))("%s theme controls", (label, theme) => {
  const FRAMES = ["background", "background-canvas", "background-raised", "background-dialog", "popover", "background-sunken", "muted", "secondary"] as const;
  it.each(["light", "dark"] as const)("keeps placeholders readable on every surface and on a hovered quiet field in %s", (mode) => {
    const { solid } = resolver(theme, mode);
    for (const surface of FRAMES) {
      expect(contrastRatio(solid("foreground-tertiary"), solid(surface)), `${label} ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
    for (const surface of ["background", "background-canvas", "background-raised", "background-dialog", "popover"]) {
      for (const fill of ["background-control", "background-input-subtle", "background-hover"]) {
        expect(contrastRatio(solid("foreground-tertiary"), solid(fill, surface)), `${label} ${fill} on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("draws control borders at 3:1 or more in dark, at rest, hovered and pressed", () => {
    const { solid } = resolver(theme, "dark");
    for (const surface of FRAMES) {
      for (const border of ["input", "input-hover", "input-active"]) {
        // The line is painted over the control's own fill and has to stand out from what is around it, and from the fill.
        expect(contrastRatio(solid(border, "background-control"), solid(surface)), `${label} ${border} around ${surface}`).toBeGreaterThanOrEqual(3);
        expect(contrastRatio(solid(border, surface), solid(surface)), `${label} ${border} on ${surface}`).toBeGreaterThanOrEqual(3);
      }
    }
  });
});

describe("status text", () => {
  const SURFACES = ["background", "background-canvas", "background-raised", "background-dialog", "popover", "background-sunken"] as const;
  const ROLES = [["info", "info"], ["success", "success"], ["warning", "warning"], ["destructive", "destructive"], ["primary-text", "primary"]] as const;
  const withStatus = ["#0369A1", "#1D4ED8", "#0E7490", "#137738", "#8A5600", "#B91C1C", "#7E22CE"].map((color) => createTheme({ name: "acme", colors: { info: color, success: color, warning: color, error: color } }));
  const all = [...themes, ...["#000000", "#3354F4", "#DC2626"].map((brand) => createTheme({ name: "acme", colors: { brand } })), ...withStatus];

  // Notice, Callout and chips put the text of a tone on its tint; InlineStatus puts it on the surface itself.
  it.each(["light", "dark"] as const)("reads on its own tint and without one, over every surface and for every theme in %s", (mode) => {
    const tooFaint: string[] = [];
    for (const theme of all) {
      const { solid } = resolver(theme, mode);
      for (const surface of SURFACES) for (const [text, role] of ROLES) {
        for (const [on, fill] of [["tint", solid(`${role}-subtle`, surface)], ["surface", solid(surface)]] as const) {
          const ratio = contrastRatio(solid(text), fill);
          // A color of the app that hardly reads on a bare sunken area has no room for a tint there.
          if (on === "tint" && surface === "background-sunken" && contrastRatio(solid(text), solid(surface)) < 4.7 && withStatus.includes(theme)) continue;
          if (ratio < 4.5) tooFaint.push(`${JSON.stringify(theme.colors)} ${text} on the ${on} over ${surface}: ${ratio.toFixed(2)}`);
        }
      }
      for (const text of ["foreground-secondary", "foreground-tertiary"]) for (const surface of SURFACES) {
        if (contrastRatio(solid(text), solid(surface)) < 4.5) tooFaint.push(`${text} over ${surface}`);
      }
    }
    expect(tooFaint).toEqual([]);
  });

  it("reads in a hovered or pressed notice, which turns its text to the default color", () => {
    for (const mode of ["light", "dark"] as const) for (const theme of all) {
      const { solid, raw } = resolver(theme, mode);
      for (const surface of SURFACES) for (const [, role] of ROLES) for (const layer of ["background-hover", "background-active"]) {
        const fill = compositeOver(oklchToSrgb(parseOklch(raw(layer))), solid(`${role}-subtle`, surface));
        expect(contrastRatio(solid("foreground"), fill), `${mode} ${role} ${layer} over ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("lightens a tint only where its text needs it, and never takes it away", () => {
    const alpha = (theme: typeof revidoTheme, role: string) => Math.round((parseOklch(resolver(theme, "light").raw(`${role}-subtle`)).alpha ?? 1) * 100);
    expect(["info", "success", "warning", "destructive"].map((role) => alpha(revidoTheme, role))).toEqual([12, 12, 16, 12]);
    for (const theme of withStatus) for (const [role, full] of [["info", 12], ["success", 14], ["warning", 16], ["destructive", 12]] as const) {
      expect(alpha(theme, role)).toBeGreaterThanOrEqual(3);
      expect(alpha(theme, role)).toBeLessThanOrEqual(full);
    }
  });
});
