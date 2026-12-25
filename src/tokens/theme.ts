import type { Theme, ThemeInput } from "./types";

/** System font stack after the primary family (used when the web font is loading or missing). */
const SANS_FALLBACK = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace';

/**
 * The Revido theme — brand cobalt #4460E6 on warm grays, Inter, pill buttons
 * and badges, 6px controls / 8px cards / 10px dialogs, balanced density.
 * Inter comes from the Kit itself: `revidoFont` (@revido/kit/next/font) sets
 * `--font-inter` in Next apps; other apps import `@revido/kit/css/fonts.css`,
 * which registers "Inter Variable". The `var()` fallback keeps the stack
 * valid when `--font-inter` is not defined.
 */
export const revidoTheme: Theme = {
  name: "revido",
  colors: {
    brand: { l: 0.548, c: 0.205, h: 269.41 },
    gray: { hue: 75, chroma: 0.008 },
    error: { l: 0.52, c: 0.19, h: 27 },
    success: { l: 0.5, c: 0.13, h: 150 },
    warning: { l: 0.5, c: 0.12, h: 70 },
    info: { l: 0.52, c: 0.14, h: 245 },
  },
  radius: { control: 6, card: 8, dialog: 10, button: 9999, badge: 9999 },
  shadow: { card: 1, hover: 1 },
  border: { subtle: 1, default: 1, strong: 1, input: 1 },
  surface: { page: 25, canvas: 75 },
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
 * Corners, shadows, lines and page shade are separate values: change one, or
 * several together for a softer or sharper look.
 *
 * @example createTheme({ name: "acme", colors: { brand: "#16A34A" } })
 * @example createTheme({ name: "acme", font: { sans: '"Geist", system-ui, sans-serif', features: "normal" } })
 * @example createTheme({ name: "acme", radius: { button: 8, badge: 6 }, shadow: { card: 0, hover: 0 }, border: { strong: 0.6 }, surface: { page: 0 } })
 */
export function createTheme(overrides: ThemeOverrides): Theme {
  return {
    name: overrides.name,
    colors: { ...revidoTheme.colors, ...overrides.colors },
    radius: { ...revidoTheme.radius, ...overrides.radius },
    shadow: { ...revidoTheme.shadow, ...overrides.shadow },
    border: { ...revidoTheme.border, ...overrides.border },
    surface: { ...revidoTheme.surface, ...overrides.surface },
    density: overrides.density ?? revidoTheme.density,
    font: { ...revidoTheme.font, ...overrides.font },
  };
}
