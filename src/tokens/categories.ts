import { hexToOklch } from "./color";
import { hued } from "./ramp";
import type { MainColor, Mode } from "./types";

/** One category: its hue, and the lightness and chroma of its dot in each mode. */
interface CategoryDefault { hue: number; light: readonly [l: number, c: number]; dark: readonly [l: number, c: number] }

/**
 * The Kit's own categories, in a fixed order: apps store "category-3", so a tone never changes its hue.
 * None is a status hue (27 red, 70 amber, 150 green, 245 info). The dots differ in lightness as well as
 * hue, so they stay apart for people who do not see red, green or blue well; `categories.test.ts` measures it.
 */
export const CATEGORY_DEFAULTS: readonly CategoryDefault[] = [
  { hue: 300, light: [0.45, 0.15], dark: [0.62, 0.185] },
  { hue: 190, light: [0.46, 0.08], dark: [0.6, 0.104] },
  { hue: 350, light: [0.64, 0.2], dark: [0.77, 0.158] },
  { hue: 45, light: [0.48, 0.14], dark: [0.62, 0.165] },
  { hue: 220, light: [0.6, 0.11], dark: [0.78, 0.13] },
  { hue: 120, light: [0.62, 0.145], dark: [0.81, 0.15] },
  { hue: 275, light: [0.6, 0.18], dark: [0.88, 0.059] },
  { hue: 95, light: [0.52, 0.108], dark: [0.7, 0.14] },
];

export const CATEGORY_COUNT = CATEGORY_DEFAULTS.length;

/** The three colors of one category in one mode. */
export interface CategoryColors {
  /** Text and icons: 4.5:1 on the page, a card and its own tint. */
  text: string;
  /** Dot: 3:1 on the page, a card and a selected or hovered row. */
  dot: string;
  /** Color to mix into the page for the tint, and how much of it in percent. */
  tint: readonly [color: string, percent: number];
}

/** Lightness limits that keep any hue readable: text and dots go no lighter than this in light mode and no darker in dark mode. */
const LIMIT = { light: { text: 0.5, dot: 0.6, chroma: 0.15 }, dark: { text: 0.78, dot: 0.64, chroma: 0.13 } } as const;

/** The colors of category `index` (0 to 7): from the app's own main color, or the Kit's. */
export function categoryColors(index: number, mode: Mode, color?: MainColor): CategoryColors {
  const { hue, [mode]: dot } = CATEGORY_DEFAULTS[index]!;
  const limit = LIMIT[mode];
  const own = typeof color === "string" ? hexToOklch(color) : color;
  const h = own ? own.h : hue;
  const c = Math.min(own ? own.c : limit.chroma, limit.chroma);
  const within = (l: number, edge: number) => (mode === "light" ? Math.min(l, edge) : Math.max(l, edge));
  return {
    text: hued(own ? within(own.l, limit.text) : limit.text, c, h),
    dot: own ? hued(within(own.l, limit.dot), own.c, h) : hued(dot[0], dot[1], h),
    tint: mode === "light" ? [hued(0.6, own ? c : 0.15, h), 10] : [hued(0.65, own ? c : 0.15, h), 18],
  };
}
