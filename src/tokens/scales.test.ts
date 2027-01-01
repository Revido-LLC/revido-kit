import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { converter } from "culori";
import { describe, expect, it } from "vitest";
import { clampColors } from "../../scripts/gamut";
import { hexToOklch } from "./color";
import { MODES, wcagAaFailures } from "./__fixtures__/contrast";
import { defineTokens } from "./definitions";
import { NEUTRAL_STEPS, SCALE_STEPS, neutral, scale, scaleEntries, type ScaleName } from "./ramp";
import { renderThemeCss, renderTokensCss, renderTokensJson } from "./render";
import { createTheme, revidoTheme } from "./theme";

const generated = resolve(__dirname, "../generated");
const baseline = JSON.parse(readFileSync(resolve(__dirname, "__fixtures__/baseline-tokens.json"), "utf8"));
const scales: ScaleName[] = ["brand", "error", "warning", "success", "info"];
const steps = Object.keys(SCALE_STEPS).map(Number) as Array<keyof typeof SCALE_STEPS>;
const graySteps = Object.keys(NEUTRAL_STEPS).map(Number) as Array<keyof typeof NEUTRAL_STEPS>;
const lch = (value: string) => {
  const match = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)/.exec(value);
  if (!match) throw new Error(`Not OKLCH: ${value}`);
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
};

type ResolvedToken = { light: string; dark: string };
function semanticValues(json: Record<string, unknown>): Map<string, ResolvedToken> {
  const values = new Map<string, ResolvedToken>();
  const walk = (node: Record<string, unknown>) => {
    if (typeof node.$type === "string") {
      const meta = (node.$extensions as Record<string, Record<string, string>>)["dev.revido.kit"]!;
      const light = node.$value as string;
      values.set(meta.cssVar!.slice(2), { light, dark: meta.dark ?? light });
      return;
    }
    for (const value of Object.values(node)) {
      if (value && typeof value === "object" && !Array.isArray(value)) walk(value as Record<string, unknown>);
    }
  };
  walk(json);
  return values;
}

describe("frozen semantic baseline", () => {
  // Deliberate dark-mode changes: the four feedback roles were re-tuned, and muted/secondary
  // were lifted a step because they equalled the card/popover surfaces they sit on. Control borders and
  // tertiary text (placeholders) went up for 3:1 and 4.5:1 on every surface: see "theme controls" in contrast.test.ts.
  // shadow-card is an invisible shadow instead of `none`, which cancelled every ring stacked with it.
  const DARK_CHANGES = /^(destructive|success|warning|info)|^(muted|secondary|input|foreground-tertiary|muted-foreground|shadow-card)$/;
  // Deliberate interactive-state token changes in both modes (Hendriks audit):
  // border-strong separated from input, and hover/active/selected steps widened.
  // primary-hover now moves away from its label colour, so the label keeps AA for any brand.
  // Deliberate look of 0.39.0: larger corners of one family (8/12/16) and brighter soft fills behind icons in light mode.
  // `info` is a little darker: its text has to read on its own tint over every surface.
  const LOOK_CHANGES = /^(radius|radius-(control|card|dialog)|info|(destructive|success|warning|info)-subtle)$/;
  const INTERACTIVE_STATE_CHANGES = /^(primary-hover|background-hover|background-active|background-selected|accent|border-strong|sidebar-accent)$/;

  it("preserves every resolved value except the deliberate dark-mode, interactive-state and look changes", () => {
    const before = semanticValues(baseline);
    const after = semanticValues(JSON.parse(renderTokensJson(revidoTheme, clampColors)));
    const changed: string[] = [];
    for (const [name, old] of before) {
      const next = after.get(name);
      if (!next) { changed.push(`${name}: missing`); continue; }
      for (const mode of MODES) {
        if (old[mode] !== next[mode] && !(mode === "dark" && DARK_CHANGES.test(name)) && !INTERACTIVE_STATE_CHANGES.test(name) && !LOOK_CHANGES.test(name)) {
          changed.push(`${name} ${mode}: ${old[mode]} → ${next[mode]}`);
        }
      }
    }
    expect(changed).toEqual([]);
  });

  // Danger text moved one scale step lighter: at the original step it fell below AA on its own
  // soft hover fill inside popovers and dialogs. The other roles stay within a tuning nudge.
  const TOLERANCE = {
    destructive: { chroma: 0.04, lightness: 0.081 },
    success: { chroma: 0.035, lightness: 0.04 },
    warning: { chroma: 0.035, lightness: 0.04 },
    info: { chroma: 0.035, lightness: 0.04 },
  } as const;
  for (const role of ["destructive", "success", "warning", "info"] as const) {
    it(`${role} dark color stays near its original saturation and lightness`, () => {
      const old = lch(semanticValues(baseline).get(role)!.dark);
      const current = semanticValues(JSON.parse(renderTokensJson(revidoTheme, clampColors))).get(role)!;
      const next = lch(current.dark);
      expect(Math.abs(next.c - old.c), `${role} chroma: ${old.c} → ${next.c}`).toBeLessThanOrEqual(TOLERANCE[role].chroma);
      expect(Math.abs(next.l - old.l), `${role} lightness: ${old.l} → ${next.l}`).toBeLessThanOrEqual(TOLERANCE[role].lightness);
    });
  }
});

describe("hexToOklch", () => {
  const culoriOklch = converter("oklch");
  for (const hex of ["#4460E6", "#16A34A", "#EA580C", "#7C3AED", "#DC2626", "#F59E0B", "#0EA5E9", "#000000", "#FFFFFF", "#808080"]) {
    it(`matches culori for ${hex}`, () => {
      const actual = hexToOklch(hex);
      const expected = culoriOklch(hex)!;
      expect(Math.abs(actual.l - expected.l)).toBeLessThanOrEqual(0.002);
      expect(Math.abs(actual.c - expected.c)).toBeLessThanOrEqual(0.002);
      if (actual.c < 0.0005) expect(actual.h).toBe(0);
      else expect(Math.abs(((actual.h - (expected.h ?? 0) + 540) % 360) - 180)).toBeLessThanOrEqual(0.5);
    });
  }
  it("accepts shorthand hex", () => {
    const actual = hexToOklch("#0f8");
    const expected = culoriOklch("#00ff88")!;
    expect(actual.l).toBeCloseTo(expected.l, 3);
    expect(actual.c).toBeCloseTo(expected.c, 3);
  });
});

describe("scale ramps", () => {
  it("keeps every brand step at its pre-status-curve value", () => {
    const expected = {
      25: "oklch(0.985 0.007 269.41)",
      50: "oklch(0.97 0.014 269.41)",
      100: "oklch(0.935 0.0308 269.41)",
      200: "oklch(0.875 0.0607 269.41)",
      300: "oklch(0.79 0.1055 269.41)",
      400: "oklch(0.68 0.168 269.41)",
      500: "oklch(0.548 0.205 269.41)",
      600: "oklch(0.48 0.2065 269.41)",
      700: "oklch(0.41 0.2006 269.41)",
      800: "oklch(0.34 0.1876 269.41)",
      900: "oklch(0.28 0.1712 269.41)",
      950: "oklch(0.22 0.1449 269.41)",
    } as const;
    for (const step of steps) {
      expect(clampColors(scale(revidoTheme, "brand", step)), `brand-${step}`).toBe(expected[step]);
    }
  });

  for (const name of scales) {
    it(`${name} has 12 decreasing steps and preserves its input at 500`, () => {
      const values = steps.map((step) => lch(scale(revidoTheme, name, step)));
      expect(values).toHaveLength(12);
      for (let i = 1; i < values.length; i++) expect(values[i]!.l).toBeLessThan(values[i - 1]!.l);
      const input = revidoTheme.colors[name];
      const expected = typeof input === "string" ? hexToOklch(input) : input;
      for (const channel of ["l", "c", "h"] as const) {
        expect(Math.abs(values[steps.indexOf(500)]![channel] - expected[channel]), `${name}.${channel}`).toBeLessThanOrEqual(0.0005);
      }
    });
  }
  it("gray keeps all 20 decreasing steps", () => {
    const values = graySteps.map((step) => lch(neutral(revidoTheme, step)));
    expect(values).toHaveLength(20);
    for (let i = 1; i < values.length; i++) expect(values[i]!.l).toBeLessThan(values[i - 1]!.l);
  });
  it("preserves a hex main color at step 500 to within 0.0005 on every channel", () => {
    for (const hex of ["#16A34A", "#EA580C", "#7C3AED"]) {
      const theme = createTheme({ name: "acme", colors: { brand: hex } });
      const actual = lch(scale(theme, "brand", 500));
      const expected = hexToOklch(hex);
      for (const channel of ["l", "c", "h"] as const) {
        expect(Math.abs(actual[channel] - expected[channel]), `${hex}.${channel}`).toBeLessThanOrEqual(0.0005);
      }
    }
  });
  it("lists gray before the five color scales", () => {
    const names = scaleEntries(revidoTheme).map((entry) => entry.name);
    expect(names).toEqual([
      ...graySteps.map((step) => `gray-${step}`),
      ...scales.flatMap((name) => steps.map((step) => `${name}-${step}`)),
    ]);
  });
});

describe("scale emission and semantic refs", () => {
  it("emits every scale in the light block once and maps each to Tailwind", () => {
    const css = readFileSync(resolve(generated, "tokens.css"), "utf8");
    const themeCss = readFileSync(resolve(generated, "theme.css"), "utf8");
    const light = css.split(":root, .light {")[1]?.split("\n}")[0] ?? "";
    const dark = css.split(".dark {")[1]?.split("\n}")[0] ?? "";
    for (const { name } of scaleEntries(revidoTheme)) {
      expect(light).toContain(`--${name}: `);
      expect(dark).not.toContain(`--${name}: `);
      expect(themeCss).toContain(`--color-${name}: var(--${name});`);
    }
    expect(light).toContain("--primary: var(--brand-500);");
    expect(dark).toContain("--primary: var(--brand-500);");
  });
  it("keeps JSON resolved and references every opaque scale-derived semantic token", () => {
    const entries = new Map(scaleEntries(revidoTheme).map(({ name, value }) => [value, name]));
    const steps = new Set(entries.values());
    for (const token of defineTokens(revidoTheme).filter((token) => token.type === "color")) {
      for (const mode of MODES) {
        const value = mode === "dark" ? token.dark! : token.light;
        if (entries.has(value)) expect(token.ref?.[mode], `${token.name} ${mode}`).toBeDefined();
        // A scale step has no opacity; a translucent token may follow another token, never a step.
        if (value.includes(" / ")) expect(steps.has(token.ref?.[mode] ?? ""), `${token.name} ${mode}`).toBe(false);
      }
    }
    const json = JSON.parse(renderTokensJson(revidoTheme, clampColors));
    expect(json.color.brand["500"].$value).toBe(clampColors(scale(revidoTheme, "brand", 500)));
    expect(json.color.primary.default.$value).toBe(clampColors(scale(revidoTheme, "brand", 500)));
    expect(json.color.primary.default.$extensions["dev.revido.kit"].ref).toBe("brand-500");
    expect(json.color.background.default.$extensions["dev.revido.kit"].ref).toBe("gray-25");
    expect(json.color.background.default.$extensions["dev.revido.kit"].refDark).toBe("gray-950");
    expect(renderTokensCss([revidoTheme], clampColors)).toContain("--primary: var(--brand-500);");
  });
});

describe("hex-based createTheme contrast", () => {
  for (const brand of ["#16A34A", "#EA580C", "#7C3AED"]) {
    it(`${brand} passes the same WCAG AA matrix`, () => {
      const theme = createTheme({ name: "acme", colors: { brand } });
      for (const mode of MODES) expect(wcagAaFailures(theme, mode), `${brand} ${mode}`).toEqual([]);
    });
  }
});
