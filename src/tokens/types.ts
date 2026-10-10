/**
 * Token model types.
 *
 * The source of truth is a small {@link ThemeInput}. Ramps, semantic roles and
 * back-compat aliases are derived from it, so a client theme is just another
 * input object. Values are plain CSS strings (OKLCH colours, lengths, shadows)
 * so the package needs no colour library at runtime.
 */

export type Mode = "light" | "dark";

/** DTCG 2025.10 token types used by Revido Kit. */
export type TokenType =
  | "color"
  | "dimension"
  | "shadow"
  | "fontFamily"
  | "fontWeight"
  | "duration"
  | "cubicBezier"
  | "number"
  /** Extension (not in DTCG): a `font-feature-settings` value. */
  | "fontFeatures";

/** One CSS custom property, possibly different per colour mode. */
export interface TokenDef {
  /** CSS custom property name without the leading `--`. */
  name: string;
  /** DTCG path, e.g. `color.foreground.secondary`. */
  path: string;
  type: TokenType;
  /** Value for light mode (also used for dark when `dark` is omitted). */
  light: string;
  dark?: string;
  /** What the token is for. Required: agents and the /design hub read it. */
  description: string;
  /** Set on back-compat aliases: the token to use instead. */
  deprecated?: string;
}

export interface ThemeInput {
  /** Theme id, used for the `[data-kit-theme]` selector of non-default themes. */
  name: string;
  /** The brand/accent colour at its 500 step. */
  accent: { lightness: number; chroma: number; hue: number };
  /** Neutral (gray) ramp tint: hue and peak chroma. 0 chroma = pure gray. */
  neutral: { hue: number; chroma: number };
  /** Corner radii in px. Buttons, chips and segmented tabs are always pills. */
  radius: { control: number; card: number; dialog: number };
  /** Control height and list-row height. */
  density: "compact" | "balanced" | "comfortable";
  /**
   * `sans` / `mono`: font-family stacks. `features`: font-feature-settings for
   * the sans font (`"normal"` for fonts without Inter's cv11/ss01).
   */
  font: { sans: string; mono: string; features: string };
}
