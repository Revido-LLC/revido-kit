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

/** Light-mode gray steps for the page, light enough to keep status text readable on a tint of it. 0 is white. */
export type PageStep = 0 | 25 | 50;
/** Light-mode gray steps for the shell behind the page. */
export type SurfaceStep = PageStep | 75 | 100;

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
  /**
   * Corner radii in px. `button` also rounds segmented tabs, toolbars and icon
   * buttons; `badge` also rounds chips. Both default to 9999, a full pill.
   */
  radius: { control: number; card: number; dialog: number; button?: number; badge?: number };
  /**
   * Shadow strength: 1 is the Revido look, 0 is flat, 0.5 is half as dark.
   * `card` lifts cards, `hover` lifts a hovered field, checkbox, switch
   * or clickable card. Menus and dialogs keep
   * their shadow, because they float over other content.
   */
  shadow?: { card?: number; hover?: number };
  /**
   * Line strength, on the same scale as `shadow`: 1 is the Revido look, 0.5 is
   * half as strong, 2 twice as strong. `input` is the border of form fields;
   * in dark mode it never drops below 1, where it carries the 3:1 contrast.
   */
  border?: { subtle?: number; default?: number; strong?: number; input?: number };
  /**
   * Light-mode gray step behind the content (`page`, also dialogs) and behind
   * the app shell (`canvas`, also the sidebar). 0 is white.
   */
  surface?: { page?: PageStep; canvas?: SurfaceStep };
  /** Control height and list-row height. */
  density: "compact" | "balanced" | "comfortable";
  /**
   * `sans` / `mono`: font-family stacks. `features`: font-feature-settings for
   * the sans font (`"normal"` for fonts without Inter's cv11/ss01).
   */
  font: { sans: string; mono: string; features: string };
}

/** A theme with every look value filled in: what `createTheme()` returns. */
export interface Theme extends ThemeInput {
  radius: Required<ThemeInput["radius"]>;
  shadow: Required<NonNullable<ThemeInput["shadow"]>>;
  border: Required<NonNullable<ThemeInput["border"]>>;
  surface: Required<NonNullable<ThemeInput["surface"]>>;
}
