import { differenceEuclidean, filterDeficiencyDeuter, filterDeficiencyProt, filterDeficiencyTrit } from "culori";
import { describe, expect, it } from "vitest";
import { CATEGORY_COUNT } from "./categories";
import { contrastRatio, contrastReport, resolver } from "./contrast";
import { createTheme, revidoTheme } from "./theme";
import type { MainColor } from "./types";

const MODES = ["light", "dark"] as const;
const numbers = Array.from({ length: CATEGORY_COUNT }, (_, index) => index + 1);
const failures = (categories: MainColor[]) =>
  contrastReport(createTheme({ name: "acme", colors: { categories } })).filter(({ foreground, pass }) => foreground.startsWith("category") && !pass);

describe("category colors", () => {
  it("keeps the hue of the first four and stays clear of the status hues", () => {
    const { raw } = resolver(revidoTheme, "light");
    const hues = numbers.map((n) => Number(/ ([\d.]+)\)$/.exec(raw(`category-${n}`))![1]));
    expect(hues.slice(0, 4)).toEqual([300, 190, 350, 45]);
    for (const hue of hues) for (const status of [27, 70, 150, 245]) expect(Math.abs(hue - status), `${hue}`).toBeGreaterThanOrEqual(18);
  });

  it.each(MODES)("keeps every pair of dots apart in %s, also with a color vision deficiency", (mode) => {
    const { solid } = resolver(revidoTheme, mode);
    const distance = differenceEuclidean("oklab");
    for (const [name, see, minimum] of [
      ["full color", (color: never) => color, 0.1],
      ["protanopia", filterDeficiencyProt(1), 0.05],
      ["deuteranopia", filterDeficiencyDeuter(1), 0.05],
      ["tritanopia", filterDeficiencyTrit(1), 0.04],
    ] as const) {
      const dots = numbers.map((n) => see(solid(`category-${n}-dot`) as never));
      dots.forEach((dot, i) => dots.slice(0, i).forEach((other, j) => {
        expect(distance(dot, other), `${name}: ${j + 1} and ${i + 1}`).toBeGreaterThanOrEqual(minimum);
      }));
    }
  });

  it("uses an app's own colors by position and keeps the Kit's for the rest", () => {
    const own = resolver(createTheme({ name: "acme", colors: { categories: ["#7C3AED", { l: 0.55, c: 0.1, h: 200 }] } }), "light");
    const kit = resolver(revidoTheme, "light");
    expect(own.raw("category-1")).not.toBe(kit.raw("category-1"));
    expect(own.raw("category-2-dot")).toMatch(/^oklch\(0\.55 [\d.]+ 200\)$/);
    for (const name of ["category-3", "category-8-dot", "badge-category-5"]) expect(own.raw(name)).toBe(kit.raw(name));
  });

  it("makes the dot, text and tint readable from any color, in both modes", () => {
    const colors: MainColor[] = ["#000", "#FFF", "#808080", "#FFFF00", "#00FF00", "#00FFFF", "#0000FF", "#FF00FF", "#FF0000"];
    for (const l of [0.05, 0.3, 0.5, 0.7, 0.95]) for (const c of [0.02, 0.12, 0.37]) for (let h = 0; h < 360; h += 15) colors.push({ l, c, h });
    for (let i = 0; i < colors.length; i += CATEGORY_COUNT) {
      const batch = colors.slice(i, i + CATEGORY_COUNT);
      expect(failures(batch), JSON.stringify(batch)).toEqual([]);
    }
  }, 60_000);

  it("keeps the neutral text of a chip readable on its fill, and the ringless one on a row", () => {
    for (const mode of MODES) {
      const { solid } = resolver(revidoTheme, mode);
      for (const [surface, over] of [["background-raised"], ["background"], ["background-selected", "background-raised"], ["background-hover", "background"]] as const) {
        expect(contrastRatio(solid("foreground"), solid(surface, over)), `${mode} ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("refuses bad colors with the place and the value", () => {
    const make = (categories: unknown) => () => createTheme({ name: "acme", colors: { categories: categories as MainColor[] } });
    expect(make("#7C3AED")).toThrow('Kit theme "acme": colors.categories must be a list of up to 8 colors, not "#7C3AED".');
    expect(make(Array(9).fill("#7C3AED"))).toThrow("colors.categories must be a list of up to 8 colors");
    expect(make(["#7C3AED", "purple"])).toThrow('colors.categories[1] must be a hex color such as "#7C3AED" or { l, c, h } with l from 0 to 1, not "purple".');
    for (const bad of [null, undefined, "#12", { l: 50, c: 0.1, h: 20 }, { l: 0.5, c: 0.1 }, { l: 0.5, c: -1, h: 20 }, { l: 0.5, c: 0.1, h: NaN }]) {
      expect(make([bad]), JSON.stringify(bad)).toThrow("colors.categories[0] must be");
    }
    expect(make(undefined)).not.toThrow();
    expect(make([])).not.toThrow();
  });
});
