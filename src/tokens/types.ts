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
  /** Primitive scale names used by CSS for each opaque mode. */
  ref?: { light?: string; dark?: string };
  /** What the token is for. Required: agents and the /design hub read it. */
  description: string;
  /** Set on back-compat aliases: the token to use instead. */
  deprecated?: string;
}

/** A main color: hex ("#4460E6") or exact OKLCH. Its full scale is generated; the color sits at step 500. */
export type MainColor = string | { l: number; c: number; h: number };

export interface ThemeInput {
  /** Theme id, used for the `[data-kit-theme]` selector of non-default themes. */
  name: string;
  colors: {
    brand: MainColor;
    /** Gray tint: hex (hue + chroma are taken from it) or { hue, chroma }. */
    gray: string | { hue: number; chroma: number };
    error: MainColor;
    warning: MainColor;
    success: MainColor;
    info: MainColor;
  };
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
