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
  | "fontFeatures"
  /** Extension (not in DTCG): a CSS keyword, such as a `text-transform` value. */
  | "keyword";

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
  /** The variable CSS points at in each mode: a scale step for an opaque color, or the token this one follows. */
  ref?: { light?: string; dark?: string };
  /** What CSS says in each mode for a color mixed from other tokens, so it follows them. `light` and `dark` keep the resolved color. */
  css?: { light?: string; dark?: string };
  /** What the token is for. Required: agents and the /design hub read it. */
  description: string;
  /** Set on back-compat aliases: the token to use instead. */
  deprecated?: string;
}

/** A main color: hex ("#4460E6") or exact OKLCH. Its full scale is generated; the color sits at step 500. */
export type MainColor = string | { l: number; c: number; h: number };

/** One value for both modes, or one per mode. A mode that is left out keeps the Revido default. */
export type PerMode<T> = T | { light?: T; dark?: T };

/** How strong a line or shadow is: 1 is the Revido look, 0 is none, 0.5 half as strong, 2 twice as strong. */
export type Strength = PerMode<number>;

/**
 * A background by its role, so it fits both modes and keeps text readable:
 * the `page`, the app shell (`canvas`), `raised` like a card, `sunken` below
 * the page, or `brand`, a light tint of the brand color.
 */
export type SurfaceName = "page" | "canvas" | "raised" | "sunken" | "brand";
/** Sent bubbles can also be `brand-solid`: the full brand color, with white or dark text, whichever reads better. */
export type OutgoingName = SurfaceName | "brand-solid";

/** Light-mode gray steps for the page, light enough to keep status text readable on a tint of it. 0 is white. */
export type PageStep = 0 | 25 | 50;
/** Light-mode gray steps for the shell behind the page. */
export type SurfaceStep = PageStep | 75 | 100;
/** Dark-mode gray steps for the page: 925 is one step lighter than the Revido look, so a raised page stands out more. */
export type DarkPageStep = 925 | 950;
/** Dark-mode gray steps for the shell behind the page. 1000 is the darkest. */
export type DarkSurfaceStep = DarkPageStep | 975 | 1000;

/** How the current item of the sidebar stands out. */
export type CurrentItemLook = "neutral" | "brand" | "raised";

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
    /**
     * Your own category colors, up to 8, in order: the first is `category-1`.
     * The dot, text and tint are made readable from each, in both modes. A
     * category that is left out keeps the Kit's color.
     */
    categories?: readonly MainColor[];
  };
  /**
   * Corner radii in px. `button` also rounds segmented tabs, toolbars and icon
   * buttons and defaults to 8, like the fields beside it; `badge` also rounds
   * chips and defaults to 9999, a full pill. Use 9999 for pill buttons.
   * `composer` is the sheet of a raised composer.
   */
  radius: { control: number; card: number; dialog: number; button?: number; badge?: number; composer?: number };
  /**
   * Shadow strength. `card` lifts cards in light mode; dark cards have no
   * shadow. `hover` lifts a hovered field, checkbox, switch or clickable card.
   * `control` gives a resting outlined button, field and icon tile a firmer lower
   * edge and a small shadow. `button` gives primary buttons a light top edge and a
   * small brand shadow. For both, 0 is flat and 1 (the Revido look) is full depth.
   * Menus and dialogs keep their shadow, because they float over other content.
   */
  shadow?: { card?: number; hover?: Strength; control?: Strength; button?: Strength };
  /**
   * Line strength. `input` is the border of form fields; in dark mode it never
   * drops below 1, where it carries the 3:1 contrast.
   */
  border?: { subtle?: Strength; default?: Strength; strong?: Strength; input?: Strength };
  /**
   * Gray step behind the content (`page`) and behind
   * the app shell (`canvas`, also the sidebar). Each mode has its own steps: one
   * number is the light one, where 0 is white; `{ light, dark }` sets both.
   */
  surface?: { page?: PageStep | { light?: PageStep; dark?: DarkPageStep }; canvas?: SurfaceStep | { light?: SurfaceStep; dark?: DarkSurfaceStep } };
  /**
   * The app layout of `AppFrame`, in px. With an `inset` the content is a raised
   * sheet with that much room around it and corners of `radius`; 0, the default,
   * is edge to edge with square corners.
   */
  frame?: { inset?: number; radius?: number };
  /**
   * Conversations: the `surface` behind the messages, the `incoming` and
   * `outgoing` bubbles, the bubble `border` strength and the bubble `radius` in
   * px. Left out, `incoming` stands out from the surface: a soft gray on the
   * page, white on a tinted surface.
   */
  chat?: { surface?: PerMode<SurfaceName>; incoming?: PerMode<SurfaceName>; outgoing?: PerMode<OutgoingName>; border?: Strength; radius?: number };
  /**
   * App navigation: its `surface`, the look of the `current` item (a `neutral`
   * or `brand` tint, or a `raised` surface), and the width in px of a brand
   * `marker` on the outer edge beside it, 0 for none and 8 at most.
   */
  sidebar?: { surface?: PerMode<SurfaceName>; current?: PerMode<CurrentItemLook>; marker?: number };
  /** Initials without a photo: `neutral` gray, or `auto` for a color picked from the name. */
  avatar?: { color?: PerMode<"neutral" | "auto"> };
  /** Control height and list-row height. */
  density: "compact" | "balanced" | "comfortable";
  /**
   * `sans` / `mono`: font-family stacks. `features`: font-feature-settings for
   * the sans font (`"normal"`, not an empty text, for fonts without Inter's cv11/ss01). `labels`:
   * how the small group labels of menus, lists and the sidebar are written.
   */
  font: { sans: string; mono: string; features: string; labels?: "uppercase" | "sentence" };
}

/** A theme with every look value filled in: what `createTheme()` returns. */
export interface Theme extends ThemeInput {
  radius: Required<ThemeInput["radius"]>;
  shadow: Required<NonNullable<ThemeInput["shadow"]>>;
  border: Required<NonNullable<ThemeInput["border"]>>;
  surface: { page: { light: PageStep; dark: DarkPageStep }; canvas: { light: SurfaceStep; dark: DarkSurfaceStep } };
  chat: Required<NonNullable<ThemeInput["chat"]>>;
  frame: Required<NonNullable<ThemeInput["frame"]>>;
  sidebar: Required<NonNullable<ThemeInput["sidebar"]>>;
  avatar: Required<NonNullable<ThemeInput["avatar"]>>;
  font: Required<ThemeInput["font"]>;
}
