import type { ThemeInput } from "./types";

/** System font stack after the primary family (used when the web font is loading or missing). */
const SANS_FALLBACK = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace';

/**
 * The Revido theme — brand cobalt #4460E6 on warm grays, Inter, pill buttons,
 * 6px controls / 8px cards / 10px dialogs, balanced density.
 * `--font-inter` is set by the app's font loader (next/font in apps/web).
 */
export const revidoTheme: ThemeInput = {
  name: "revido",
  accent: { lightness: 0.548, chroma: 0.205, hue: 269.41 },
  neutral: { hue: 75, chroma: 0.008 },
  radius: { control: 6, card: 8, dialog: 10 },
  density: "balanced",
  font: { sans: `var(--font-inter), "Inter Variable", "Inter", ${SANS_FALLBACK}`, mono: MONO },
};

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

/**
 * Derive a client theme from the Revido defaults. Only override what the
 * brand needs — usually `accent`, sometimes `neutral` and `font`.
 *
 * @example createTheme({ name: "acme", accent: { lightness: 0.6, chroma: 0.17, hue: 150 } })
 */
export function createTheme(overrides: DeepPartial<ThemeInput> & { name: string }): ThemeInput {
  return {
    name: overrides.name,
    accent: { ...revidoTheme.accent, ...overrides.accent },
    neutral: { ...revidoTheme.neutral, ...overrides.neutral },
    radius: { ...revidoTheme.radius, ...overrides.radius },
    density: overrides.density ?? revidoTheme.density,
    font: { ...revidoTheme.font, ...overrides.font },
  };
}
