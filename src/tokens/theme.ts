import type { ThemeInput } from "./types";

/** System font stack after the primary family (used when the web font is loading or missing). */
const SANS_FALLBACK = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace';

/**
 * The Revido theme — brand cobalt #4460E6 on warm grays, Inter, pill buttons,
 * 6px controls / 8px cards / 10px dialogs, balanced density.
 * Inter comes from the Kit itself: `revidoFont` (@revido-llc/kit/next/font) sets
 * `--font-inter` in Next apps; other apps import `@revido-llc/kit/css/fonts.css`,
 * which registers "Inter Variable". The `var()` fallback keeps the stack
 * valid when `--font-inter` is not defined.
 */
export const revidoTheme: ThemeInput = {
  name: "revido",
  colors: {
    brand: { l: 0.548, c: 0.205, h: 269.41 },
    gray: { hue: 75, chroma: 0.008 },
    error: { l: 0.52, c: 0.19, h: 27 },
    success: { l: 0.5, c: 0.13, h: 150 },
    warning: { l: 0.5, c: 0.12, h: 70 },
    info: { l: 0.52, c: 0.14, h: 245 },
  },
  radius: { control: 6, card: 8, dialog: 10 },
  density: "balanced",
  font: {
    sans: `var(--font-inter, "Inter Variable"), "Inter Variable", "Inter", ${SANS_FALLBACK}`,
    mono: MONO,
    // Single-storey a (cv11) and open digits (ss01) — part of the Revido look.
    features: '"cv11", "ss01"',
  },
};

type ThemeOverrides = Omit<Partial<ThemeInput>, "colors" | "radius" | "font" | "name"> & {
  name: string;
  colors?: Partial<ThemeInput["colors"]>;
  radius?: Partial<ThemeInput["radius"]>;
  font?: Partial<ThemeInput["font"]>;
};

/**
 * Derive a client theme from the Revido defaults. Only override what the
 * brand needs — usually `colors.brand`, sometimes `colors.gray` and `font`.
 *
 * @example createTheme({ name: "acme", colors: { brand: "#16A34A" } })
 * @example createTheme({ name: "acme", font: { sans: '"Geist", system-ui, sans-serif', features: "normal" } })
 */
export function createTheme(overrides: ThemeOverrides): ThemeInput {
  return {
    name: overrides.name,
    colors: { ...revidoTheme.colors, ...overrides.colors },
    radius: { ...revidoTheme.radius, ...overrides.radius },
    density: overrides.density ?? revidoTheme.density,
    font: { ...revidoTheme.font, ...overrides.font },
  };
}
