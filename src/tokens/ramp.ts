import { hexToOklch } from "./color";
import type { MainColor, ThemeInput } from "./types";

/**
 * OKLCH ramps. Lightness per step is fixed so contrast relationships hold for
 * any hue; hue and chroma come from the theme. Chroma tapers towards both ends
 * so near-white and near-black steps stay quiet. The build clamps every colour
 * into sRGB (see scripts/build-tokens.ts); browsers gamut-map runtime themes.
 */

export const NEUTRAL_STEPS = {
  0: 1,
  25: 0.99,
  50: 0.978,
  75: 0.964,
  100: 0.95,
  150: 0.93,
  200: 0.905,
  300: 0.85,
  400: 0.72,
  450: 0.66,
  500: 0.6,
  600: 0.5,
  700: 0.4,
  800: 0.31,
  850: 0.27,
  900: 0.225,
  925: 0.195,
  950: 0.165,
  975: 0.145,
  1000: 0.13,
} as const;

export type NeutralStep = keyof typeof NEUTRAL_STEPS;

export const ACCENT_STEPS = {
  50: 0.97,
  100: 0.935,
  200: 0.875,
  300: 0.79,
  400: 0.68,
  500: 0, // replaced by the theme's own lightness
  600: 0.48,
  700: 0.41,
  800: 0.34,
  900: 0.28,
  950: 0.22,
} as const;

export type AccentStep = keyof typeof ACCENT_STEPS;

export const SCALE_STEPS = { 25: 0.985, ...ACCENT_STEPS } as const;
export type ScaleStep = keyof typeof SCALE_STEPS;
export type ScaleName = "brand" | "error" | "warning" | "success" | "info";

export const STATUS_CHROMA_TAPER = {
  25: 0.3,
  50: 0.45,
  100: 0.65,
  200: 0.85,
  300: 1,
  400: 1,
  500: 1,
  600: 1,
  700: 1,
  800: 0.9,
  900: 0.75,
  950: 0.6,
} as const;

const fmt = (n: number, digits = 4) => Number(n.toFixed(digits)).toString();

export function oklch(l: number, c: number, h: number, alpha?: number): string {
  const base = `${fmt(l)} ${fmt(c)} ${fmt(h)}`;
  return alpha === undefined ? `oklch(${base})` : `oklch(${base} / ${fmt(alpha * 100, 2)}%)`;
}

/** Chroma envelope: 1 at mid lightness, tapering to ~0.25 at the extremes. */
function envelope(l: number): number {
  return 0.25 + 0.75 * Math.sin(Math.PI * Math.min(Math.max(l, 0), 1));
}

export function neutral(theme: ThemeInput, step: NeutralStep, alpha?: number): string {
  const l = NEUTRAL_STEPS[step];
  const gray = theme.colors.gray;
  const tint = typeof gray === "string"
    ? (() => { const { c, h } = hexToOklch(gray); return { chroma: c, hue: h }; })()
    : gray;
  const c = step === 0 ? 0 : tint.chroma * envelope(l);
  return oklch(l, c, tint.hue, alpha);
}

function resolved(color: MainColor): { l: number; c: number; h: number } {
  return typeof color === "string" ? hexToOklch(color) : color;
}

export function scale(theme: ThemeInput, name: ScaleName, step: ScaleStep, alpha?: number): string {
  const { l: inputLightness, c: inputChroma, h } = resolved(theme.colors[name]);
  const l = step === 500 ? inputLightness : SCALE_STEPS[step];
  const c = name === "brand"
    ? inputChroma * (envelope(l) / envelope(inputLightness))
    : inputChroma * STATUS_CHROMA_TAPER[step];
  return oklch(l, c, h, alpha);
}

export function accent(theme: ThemeInput, step: AccentStep, alpha?: number): string {
  return scale(theme, "brand", step, alpha);
}

/** Primitive declarations in CSS order: gray, then the five main colors. */
export function scaleEntries(theme: ThemeInput): Array<{ name: string; value: string }> {
  const gray = (Object.keys(NEUTRAL_STEPS).map(Number) as NeutralStep[])
    .map((step) => ({ name: `gray-${step}`, value: neutral(theme, step) }));
  const steps = Object.keys(SCALE_STEPS).map(Number) as ScaleStep[];
  const colors: ScaleName[] = ["brand", "error", "warning", "success", "info"];
  return [...gray, ...colors.flatMap((name) =>
    steps.map((step) => ({ name: `${name}-${step}`, value: scale(theme, name, step) })))];
}

/** A hue-only ramp for feedback colours (danger, success, warning, info). */
export function hued(l: number, c: number, h: number, alpha?: number): string {
  return oklch(l, c, h, alpha);
}
