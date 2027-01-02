import { CATEGORY_COUNT, categoryColors } from "./categories";
import { AVATAR_COLORS, avatarShades } from "./avatar-colors";
import { COMPOSER_SHADOW } from "./composer-shadow";
import { clampToSrgb, compositeOver, contrastRatio, hexToOklch, oklchToSrgb, parseOklch } from "./color";
import { accent, hued, neutral, oklch, scale, scaleEntries, SCALE_STEPS, type ScaleName, type ScaleStep } from "./ramp";
import { createTheme, inMode, revidoTheme } from "./theme";
import type { CurrentItemLook, Mode, PerMode, Strength, SurfaceName, ThemeInput, TokenDef } from "./types";

/**
 * Every token Revido Kit emits, derived from a theme.
 *
 * Naming is shadcn-compatible on purpose (`background`, `foreground`,
 * `primary`, `muted-foreground`, `border` …): coding agents and shadcn
 * snippets already speak it. Kit-specific roles extend the same families
 * (`background-canvas`, `foreground-tertiary`, `border-subtle` …).
 *
 * Dark-mode rule kept from v1: a card must sit ≥ 0.06 lightness above the
 * page AND carry a visible border, or adjacent cards on a board merge.
 */

/** `tint` is the light soft fill: each status at the lightness where its hue is clear. One shared dark one turns amber beige. */
const FEEDBACK = {
  destructive: { scale: "error", hue: 27, darkLightness: 0.76, tint: { lightness: 0.68, percent: 12 } },
  success: { scale: "success", hue: 150, darkLightness: 0.76, tint: { lightness: 0.74, percent: 14 } },
  warning: { scale: "warning", hue: 80, darkLightness: 0.82, tint: { lightness: 0.82, percent: 16 } },
  info: { scale: "info", hue: 245, darkLightness: 0.76, tint: { lightness: 0.7, percent: 12 } },
} as const;

interface OklchChannels { l: number; c: number; h: number }

const CATEGORICAL_HUES = [264, 150, 75, 300, 27, 190, 50, 350] as const;

const DENSITY = {
  compact: { control: 28, compact: 24, large: 32, row: 32 },
  balanced: { control: 32, compact: 28, large: 40, row: 36 },
  comfortable: { control: 36, compact: 32, large: 44, row: 44 },
} as const;

/** Existing inner-part dimensions, held on the Kit 4px scale. Roots never use these. */
const INTERNAL_SIZE_STEPS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 6.5, 7, 8, 8.5, 9, 10, 11, 12, 14, 16, 20, 24, 28, 30, 32, 36, 40, 44, 45, 48, 52, 55, 56, 60, 64, 69, 72, 80, 96, 120, 128, 130, 136, 144, 160, 192] as const;

const px = (n: number) => `${n / 16}rem`;
/** A corner in px; 9999 and up is a full pill. */
const corner = (n: number) => (n >= 9999 ? "9999px" : px(n));

/** No shadow. `none` is not allowed in a list, so it would also remove a ring drawn beside it. */
const FLAT_SHADOW = "0 0 #0000";

type ShadowLayer = [y: number, blur: number, spread: number, lightness: number, alpha: number];

/**
 * How deep the raised parts of the app shell look, in one place so they are tuned together: the sheet of `AppFrame`,
 * the raised current item of the sidebar and primary buttons with `shadow.button`. Opacities are percentages.
 */
const DEPTH = {
  /** The ring takes over from the shadow in dark mode, so it is stronger there. */
  sheet: { ring: { light: 6, dark: 7 }, shadow: [[1, 2, 0, 0.25, 4], [12, 32, -12, 0.25, 12]] as ShadowLayer[] },
  current: { ring: { light: 6, dark: 7 }, shadow: [[1, 2, 0, 0.25, 6], [2, 6, -2, 0.25, 6]] as ShadowLayer[] },
  button: { edge: { light: 14, dark: 12 }, line: 10, tint: 35, darkShadow: 45 },
  /** A resting outlined control: a firmer lower edge in light mode, a lit upper edge in dark mode. */
  control: { edge: { light: 5, dark: 6 }, shadow: { light: 6, dark: 30 } },
} as const;

/** Legacy and shadcn-compatible names still spell out their semantic surface role. */
const ROLE_TIERS: Record<string, string> = {
  background: "page surface tier",
  card: "raised surface tier; alias of background-raised",
  popover: "popover surface tier, above raised cards",
  secondary: "neutral control fill tier, visible on popovers and dialogs",
  muted: "quiet inset fill tier, visible on raised cards",
  accent: "translucent hover state layer on any surface tier",
  foreground: "primary text tier on page, raised and overlay surfaces",
  border: "default separator tier across surfaces",
  input: "control border tier",
  ring: "focus indicator tier above controls",
  primary: "brand action fill tier",
  destructive: "destructive feedback tier",
  success: "success feedback tier",
  warning: "warning feedback tier",
  info: "informational feedback tier",
  overlay: "modal backdrop tier below dialog panels",
  sidebar: "canvas surface tier",
  control: "deprecated raised control fill tier",
  "card-foreground": "primary text on the raised card tier",
  "popover-foreground": "primary text on the popover tier",
  "secondary-foreground": "primary text on the neutral control fill tier",
  "accent-foreground": "primary text on the hover state layer tier",
  "muted-foreground": "tertiary text on raised and page tiers",
  "primary-foreground": "contrasting text on the brand action fill tier",
  "primary-text": "brand text on page and raised surface tiers",
  "sidebar-foreground": "readable text on the canvas tier",
  "sidebar-accent": "active item layer on the canvas tier",
};

function color(
  name: string,
  path: string,
  light: string,
  dark: string,
  description: string,
  deprecated?: string,
): TokenDef {
  return { name, path, type: "color", light, dark, description: ROLE_TIERS[name] ? `Role: ${ROLE_TIERS[name]}. ${description}` : description, deprecated };
}

function shadow(theme: ThemeInput, layers: readonly ShadowLayer[], strength = 1): string {
  if (strength <= 0) return FLAT_SHADOW;
  // Tinted with the neutral hue.
  const gray = theme.colors.gray;
  const hue = typeof gray === "string" ? hexToOklch(gray).h : gray.hue;
  return layers
    .map(([y, blur, spread, l, a]) => `0 ${y}px ${blur}px ${spread}px ${oklch(l, 0.02, hue, Math.min((a * strength) / 100, 1))}`)
    .join(", ");
}

/** One kind of sent bubble in one mode: its fill, and the text, links and inner layers that fit it. */
interface Bubble {
  fill: string; foreground: string; secondary: string; accent: string; well: string;
  /** On a full color: how much of the text color the small text has, in percent. The rest is the fill. */
  softness?: number;
}

const rgbOf = (css: string) => oklchToSrgb(parseOklch(clampToSrgb(css)));

/** A bubble in a full color. Its text is white or near-black, whichever reads better, and a color between the two moves just enough. */
function solidBubble({ l, c, h }: { l: number; c: number; h: number }, white: string, dark: string): Bubble {
  const fillAt = (lightness: number) => clampToSrgb(oklch(lightness, c, h));
  const ratio = (text: string, fill: string) => contrastRatio(rgbOf(text), rgbOf(fill));
  const onDark = ratio(white, fillAt(l)) >= ratio(dark, fillAt(l));
  const text = onDark ? white : dark;
  let lightness = l;
  while (ratio(text, fillAt(lightness)) < 5) lightness += onDark ? -0.005 : 0.005;
  const fill = fillAt(lightness);
  // The time is as soft as it can be while it still reads: 4.5:1, with a margin for rounding.
  const [a, b] = [rgbOf(text), rgbOf(fill)];
  const soft = (share: number) => ({ mode: "rgb" as const, r: a.r * share + b.r * (1 - share), g: a.g * share + b.g * (1 - share), b: a.b * share + b.b * (1 - share) });
  let share = 0.75;
  while (share < 1 && contrastRatio(soft(share), b) < 4.6) share += 0.01;
  const softness = Math.round(share * 100);
  return {
    fill, foreground: text, accent: text, softness,
    secondary: `color-mix(in srgb, ${clampToSrgb(text)} ${softness}%, ${fill})`,
    well: onDark ? oklch(0, 0, 0, 0.16) : oklch(1, 0, 0, 0.24),
  };
}

export function defineTokens(theme: ThemeInput): TokenDef[] {
  const { radius, shadow: elevation, border, surface, frame, chat, sidebar, avatar, font } = createTheme(theme);
  const n = (step: Parameters<typeof neutral>[1], alpha?: number) => neutral(theme, step, alpha);
  const a = (step: Parameters<typeof accent>[1], alpha?: number) => accent(theme, step, alpha);
  const brand = theme.colors.brand;
  const brandColor = typeof brand === "string" ? hexToOklch(brand) : brand;
  const brandLightness = brandColor.l;
  /** Contrast of near-black or white text on the brand. */
  const onBrandRatio = (isDark: boolean) => contrastRatio(rgbOf(n(isDark ? 1000 : 0)), rgbOf(oklch(brandLightness, brandColor.c, brandColor.h)));
  const palerIsDark = brandLightness >= 0.55;
  // Lightness decides, unless that text is too faint and the other one reads better: a full red needs white.
  const onBrandIsDark = onBrandRatio(palerIsDark) < 4.5 && onBrandRatio(!palerIsDark) > onBrandRatio(palerIsDark) ? !palerIsDark : palerIsDark;
  const onBrand = onBrandIsDark ? n(1000) : n(0);
  /** Dark-mode brand fill stays ≥ 3:1 on the dark page even for deep brand hues. */
  const darkPrimaryLightness = Math.max(brandLightness, 0.52);
  const darkPrimary = oklch(darkPrimaryLightness, brandColor.c, brandColor.h);
  /** The light-mode brand, see-through. */
  const brandAlpha = (alpha: number) => oklch(brandLightness, brandColor.c, brandColor.h, alpha);
  /** Hover moves the fill away from its text colour, so the label gains contrast for any brand. */
  const primaryHover = (l: number) => oklch(onBrandIsDark ? Math.min(l + 0.06, 0.97) : Math.max(l - 0.06, 0.2), brandColor.c, brandColor.h);
  /** Light-mode focus ring: the brand, darkened when it is too pale to reach 3:1 on every surface. */
  const lightRing = oklch(Math.min(brandLightness, 0.58), brandColor.c, brandColor.h);
  /** Translucent neutral layers; the argument is a percentage. */
  const ink = (pct: number) => n(1000, pct / 100);
  const white = (pct: number) => n(0, pct / 100);
  /** A line's light and dark colour from its opacity in the Revido look and the theme's strength. */
  const line = (light: number, dark: number, strength: Strength, darkMinimum = 0): [string, string] => [
    ink(Math.min(light * inMode(strength, "light", 1), 100)),
    white(Math.min(dark * Math.max(inMode(strength, "dark", 1), darkMinimum), 100)),
  ];
  const bubbleLine = { light: inMode(chat.border, "light", 0), dark: inMode(chat.border, "dark", 0) };
  const d = DENSITY[theme.density];
  const page = n(surface.page.light);
  const darkPage = n(surface.page.dark);
  const canvas = n(surface.canvas.light);
  const darkCanvas = n(surface.canvas.dark);
  /** The named backgrounds a theme can give to a part: the token of each and its value per mode. */
  type Source = Record<Mode | "token", string>;
  const surfaces: Record<SurfaceName, Source> = {
    page: { token: "background", light: page, dark: darkPage },
    canvas: { token: "background-canvas", light: canvas, dark: darkCanvas },
    raised: { token: "background-raised", light: n(0), dark: n(900) },
    sunken: { token: "background-sunken", light: n(100), dark: n(975) },
    // Lighter than the brand tint of small parts, which still has to show on top of it.
    brand: { token: "background-brand", light: `color-mix(in srgb, ${a(500)} 7%, ${n(0)})`, dark: `color-mix(in srgb, ${a(500)} 18%, ${darkPage})` },
  };
  const brandTint: [string, string] = [a(500, 0.1), a(500, 0.2)];
  /** The current sidebar item: its fill, its text and its icon, in light and dark. */
  const currentLooks: Record<CurrentItemLook, Record<"fill" | "text" | "icon", readonly [string, string]>> = {
    neutral: { fill: [ink(11), white(14)], text: [n(950), n(100)], icon: [n(950), n(100)] },
    brand: { fill: brandTint, text: [a(600), a(300)], icon: [a(600), a(300)] },
    // See-through in dark, so the row also stands out from the lighter panel of a peeking sidebar.
    raised: { fill: [n(0), white(12)], text: [n(950), n(100)], icon: [a(600), a(300)] },
  };
  const currentItem = (part: "fill" | "text" | "icon"): [string, string] => [
    currentLooks[inMode(sidebar.current, "light", "neutral")][part][0],
    currentLooks[inMode(sidebar.current, "dark", "neutral")][part][1],
  ];
  /** A 1px ring and, in light mode, a shadow: a raised part of the shell. Dark mode has the ring alone. */
  const raised = (depth: typeof DEPTH.sheet | typeof DEPTH.current): Record<Mode, string> => ({
    light: `0 0 0 1px ${ink(depth.ring.light)}, ${shadow(theme, depth.shadow)}`,
    dark: `0 0 0 1px ${white(depth.ring.dark)}`,
  });
  const hasInset = frame.inset > 0;
  const avatarTint = (mode: Mode) => (inMode(avatar.color, mode, "neutral") === "auto" ? "100%" : "0%");
  const sidebarSurface = { light: surfaces[inMode(sidebar.surface, "light", "canvas")].light, dark: surfaces[inMode(sidebar.surface, "dark", "canvas")].dark };
  /** A bubble in a soft tint of a color: a fixed lightness, so text reads the same on every hue. */
  const tint = ({ c, h }: { c: number; h: number }): [string, string] => [oklch(0.93, Math.min(c * 0.5, 0.045), h), oklch(0.33, Math.min(c * 0.5, 0.08), h)];
  /** A raised bubble has no line or shadow in dark mode, so it sits one step above a card. */
  const [brandLight, brandDark] = tint(brandColor);
  const bubbles: Record<SurfaceName, Record<Mode, string>> = { ...surfaces, raised: { light: n(0), dark: n(850) }, brand: { light: brandLight, dark: brandDark } };
  /** What goes with a sent bubble in one mode. `tone="success"` is solid or a tint, whichever the brand bubble is. */
  const sent = (mode: Mode, main: { l: number; c: number; h: number }, tinted: (name: SurfaceName) => string): Bubble => {
    const name = inMode(chat.outgoing, mode, "brand-solid");
    if (name === "brand-solid") return solidBubble(main, n(0), n(1000));
    return mode === "light"
      ? { fill: tinted(name), foreground: n(950), secondary: n(700), accent: a(600), well: white(55) }
      : { fill: tinted(name), foreground: n(100), secondary: n(300), accent: a(300), well: n(1000, 0.28) };
  };
  const successInput = theme.colors.success;
  const successColor = typeof successInput === "string" ? hexToOklch(successInput) : successInput;
  const outgoing = (["light", "dark"] as const).map((mode) =>
    sent(mode, mode === "light" ? brandColor : { ...brandColor, l: darkPrimaryLightness }, (name) => bubbles[name][mode])) as [Bubble, Bubble];
  const succeeded = (["light", "dark"] as const).map((mode, i) => sent(mode, successColor, () => tint(successColor)[i]!)) as [Bubble, Bubble];
  const bubbleTokens = (name: string, path: string, [light, dark]: [Bubble, Bubble], what: string): TokenDef[] => {
    // On a full color, small text and links come from the bubble's own text and fill, so they still read when a stylesheet changes those.
    const onFull = (value: (softness: number) => string) => ({
      light: light.softness === undefined ? undefined : value(light.softness),
      dark: dark.softness === undefined ? undefined : value(dark.softness),
    });
    return [
      color(name, `${path}.default`, light.fill, dark.fill, `${what} bubble. Theme: chat.outgoing.`),
      color(`${name}-foreground`, `${path}.foreground`, light.foreground, dark.foreground, `Text in a ${what.toLowerCase()} bubble.`),
      { ...color(`${name}-secondary`, `${path}.secondary`, light.secondary, dark.secondary, `Time, delivery ticks and other small text in a ${what.toLowerCase()} bubble.`),
        css: onFull((softness) => `color-mix(in srgb, var(--${name}-foreground) ${softness}%, var(--${name}))`) },
      { ...color(`${name}-accent`, `${path}.accent`, light.accent, dark.accent, `Links, quoted names and read ticks in a ${what.toLowerCase()} bubble.`),
        ref: onFull(() => `${name}-foreground`) },
      color(`${name}-well`, `${path}.well`, light.well, dark.well, `Layer behind a quote, document or code in a ${what.toLowerCase()} bubble.`),
    ];
  };
  /**
   * Points at the token a conversation color is the same as, so a stylesheet that sets only that one, such as a theme
   * rendered before conversations had their own, still colors them.
   */
  const following = (token: TokenDef, source: Partial<Record<Mode, { token: string; light: string; dark: string }>>): TokenDef => {
    const refOf = (mode: Mode) => (source[mode]?.[mode] === token[mode] ? source[mode]?.token : undefined);
    const ref = { light: refOf("light"), dark: refOf("dark") };
    return ref.light || ref.dark ? { ...token, ref } : token;
  };
  const chatSurface = (name: string, path: string, value: PerMode<SurfaceName>, fallback: SurfaceName, options: typeof bubbles, description: string) => {
    const [light, dark] = [inMode(value, "light", fallback), inMode(value, "dark", fallback)];
    return following(color(name, path, options[light].light, options[dark].dark, description), { light: surfaces[light], dark: surfaces[dark] });
  };
  const primary = { token: "primary", light: a(500), dark: darkPrimary };
  const onPrimary = { token: "primary-foreground", light: onBrand, dark: onBrand };

  const tokens: TokenDef[] = [
    // ── Surfaces ───────────────────────────────────────────────────────────
    color("background", "color.background.default", page, darkPage,
      "Main content surface (the inset panel). Default page background."),
    color("background-canvas", "color.background.canvas", canvas, darkCanvas,
      "App shell behind the inset panel: sidebar and outer frame."),
    color("background-raised", "color.background.raised", n(0), n(900),
      "Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border."),
    color("background-control", "color.background.control", n(0), n(900),
      "Resting background of every input-like control"),
    color("background-dialog", "color.background.dialog", n(0), n(850),
      "Dialog, Sheet, RecordDrawer and Peek surface."),
    color("background-sunken", "color.background.sunken", n(100), n(975),
      "Recessed areas inside a surface: table headers, wells, code blocks."),
    color("background-input-subtle", "color.background.inputSubtle", n(50), n(925),
      "Quiet resting inputs inside raised panels; a small sunken step that lifts on focus."),
    color("background-hover", "color.background.hover", ink(6), white(8),
      "Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface."),
    color("background-active", "color.background.active", ink(11), white(14),
      "Pressed / current-page state layer (e.g. active sidebar item)."),
    color("background-selected", "color.background.selected", a(500, 0.12), a(500, 0.22),
      "Selected rows and items. Accent-tinted, translucent."),
    // From the scale, so a theme file rendered before this token existed colors it too.
    { ...color("background-brand", "color.background.brand", surfaces.brand.light, surfaces.brand.dark,
      "Light, opaque brand tint, for a panel or a selected row that covers other content."),
      css: { light: "color-mix(in srgb, var(--brand-500) 7%, var(--background-raised))", dark: "color-mix(in srgb, var(--brand-500) 18%, var(--background))" } },
    color("card", "color.card.default", n(0), n(900), "shadcn alias of background-raised for Card."),
    color("card-foreground", "color.card.foreground", n(950), n(100), "Text on cards."),
    color("popover", "color.popover.default", n(0), n(850),
      "Menus, popovers, comboboxes. Dark: one step above cards so a menu over a card separates."),
    color("popover-foreground", "color.popover.foreground", n(950), n(100), "Text in popovers."),
    color("secondary", "color.secondary.default", n(100), n(800),
      "Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus."),
    color("secondary-hover", "color.secondary.hover", n(150), n(700),
      "Hovered secondary (neutral) control fill."),
    color("secondary-foreground", "color.secondary.foreground", n(950), n(100), "Text on secondary fills."),
    color("muted", "color.muted.default", n(100), n(850),
      "Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them."),
    color("accent", "color.accent.default", ink(6), white(8),
      "shadcn 'accent' = neutral hover fill (NOT the brand colour — that is `primary`)."),
    color("accent-foreground", "color.accent.foreground", n(950), n(100), "Text on accent hover fills."),
    color("background-secondary", "color.background.secondary", n(100), n(975),
      "Legacy name used by a few call sites; same as background-sunken.", "background-sunken"),

    // ── Text ───────────────────────────────────────────────────────────────
    color("foreground", "color.foreground.default", n(950), n(100), "Primary text and icons."),
    color("foreground-secondary", "color.foreground.secondary", n(700), n(300),
      "Secondary text: labels, metadata that still matters. AA on every surface."),
    color("foreground-tertiary", "color.foreground.tertiary", n(600), n(400),
      "Tertiary text: timestamps, IDs, helper text. AA on every surface."),
    color("foreground-quaternary", "color.foreground.quaternary", n(500), n(600),
      "Disabled text and decorative icons only. Fails AA on purpose: never use it for text someone must read."),
    color("foreground-on-accent", "color.foreground.on-accent", onBrand, onBrand, "Text on primary / destructive fills."),
    color("muted-foreground", "color.muted.foreground", n(600), n(400),
      "shadcn alias of foreground-tertiary — the most-used secondary text colour."),

    // ── Lines ──────────────────────────────────────────────────────────────
    color("border", "color.border.default", ...line(9, 8, border.default), "Default hairline: dividers, card and input borders."),
    color("border-subtle", "color.border.subtle", ...line(6, 5.5, border.subtle), "Quiet separators inside a surface."),
    color("border-strong", "color.border.strong", ...line(26, 24, border.strong), "Emphasised separators: hovered cards, split views."),
    color("border-graphic", "color.border.graphic", n(500), n(600),
      "Lines that carry meaning on their own, with no text beside them (outline ticks, markers): 3:1 on the page and canvas surfaces (WCAG 1.4.11). Decorative hairlines use border."),
    color("input", "color.input.default", ...line(15, 42, border.input, 1), "Form control border. Dark: 3:1 or better on every surface (WCAG 1.4.11)."),
    color("input-hover", "color.input.hover", brandAlpha(0.45), a(400, 0.8), "Border of a hovered form control. Dark: 3:1 or better on every surface."),
    color("input-active", "color.input.active", brandAlpha(0.75), a(400), "Border of a pressed form control. Dark: 3:1 or better on every surface."),
    color("ring", "color.ring.default", lightRing, a(400),
      "Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast."),

    // ── Accent (brand) ─────────────────────────────────────────────────────
    color("primary", "color.primary.default", a(500), darkPrimary, "Brand accent: primary buttons, focus, selection."),
    color("primary-foreground", "color.primary.foreground", onBrand, onBrand, "Text on primary fills."),
    color("primary-hover", "color.primary.hover", primaryHover(brandLightness), primaryHover(darkPrimaryLightness), "Hovered primary fill. Derived from the brand so the label keeps AA contrast."),
    color("primary-subtle", "color.primary.subtle", ...brandTint, "Tinted accent background (badges, highlights)."),
    color("primary-text", "color.primary.text", a(600), a(300), "Accent-coloured text and links on surfaces (AA)."),
    color("primary-text-hover", "color.primary.textHover", a(700), a(200),
      "Hovered accent-coloured text and links on surfaces (AA)."),

    // Badges can overlap glyphs (notification counts). Keep the soft tint but
    // composite it over the page surface so the glyph cannot show through.
    color("badge-neutral", "color.badge.neutral",
      `color-mix(in srgb, ${n(1000)} 3.5%, ${page})`,
      `color-mix(in srgb, ${n(0)} 9%, ${darkPage})`,
      "Opaque neutral soft badge surface, including overlaid counts."),
    color("badge-primary", "color.badge.primary",
      `color-mix(in srgb, ${a(500)} 7%, ${page})`,
      `color-mix(in srgb, ${a(500)} 20%, ${darkPage})`,
      "Opaque primary soft badge surface, including notification counts."),
  ];

  // ── Feedback ─────────────────────────────────────────────────────────────
  /** The soft tint of a status. Its hue turns as far as the theme's color did from the Kit's own, and a grayer color has a grayer tint. */
  const softened = ({ scale: name, hue }: (typeof FEEDBACK)[keyof typeof FEEDBACK]) => {
    const [own, kit] = [theme.colors[name], revidoTheme.colors[name]].map((value) => typeof value === "string" ? hexToOklch(value) : value) as [OklchChannels, OklchChannels];
    // A gray has no hue to follow.
    const turned = own.c < 0.02 ? hue : (hue + own.h - kit.h + 360) % 360;
    const chroma = 0.15 * Math.min(own.c / kit.c, 1);
    return (lightness: number, alpha?: number) => hued(lightness, chroma, turned, alpha);
  };
  /**
   * The tint lets the surface below it through, so the status text has to read on it over the page, the canvas and a
   * sunken area. It is as strong as its percent at most, and lighter where the text needs it. A color that is too pale
   * for a sunken area gets the tint it needs on the other two, and one too pale for any tint keeps the full one.
   */
  const tintPercent = (text: string, soft: (lightness: number, alpha?: number) => string, { lightness, percent }: { lightness: number; percent: number }) => {
    const reads = (share: number, surface: string) => contrastRatio(rgbOf(text), compositeOver(rgbOf(soft(lightness, share / 100)), rgbOf(surface))) >= 4.52;
    for (const on of [[page, canvas, surfaces.sunken.light], [page, canvas]]) {
      for (let share = percent; share >= 3; share--) if (on.every((surface) => reads(share, surface))) return share;
    }
    return percent;
  };
  for (const [role, spec] of Object.entries(FEEDBACK)) {
    const scaleName = spec.scale as ScaleName;
    const soft = softened(spec);
    const darkStep = (Object.keys(SCALE_STEPS).map(Number) as ScaleStep[]).reduce((closest, step) => {
      const lightness = Number(/^oklch\(([\d.]+)/.exec(scale(theme, scaleName, step))![1]);
      const closestLightness = Number(/^oklch\(([\d.]+)/.exec(scale(theme, scaleName, closest))![1]);
      return Math.abs(lightness - spec.darkLightness) < Math.abs(closestLightness - spec.darkLightness) ? step : closest;
    });
    const percent = tintPercent(scale(theme, scaleName, 500), soft, spec.tint);
    tokens.push(
      color(role, `color.${role}.default`, scale(theme, scaleName, 500), scale(theme, scaleName, darkStep),
        `${role} text, icons and solid fills (AA on surfaces).`),
      color(`${role}-subtle`, `color.${role}.subtle`, soft(spec.tint.lightness, percent / 100), soft(0.65, 0.18),
        `Soft ${role} tint for badges, callouts and the soft-tint ${role === "destructive" ? "danger button" : "chip"}.`),
      // Dark-mode feedback colours are light enough to read as text on dark
      // surfaces, so text ON a solid fill flips to near-black there.
      color(`${role}-foreground`, `color.${role}.foreground`, n(0), n(1000),
        `Text on a solid ${role} fill.`),
      color(`badge-${role === "destructive" ? "danger" : role}`, `color.badge.${role === "destructive" ? "danger" : role}`,
        `color-mix(in srgb, ${soft(spec.tint.lightness)} ${Math.min(spec.tint.percent * 0.75, percent)}%, ${page})`,
        `color-mix(in srgb, ${soft(0.65)} 18%, ${darkPage})`,
        `Opaque ${role} soft badge surface, including overlaid counts.`),
    );
  }

  const danger = softened(FEEDBACK.destructive);
  /** As strong as the hover can be while the theme's own error color still reads on it; never as faint as at rest. */
  let dangerHover = 0.18;
  const dangerReads = () => contrastRatio(rgbOf(scale(theme, "error", 500)), compositeOver(rgbOf(danger(0.6, dangerHover)), rgbOf(page))) >= 4.52;
  while (dangerHover > 0.11 && !dangerReads()) dangerHover = Number((dangerHover - 0.01).toFixed(2));
  tokens.push(
    color("destructive-subtle-hover", "color.destructive.subtleHover",
      danger(0.6, dangerHover), danger(0.65, 0.28),
      "Hovered soft destructive button fill."),
  );

  /** A dot also shows on a selected row, which takes the tint of the brand: only where that hides it, the dot moves away. */
  const selectedRow = { light: compositeOver(rgbOf(a(500, 0.12)), rgbOf(n(0))), dark: compositeOver(rgbOf(a(500, 0.22)), rgbOf(n(900))) };
  const visibleDot = (dot: string, mode: Mode): string => {
    const ratio = (css: string) => contrastRatio(rgbOf(css), selectedRow[mode]);
    if (ratio(dot) >= 3) return dot;
    const { l, c, h } = parseOklch(dot);
    let lightness = l;
    while (lightness > 0.2 && lightness < 0.97 && ratio(oklch(lightness, c, h)) < 3.05) lightness += mode === "light" ? -0.005 : 0.005;
    return oklch(lightness, c, h);
  };
  for (let n1 = 1; n1 <= CATEGORY_COUNT; n1++) {
    const own = theme.colors.categories?.[n1 - 1];
    const [light, dark] = [categoryColors(n1 - 1, "light", own), categoryColors(n1 - 1, "dark", own)];
    const tint = ([tone, percent]: readonly [string, number], base: string) => `color-mix(in srgb, ${tone} ${percent}%, ${base})`;
    tokens.push(
      color(`category-${n1}`, `color.category.${n1}.default`, light.text, dark.text,
        `Category ${n1} text and icons on its badge, a card or the page (AA). Says what KIND a chip is, never a status.`),
      color(`category-${n1}-dot`, `color.category.${n1}.dot`, visibleDot(light.dot, "light"), visibleDot(dark.dot, "dark"),
        `Category ${n1} dot, 3:1 or better on a card, the page and a selected row.`),
      color(`badge-category-${n1}`, `color.badge.category.${n1}`, tint(light.tint, page), tint(dark.tint, darkPage),
        `Opaque category ${n1} soft badge surface.`),
    );
  }

  tokens.push(
    { name: "layer-raised", path: "layer.raised", type: "number", light: "10", description: "In-flow overlap such as chat actions, resize handles and focused calendar cells." },
    { name: "layer-sticky", path: "layer.sticky", type: "number", light: "20", description: "Sticky table or grid rows and columns." },
    { name: "layer-sticky-header", path: "layer.stickyHeader", type: "number", light: "30", description: "Page bars and frozen headers above sticky rows." },
    { name: "layer-sticky-corner", path: "layer.stickyCorner", type: "number", light: "40", description: "Grid cells frozen on both axes." },
    { name: "layer-overlay", path: "layer.overlay", type: "number", light: "50", description: "Modal backdrops below their panels." },
    { name: "layer-modal", path: "layer.modal", type: "number", light: "60", description: "Dialog, Sheet, RecordDrawer and Peek panels." },
    { name: "layer-popover", path: "layer.popover", type: "number", light: "70", description: "Menus, popovers, comboboxes and editor toolbars: above modal panels, because they open from inside them and may portal to the page root." },
    { name: "layer-toast", path: "layer.toast", type: "number", light: "80", description: "Toasts above all modal surfaces." },
    { name: "layer-tooltip", path: "layer.tooltip", type: "number", light: "90", description: "Tooltips above popovers and all other surfaces." },
    color("overlay", "color.overlay.default", ink(45), n(1000, 0.6), "Modal backdrop."),
    color("overlay-heavy", "color.overlay.heavy", ink(60), n(1000, 0.72), "Backdrop for lightboxes and focus modes."),

    // ── Shell (shadcn sidebar contract) ─────────────────────────────────────
    color("sidebar", "color.sidebar.default", sidebarSurface.light, sidebarSurface.dark, "Sidebar background. Theme: sidebar.surface."),
    color("sidebar-foreground", "color.sidebar.foreground", n(700), n(300), "Sidebar item text."),
    color("sidebar-accent", "color.sidebar.accent", ...currentItem("fill"), "Active sidebar item. Theme: sidebar.current."),
    color("sidebar-accent-foreground", "color.sidebar.accent-foreground", ...currentItem("text"), "Text of the active sidebar item. Theme: sidebar.current."),
    color("sidebar-accent-icon", "color.sidebar.accentIcon", ...currentItem("icon"), "Icon of the active sidebar item: its text color, or the brand on a raised item. Theme: sidebar.current."),
    color("sidebar-border", "color.sidebar.border", ...line(6, 5.5, border.subtle), "Sidebar separators."),
    color("sidebar-ring", "color.sidebar.ring", lightRing, a(400), "Sidebar focus ring."),

    // ── Conversations ──────────────────────────────────────────────────────
    chatSurface("chat", "color.chat.default", chat.surface, "page", surfaces, "Behind the messages of a conversation. Theme: chat.surface."),
    chatSurface("chat-incoming", "color.chat.incoming", chat.incoming, "raised", bubbles, "Received message bubble. Theme: chat.incoming."),
    ...bubbleTokens("chat-outgoing", "color.chat.outgoing", outgoing, "Sent message").map((token) =>
      token.name === "chat-outgoing" ? following(token, { light: primary, dark: primary }) : token.name === "chat-outgoing-foreground" ? following(token, { light: onPrimary, dark: onPrimary }) : token),
    ...bubbleTokens("chat-success", "color.chat.success", succeeded, "Success-tone sent message"),
    color("chat-incoming-border", "color.chat.incomingBorder", ...line(6, 5.5, bubbleLine), "Line around a received message bubble; none by default. Theme: chat.border."),
    color("chat-outgoing-border", "color.chat.outgoingBorder",
      brandAlpha(Math.min(0.15 * bubbleLine.light, 1)), oklch(darkPrimaryLightness, brandColor.c, brandColor.h, Math.min(0.15 * bubbleLine.dark, 1)),
      "Line around a sent message bubble; none by default. Theme: chat.border."),

    // ── Initials ───────────────────────────────────────────────────────────
    ...AVATAR_COLORS.flatMap((name) => {
      const [light, dark] = [avatarShades(name, "light"), avatarShades(name, "dark")];
      return [
        color(`avatar-${name}`, `color.avatar.${name}.start`, light.start, dark.start, `Start (top left) of the ${name} gradient behind initials.`),
        color(`avatar-${name}-end`, `color.avatar.${name}.end`, light.end, dark.end, `End (bottom right) of the ${name} gradient behind initials.`),
        color(`avatar-${name}-foreground`, `color.avatar.${name}.foreground`, light.text, dark.text, `Initials on the ${name} gradient (AA).`),
      ];
    }),

    // ── Charts: cobalt shades first, categorical only for > 4 series ────────
    color("chart-1", "color.chart.1", a(500), a(400), "Chart series 1 (sequential cobalt)."),
    color("chart-2", "color.chart.2", a(300), a(200), "Chart series 2 (sequential cobalt)."),
    color("chart-3", "color.chart.3", a(700), a(600), "Chart series 3 (sequential cobalt)."),
    color("chart-4", "color.chart.4", a(200), a(300), "Chart series 4 (sequential cobalt)."),
    color("chart-5", "color.chart.5", a(800), a(700), "Chart series 5 (sequential cobalt)."),
    ...CATEGORICAL_HUES.map((hue, i) =>
      color(`chart-cat-${i + 1}`, `color.chart.categorical.${i + 1}`, hued(0.6, 0.15, hue), hued(0.7, 0.14, hue),
        `Categorical chart colour ${i + 1} — only when more than 4 series must be told apart.`)),

    // ── Back-compat (deprecated; removed in Kit PR 6) ────────────────────────
    color("accent-primary", "color.deprecated.accent-primary", "var(--primary)", "var(--primary)",
      "v1 interactive blue.", "primary"),
    color("accent-primary-foreground", "color.deprecated.accent-primary-foreground",
      "var(--primary-foreground)", "var(--primary-foreground)", "v1 text on accent-primary.", "primary-foreground"),
    color("control", "color.deprecated.control", n(0), n(900), "v1 control fill.", "background-raised"),
    color("control-hover", "color.deprecated.control-hover", n(50), n(850), "v1 control hover fill.", "background-hover"),
  );

  // ── Non-colour tokens (mode-independent) ──────────────────────────────────
  /** The hover shadow in one mode; `faded` scales an opacity by the theme's strength. */
  const hoverShadow = (mode: Mode, layers: (faded: (alpha: number) => number) => string) => {
    const strength = inMode(elevation.hover, mode, 1);
    return strength <= 0 ? FLAT_SHADOW : layers((alpha) => Math.min(alpha * strength, 1));
  };
  /** A lit top edge with a small shadow under it. In dark the shadow is black: a brand one would glow. */
  const buttonDepth = (mode: Mode) => {
    const strength = inMode(elevation.button, mode, 1);
    if (strength <= 0) return FLAT_SHADOW;
    const faded = (percent: number) => Math.min((percent * strength) / 100, 1);
    const under = mode === "light" ? brandAlpha(faded(DEPTH.button.tint)) : oklch(0, 0, 0, faded(DEPTH.button.darkShadow));
    return `inset 0 0 0 1px ${n(1000, faded(DEPTH.button.line))}, inset 0 2px 0 0 ${n(0, faded(DEPTH.button.edge[mode]))}, 0 1px 2px 0 ${under}`;
  };
  const controlDepth = (mode: Mode) => {
    const strength = inMode(elevation.control, mode, 1);
    if (strength <= 0) return FLAT_SHADOW;
    const { edge, shadow: under } = DEPTH.control;
    const faded = (percent: number) => Math.min((percent * strength) / 100, 1);
    return mode === "light"
      ? `inset 0 -1px 0 0 ${n(1000, faded(edge.light))}, 0 1px 2px 0 ${n(1000, faded(under.light))}`
      : `inset 0 1px 0 0 ${n(0, faded(edge.dark))}, 0 1px 2px 0 ${oklch(0, 0, 0, faded(under.dark))}`;
  };
  tokens.push(
    { name: "radius-control", path: "radius.control", type: "dimension", light: corner(radius.control),
      description: "Inputs, selects, menus items and other non-button controls." },
    { name: "radius-card", path: "radius.card", type: "dimension", light: corner(radius.card), description: "Cards and panels." },
    { name: "radius-dialog", path: "radius.dialog", type: "dimension", light: corner(radius.dialog), description: "Dialogs and sheets." },
    { name: "radius", path: "radius.base", type: "dimension", light: corner(radius.card),
      description: "shadcn base radius, kept for third-party snippets and v1 CSS. Prefer the semantic radii." },
    { name: "radius-pill", path: "radius.pill", type: "dimension", light: "9999px",
      description: "Parts that are round in every theme: avatars, counts, switches, sliders, calendar days and progress bars." },
    { name: "radius-button", path: "radius.button", type: "dimension", light: corner(radius.button),
      description: "Buttons, icon buttons, segmented tabs and button toolbars. As round as fields unless the theme sets radius.button; 9999 is a full pill." },
    { name: "radius-bubble", path: "radius.bubble", type: "dimension", light: corner(chat.radius),
      description: "Message bubbles and previews. Theme: chat.radius." },
    { name: "radius-composer", path: "radius.composer", type: "dimension", light: corner(radius.composer),
      description: "Sheet of a raised composer (elevation=\"raised\")." },
    { name: "radius-frame", path: "radius.frame", type: "dimension", light: hasInset ? corner(frame.radius) : px(0),
      description: "Content sheet of AppFrame. Square until the theme sets frame.inset. Theme: frame.radius." },
    { name: "radius-badge", path: "radius.badge", type: "dimension", light: corner(radius.badge),
      description: "Badges, tags and chips. A full pill unless the theme sets radius.badge." },

    { name: "shadow-card", path: "shadow.card", type: "shadow",
      light: shadow(theme, [[1, 2, 0, 0.25, 6], [1, 3, 0, 0.25, 8]], elevation.card), dark: FLAT_SHADOW,
      description: "Card elevation, scaled by the theme's shadow.card. Light only — dark cards separate by lightness + border." },
    { name: "shadow-bubble", path: "shadow.bubble", type: "shadow",
      light: inMode(chat.incoming, "light", "sunken") === "raised" ? shadow(theme, [[1, 1, 0, 0.25, 8], [1, 3, 0, 0.25, 5]], elevation.card) : FLAT_SHADOW, dark: FLAT_SHADOW,
      description: "Lift of a white received bubble on a tinted chat surface, scaled by the theme's shadow.card. Flat for gray bubbles and in dark mode." },
    { name: "shadow-track", path: "shadow.track", type: "shadow",
      light: FLAT_SHADOW, dark: `inset 0 0 0 1px ${white(8)}`,
      description: "Thin line inside the recessed track of tabs and segmented controls. Dark only, where the track is barely darker than the page." },
    { name: "shadow-control-hover", path: "shadow.control.hover", type: "shadow",
      light: hoverShadow("light", (faded) => `0 1px 2px 0 ${a(500, faded(0.1))}, 0 0 0 2px ${a(500, faded(0.14))}`),
      dark: hoverShadow("dark", (faded) => `0 1px 2px 0 ${oklch(0, 0, 0, faded(0.32))}, 0 0 0 2px ${a(400, faded(0.22))}`),
      description: "Primary-tinted subtle lift and soft halo for hovered input-like controls, scaled by the theme's shadow.hover." },
    { name: "shadow-control-active", path: "shadow.control.active", type: "shadow",
      light: `inset 0 1px 2px 0 ${a(600, 0.14)}, 0 0 0 2px ${a(500, 0.24)}`,
      dark: `inset 0 1px 2px 0 oklch(0 0 0 / 45%), 0 0 0 2px ${a(400, 0.34)}`,
      description: "Primary-tinted inset press shadow and firmer ring for pressed input-like controls." },
    { name: "shadow-control-focus", path: "shadow.control.focus", type: "shadow",
      light: `0 1px 2px 0 ${a(500, 0.12)}`,
      dark: `0 1px 2px 0 oklch(0 0 0 / 32%)`,
      description: "Primary-tinted base depth paired with the brand focus ring on focused input-like controls." },
    { name: "shadow-composer", path: "shadow.composer", type: "shadow", light: COMPOSER_SHADOW.light, dark: COMPOSER_SHADOW.dark,
      description: "Wide, low shadow of a raised composer. Dark needs the depth, as a shadow barely shows there." },
    { name: "shadow-button", path: "shadow.button", type: "shadow",
      light: buttonDepth("light"), dark: buttonDepth("dark"),
      description: "Firm line, light top edge and small shadow of a primary button, scaled by the theme's shadow.button." },
    { name: "shadow-control", path: "shadow.control.default", type: "shadow",
      light: controlDepth("light"), dark: controlDepth("dark"),
      description: "Edge and small shadow of a resting outlined button, field or icon tile, scaled by the theme's shadow.control." },
    { name: "shadow-frame", path: "shadow.frame", type: "shadow",
      light: hasInset ? raised(DEPTH.sheet).light : FLAT_SHADOW, dark: hasInset ? raised(DEPTH.sheet).dark : FLAT_SHADOW,
      description: "Ring and shadow of the content sheet of AppFrame; the ring alone in dark. Flat until the theme sets frame.inset." },
    { name: "shadow-sidebar-accent", path: "shadow.sidebarAccent", type: "shadow",
      light: inMode(sidebar.current, "light", "neutral") === "raised" ? raised(DEPTH.current).light : FLAT_SHADOW,
      dark: inMode(sidebar.current, "dark", "neutral") === "raised" ? raised(DEPTH.current).dark : FLAT_SHADOW,
      description: "Ring and shadow of the active sidebar item. Flat unless sidebar.current is raised." },
    { name: "shadow-popover", path: "shadow.popover", type: "shadow",
      light: shadow(theme, [[2, 4, 0, 0.25, 6], [8, 24, -4, 0.25, 14]]),
      dark: "0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%)",
      description: "Menus, popovers, tooltips." },
    { name: "shadow-dialog", path: "shadow.dialog", type: "shadow",
      light: shadow(theme, [[4, 8, 0, 0.25, 6], [24, 48, -8, 0.25, 20]]),
      dark: "0 0 0 1px oklch(1 0 0 / 7%), 0 24px 48px -8px oklch(0 0 0 / 60%)",
      description: "Dialogs, sheets and the peek panel." },

    { name: "font-sans", path: "font.family.sans", type: "fontFamily", light: theme.font.sans,
      description: "All UI text (Inter in the Revido theme), with system fallbacks." },
    { name: "font-mono", path: "font.family.mono", type: "fontFamily", light: theme.font.mono,
      description: "Code blocks only. IDs and amounts use tabular-nums on the sans font." },
    { name: "font-features", path: "font.features.sans", type: "fontFeatures", light: theme.font.features,
      description: "font-feature-settings for UI text (Inter: cv11 single-storey a, ss01 open digits); applied by @revido/kit/css/base.css." },
    { name: "label-case", path: "font.labels.case", type: "keyword", light: font.labels === "sentence" ? "none" : "uppercase",
      description: "text-transform of small group labels in menus, lists and the sidebar. Theme: font.labels." },
    { name: "label-tracking", path: "font.labels.tracking", type: "dimension", light: font.labels === "sentence" ? "0em" : "0.025em",
      description: "Letter spacing of small group labels, wider for uppercase." },

    { name: "size-control", path: "size.control.default", type: "dimension", light: px(d.control), description: "Default control height." },
    { name: "size-control-compact", path: "size.control.compact", type: "dimension", light: px(d.compact), description: "Compact control height (toolbars, dense tables)." },
    { name: "size-control-lg", path: "size.control.large", type: "dimension", light: px(d.large), description: "Large control height." },
    { name: "control-height-sm", path: "size.control.semanticSm", type: "dimension", light: "var(--size-control-compact)", description: "Shared small control height." },
    { name: "control-height-md", path: "size.control.semanticMd", type: "dimension", light: "var(--size-control)", description: "Shared medium control height." },
    { name: "control-height-lg", path: "size.control.semanticLg", type: "dimension", light: "var(--size-control-lg)", description: "Shared large control height." },
    { name: "size-row", path: "size.row", type: "dimension", light: px(d.row), description: "List row height." },
    { name: "size-progress-track", path: "size.progress.track", type: "dimension", light: "2px", description: "Thin page progress track thickness." },
    { name: "chat-bubble-max-width", path: "layout.chat.bubbleMaxWidth", type: "dimension", light: "85%", description: "Maximum share of a message row occupied by one bubble." },
    { name: "popover-width-xs", path: "layout.popover.xs", type: "dimension", light: "16rem", description: "Compact edit popover width." },
    { name: "popover-width-compact", path: "layout.popover.compact", type: "dimension", light: "17rem", description: "Compact reaction picker width." },
    { name: "popover-width-sm", path: "layout.popover.sm", type: "dimension", light: "18rem", description: "Narrow list popover width." },
    { name: "popover-width-md", path: "layout.popover.md", type: "dimension", light: "20rem", description: "Standard picker popover width." },
    { name: "popover-width-lg", path: "layout.popover.lg", type: "dimension", light: "24rem", description: "Wide content popover limit." },
    { name: "popover-width-xl", path: "layout.popover.xl", type: "dimension", light: "34rem", description: "Complex filter popover width." },
    { name: "popover-viewport-max", path: "layout.popover.viewportMax", type: "dimension", light: "95vw", description: "Viewport cap for fixed-width popovers." },
    { name: "menu-min-width", path: "layout.menu.minWidth", type: "dimension", light: "11.25rem", description: "Minimum readable action menu width." },
    { name: "dialog-width-sm", path: "layout.dialog.sm", type: "dimension", light: "25rem", description: "Small dialog maximum width." },
    { name: "dialog-width-md", path: "layout.dialog.md", type: "dimension", light: "32.5rem", description: "Medium dialog maximum width." },
    { name: "dialog-width-lg", path: "layout.dialog.lg", type: "dimension", light: "40rem", description: "Large dialog maximum width." },
    { name: "dialog-width-xl", path: "layout.dialog.xl", type: "dimension", light: "50rem", description: "Extra-large dialog maximum width." },

    { name: "duration-fast", path: "motion.duration.fast", type: "duration", light: "120ms", description: "Hover, press, small fades." },
    { name: "duration-base", path: "motion.duration.base", type: "duration", light: "180ms", description: "Menus, popovers, tab indicators." },
    { name: "duration-slow", path: "motion.duration.slow", type: "duration", light: "260ms", description: "Large surfaces when not spring-animated." },
    { name: "duration-ambient", path: "motion.duration.ambient", type: "duration", light: "1.6s", description: "Quiet, repeating brand activity when motion is permitted." },
    { name: "ease-standard", path: "motion.easing.standard", type: "cubicBezier", light: "cubic-bezier(0.2, 0, 0, 1)", description: "Default easing." },
    { name: "ease-emphasized", path: "motion.easing.emphasized", type: "cubicBezier", light: "cubic-bezier(0.3, 0, 0, 1)", description: "Entering surfaces." },
    { name: "ease-exit", path: "motion.easing.exit", type: "cubicBezier", light: "cubic-bezier(0.4, 0, 1, 1)", description: "Leaving surfaces." },

    { name: "sidebar-width", path: "layout.sidebar.width", type: "dimension", light: "220px", description: "Expanded sidebar width." },
    { name: "sidebar-marker", path: "layout.sidebar.marker", type: "dimension", light: px(sidebar.marker), description: "Width of the brand marker beside the active sidebar item; 0 hides it. Theme: sidebar.marker." },
    { name: "sidebar-width-collapsed", path: "layout.sidebar.collapsed", type: "dimension", light: "48px", description: "Collapsed sidebar icon rail: a 32px item plus 8px either side." },
    { name: "frame-inset", path: "layout.frame.inset", type: "dimension", light: px(frame.inset), description: "Room around the content sheet of AppFrame from md up; 0 is edge to edge. Theme: frame.inset." },
    { name: "avatar-tint", path: "layout.avatar.tint", type: "dimension", light: avatarTint("light"), dark: avatarTint("dark"), description: "Share of the color picked from the name in initials that follow the theme: 0% is neutral gray. Theme: avatar.color." },
    { name: "header-height", path: "layout.header.height", type: "dimension", light: "44px", description: "Compact top bar height (breadcrumb + actions)." },
    { name: "conversation-width", path: "layout.conversation.width", type: "dimension", light: "36rem", description: "Readable conversation column, shared by messages and composer." },
    { name: "drawer-width-sm", path: "layout.drawer.sm", type: "dimension", light: "clamp(340px, 35vw, 500px)", description: "Small drawer." },
    { name: "drawer-inset", path: "layout.drawer.inset", type: "dimension", light: `var(--shell-inset, ${hasInset ? px(frame.inset) : "0.75rem"})`, description: "Gap between a floating drawer (Sheet, Peek) and the viewport edge; follows the app shell inset when one is set, or the theme's frame.inset." },
    { name: "drawer-flush", path: "layout.drawer.flush", type: "number", light: "0", description: "0 or 1. 1 lets the drawers at the side (Sheet, Peek, RecordDrawer) go from edge to edge of the screen, without gap, corners and border; 0 floats them. For phones only, set it in a media query." },
    { name: "drawer-width-xs", path: "layout.drawer.xs", type: "dimension", light: "18rem", description: "Compact sidebar drawer." },
    { name: "peek-width-default", path: "layout.peek.default", type: "dimension", light: "480px", description: "Default Peek width before user resizing." },
    { name: "drawer-width-md", path: "layout.drawer.md", type: "dimension", light: "clamp(420px, 40vw, 680px)", description: "Medium drawer." },
    { name: "drawer-width-lg", path: "layout.drawer.lg", type: "dimension", light: "clamp(480px, 45vw, 860px)", description: "Large drawer." },
    { name: "drawer-width-xl", path: "layout.drawer.xl", type: "dimension", light: "720px", description: "Extra-large drawer." },
    { name: "record-drawer-width", path: "layout.drawer.record", type: "dimension", light: "clamp(560px, 62vw, 880px)", description: "Record peek with a main column and property rail." },
    { name: "record-drawer-width-md", path: "layout.drawer.recordMd", type: "dimension", light: "clamp(420px, 48vw, 640px)", description: "Medium record peek with stacked properties." },
    { name: "record-drawer-width-sm", path: "layout.drawer.recordSm", type: "dimension", light: "clamp(320px, 38vw, 480px)", description: "Compact record peek; constrained to the viewport." },
  );

  for (const step of INTERNAL_SIZE_STEPS) {
    const key = String(step).replace(".", "-");
    tokens.push({ name: `size-step-${key}`, path: `size.internal.step${key}`, type: "dimension", light: px(step * 4), description: `Kit inner-part size scale step ${step} (${step * 4}px). Parent layouts own component dimensions.` });
  }

  // A semantic token keeps its resolved value; CSS can point opaque matches
  // at their primitive step without changing JSON, email, or contrast checks.
  const refs = new Map(scaleEntries(theme).map(({ name, value }) => [value, name]));
  for (const token of tokens) {
    if (token.type !== "color") continue;
    // A token can follow another one in a single mode; the other mode still gets its step.
    const light = token.ref?.light ?? refs.get(token.light);
    const dark = token.ref?.dark ?? (token.dark === undefined ? undefined : refs.get(token.dark));
    if (light || dark) token.ref = { light, dark };
  }
  return tokens;
}
