import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { converter, parse, wcagContrast, type Rgb } from "culori";
import { describe, expect, it } from "vitest";
import { renderAll } from "../../scripts/build-tokens";
import { clampColors } from "../../scripts/gamut";
import { defineTokens } from "./definitions";
import { createTheme, revidoTheme } from "./theme";
import type { Mode, ThemeInput } from "./types";

const toRgb = converter("rgb");
const generated = resolve(__dirname, "../generated");

function resolver(theme: ThemeInput, mode: Mode) {
  const tokens = new Map(defineTokens(theme).map((t) => [t.name, t]));
  const raw = (name: string): string => {
    const t = tokens.get(name);
    if (!t) throw new Error(`Unknown token --${name}`);
    const value = mode === "dark" && t.dark !== undefined ? t.dark : t.light;
    const ref = /^var\(--([\w-]+)\)$/.exec(value);
    return ref ? raw(ref[1]!) : clampColors(value);
  };
  /** Opaque sRGB colour of `name`, composited over `over` when translucent. */
  const solid = (name: string, over = "background"): Rgb => {
    const color = toRgb(parse(raw(name))!);
    const alpha = color.alpha ?? 1;
    if (alpha >= 1) return { ...color, alpha: 1 };
    const base = solid(over);
    const mix = (a: number, b: number) => a * alpha + b * (1 - alpha);
    return { mode: "rgb", r: mix(color.r, base.r), g: mix(color.g, base.g), b: mix(color.b, base.b), alpha: 1 };
  };
  return { raw, solid };
}

const SURFACES = ["background", "background-canvas", "background-raised", "background-sunken", "card", "popover"];
const TEXT = [
  "foreground", "foreground-secondary", "foreground-tertiary", "muted-foreground", "card-foreground",
  "popover-foreground", "primary-text", "destructive", "success", "warning", "info", "sidebar-foreground",
];
const MODES: Mode[] = ["light", "dark"];

describe("generated files", () => {
  it("match a fresh render — run `pnpm --filter @revido-llc/kit build` after editing tokens", () => {
    for (const [file, content] of Object.entries(renderAll())) {
      expect(readFileSync(resolve(generated, file), "utf8"), file).toBe(content);
    }
  });
});

describe("token definitions", () => {
  const tokens = defineTokens(revidoTheme);

  it("have unique names and a description for agents and the /design hub", () => {
    expect(new Set(tokens.map((t) => t.name)).size).toBe(tokens.length);
    for (const t of tokens) expect(t.description.length, t.name).toBeGreaterThan(8);
  });

  it("give every colour an explicit dark value", () => {
    for (const t of tokens.filter((x) => x.type === "color")) expect(t.dark, t.name).toBeDefined();
  });

  it("point deprecated tokens at a real replacement", () => {
    const names = new Set(tokens.map((t) => t.name));
    for (const t of tokens.filter((x) => x.deprecated)) expect(names.has(t.deprecated!), t.name).toBe(true);
  });

  it("keep dark cards ≥ 0.06 lightness above the page (boards stay readable)", () => {
    const l = (name: string) => Number(/oklch\(([\d.]+)/.exec(resolver(revidoTheme, "dark").raw(name))![1]);
    expect(l("background-raised") - l("background")).toBeGreaterThanOrEqual(0.06);
  });
});

describe("WCAG 2.2 AA contrast", () => {
  for (const mode of MODES) {
    const { solid } = resolver(revidoTheme, mode);

    it(`${mode}: every text token is ≥ 4.5:1 on every surface`, () => {
      const failures: string[] = [];
      for (const surface of SURFACES) {
        for (const text of TEXT) {
          const ratio = wcagContrast(solid(text, surface), solid(surface));
          if (ratio < 4.5) failures.push(`${text} on ${surface}: ${ratio.toFixed(2)}`);
        }
      }
      expect(failures).toEqual([]);
    });

    it(`${mode}: text on solid fills is ≥ 4.5:1`, () => {
      for (const [text, fill] of [
        ["primary-foreground", "primary"],
        ["destructive-foreground", "destructive"],
        ["success-foreground", "success"],
        ["warning-foreground", "warning"],
        ["info-foreground", "info"],
      ] as const) {
        expect(wcagContrast(solid(text), solid(fill)), `${text} on ${fill}`).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`${mode}: soft-tint badges keep their text ≥ 4.5:1`, () => {
      for (const role of ["destructive", "success", "warning", "info"]) {
        const tint = solid(`${role}-subtle`, "background");
        expect(wcagContrast(solid(role), tint), `${role} on ${role}-subtle`).toBeGreaterThanOrEqual(4.5);
      }
      expect(wcagContrast(solid("primary-text"), solid("primary-subtle"))).toBeGreaterThanOrEqual(4.5);
    });

    it(`${mode}: focus ring and inputs are ≥ 3:1 (non-text UI)`, () => {
      expect(wcagContrast(solid("ring"), solid("background"))).toBeGreaterThanOrEqual(3);
      expect(wcagContrast(solid("primary"), solid("background"))).toBeGreaterThanOrEqual(3);
    });
  }
});

describe("createTheme", () => {
  it("keeps the AA guarantees when a client swaps the accent", () => {
    const acme = createTheme({ name: "acme", accent: { lightness: 0.55, chroma: 0.15, hue: 150 } });
    for (const mode of MODES) {
      const { solid } = resolver(acme, mode);
      expect(wcagContrast(solid("primary-foreground"), solid("primary"))).toBeGreaterThanOrEqual(4.5);
      expect(wcagContrast(solid("primary-text"), solid("background"))).toBeGreaterThanOrEqual(4.5);
    }
  });
});
