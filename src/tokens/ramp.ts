import type { ThemeInput } from "./types";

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

const fmt = (n: number, digits = 4) => Number(n.toFixed(digits)).toString();

export function oklch(l: number, c: number, h: number, alpha?: number): string {
  const base = `${fmt(l)} ${fmt(c)} ${fmt(h, 2)}`;
  return alpha === undefined ? `oklch(${base})` : `oklch(${base} / ${fmt(alpha * 100, 2)}%)`;
}

/** Chroma envelope: 1 at mid lightness, tapering to ~0.25 at the extremes. */
function envelope(l: number): number {
  return 0.25 + 0.75 * Math.sin(Math.PI * Math.min(Math.max(l, 0), 1));
}

export function neutral(theme: ThemeInput, step: NeutralStep, alpha?: number): string {
  const l = NEUTRAL_STEPS[step];
  const c = step === 0 ? 0 : theme.neutral.chroma * envelope(l);
  return oklch(l, c, theme.neutral.hue, alpha);
}

export function accent(theme: ThemeInput, step: AccentStep, alpha?: number): string {
  const { lightness, chroma, hue } = theme.accent;
  const l = step === 500 ? lightness : ACCENT_STEPS[step];
  const c = chroma * (envelope(l) / envelope(lightness));
  return oklch(l, c, hue, alpha);
}

/** A hue-only ramp for feedback colours (danger, success, warning, info). */
export function hued(l: number, c: number, h: number, alpha?: number): string {
  return oklch(l, c, h, alpha);
}
