import { describe, expect, it } from "vitest";
import { wcagAaFailures } from "./__fixtures__/contrast";
import { contrastRatio, parseOklch, resolver } from "./contrast";
import { createTheme, revidoTheme } from "./theme";
import type { Mode, ThemeInput } from "./types";

const THEMES: Array<[string, ThemeInput]> = [
  ["revido", revidoTheme],
  ["acme", createTheme({ name: "acme", colors: { brand: "#16A34A" } })],
  ["hendriks", createTheme({ name: "hendriks", colors: { brand: "#1D4ED8", gray: "#64748B" } })],
];
const MODES: Mode[] = ["light", "dark"];
const SURFACES = ["background", "background-raised"] as const;

function alpha(theme: ThemeInput, mode: Mode, token: string): number {
  return parseOklch(resolver(theme, mode).raw(token)).alpha;
}

function maxChannelDelta(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }): number {
  return Math.max(Math.abs(a.r - b.r), Math.abs(a.g - b.g), Math.abs(a.b - b.b));
}

describe.each(THEMES)("%s theme interactive states", (label, theme) => {
  describe.each(MODES)("%s mode", (mode) => {
    it("orders border alphas strictly with a clear strong-hover delta", () => {
      // In dark the control border is the strongest line: it alone has to reach 3:1.
      const order = (mode === "light" ? ["border-subtle", "border", "input", "border-strong"] : ["border-subtle", "border", "border-strong", "input"]).map((token) => alpha(theme, mode, token));
      for (let i = 1; i < order.length; i++) {
        expect(order[i]!, `${label} ${mode}: ${i} must be stronger than ${i - 1}`).toBeGreaterThan(order[i - 1]!);
      }
      expect(order[3]! - order[2]!, `${label} ${mode}: strongest vs next`).toBeGreaterThanOrEqual(0.08);
    });

    it("lifts the hover surface off the page and steps active visibly beyond hover", () => {
      const { raw, solid } = resolver(theme, mode);
      expect(raw("background-hover")).not.toBe(raw("background"));
      const resting = solid("background");
      const hover = solid("background-hover", "background");
      expect(maxChannelDelta(hover, resting), `${label} ${mode}: hover vs resting background`).toBeGreaterThan(0.01);
      expect(
        alpha(theme, mode, "background-active") - alpha(theme, mode, "background-hover"),
        `${label} ${mode}: active vs hover`,
      ).toBeGreaterThanOrEqual(0.04);
    });

    it("defines distinct hover tokens for primary fills, accent text, secondary fills and soft destructive buttons", () => {
      const { raw } = resolver(theme, mode);
      for (const [resting, hovered] of [
        ["primary", "primary-hover"],
        ["primary-text", "primary-text-hover"],
        ["secondary", "secondary-hover"],
        ["destructive-subtle", "destructive-subtle-hover"],
      ] as const) {
        expect(raw(hovered), `${label} ${mode}: ${hovered} must differ from ${resting}`).not.toBe(raw(resting));
      }
    });

    it("keeps accent text hover readable on page and raised surfaces", () => {
      const { solid } = resolver(theme, mode);
      for (const surface of SURFACES) {
        const ratio = contrastRatio(solid("primary-text-hover", surface), solid(surface));
        expect(ratio, `${label} ${mode}: primary-text-hover on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    });

    it("passes the WCAG AA contrast matrix", () => {
      expect(wcagAaFailures(theme, mode), `${label} ${mode}`).toEqual([]);
    });
  });
});
