import { AVATAR_COLORS } from "./avatar-colors";
import { clampToSrgb, compositeOver, contrastRatio, oklchToSrgb, parseOklch, type RgbColor } from "./color";
import { defineTokens } from "./definitions";
import type { Mode, ThemeInput } from "./types";

export { clampToSrgb, contrastRatio, inSrgbGamut, oklchToLinearSrgb, oklchToSrgb, parseOklch, relativeLuminance, type OklchColor, type RgbColor } from "./color";

/** Resolve semantic references, gamut-map, and composite alpha in encoded sRGB. */
export function resolver(theme: ThemeInput, mode: Mode) {
  const tokens = new Map(defineTokens(theme).map((token) => [token.name, token]));
  const raw = (name: string, seen = new Set<string>()): string => {
    if (seen.has(name)) throw new Error(`Cyclic token --${name}`);
    const token = tokens.get(name);
    if (!token) throw new Error(`Unknown token --${name}`);
    const value = mode === "dark" && token.dark !== undefined ? token.dark : token.light;
    const ref = /^var\(--([\w-]+)\)$/.exec(value);
    if (ref) return raw(ref[1]!, new Set([...seen, name]));
    return clampToSrgb(value);
  };
  const solid = (name: string, over = "background"): RgbColor => {
    const value = raw(name);
    // Opaque badge surfaces mix two opaque literals in encoded sRGB. This is
    // the same compositing space used for the translucent tint below.
    const mixture = /^color-mix\(in srgb, (oklch\([\d. ]+\)) ([\d.]+)%, (oklch\([\d. ]+\))\)$/.exec(value);
    if (mixture) {
      const tint = oklchToSrgb(parseOklch(clampToSrgb(mixture[1]!)));
      const base = oklchToSrgb(parseOklch(clampToSrgb(mixture[3]!)));
      const weight = Number(mixture[2]) / 100;
      const channel = (key: "r" | "g" | "b") => tint[key] * weight + base[key] * (1 - weight);
      return { mode: "rgb", r: channel("r"), g: channel("g"), b: channel("b"), alpha: 1 };
    }
    const color = oklchToSrgb(parseOklch(value));
    const alpha = color.alpha ?? 1;
    if (alpha >= 1) return { ...color, alpha: 1 };
    return compositeOver(color, solid(over));
  };
  return { raw, solid };
}

const SURFACES = ["background", "background-canvas", "background-raised", "background-sunken", "card", "popover"] as const;
const TEXT = ["foreground", "foreground-secondary", "foreground-tertiary", "muted-foreground", "card-foreground", "popover-foreground", "primary-text", "destructive", "success", "warning", "info", "sidebar-foreground"] as const;

/** Surfaces a control can sit on; translucent fills are checked over each of them. */
const CONTROL_SURFACES = ["background", "background-canvas", "background-raised", "background-dialog", "popover", "background-sunken"] as const;

/** `over` is the surface beneath a translucent background; it defaults to the page. */
export interface ContrastPair { foreground: string; background: string; minimum: number; over?: string }

export const CONTRAST_PAIRS: ReadonlyArray<ContrastPair> = [
  ...SURFACES.flatMap((background) => TEXT.map((foreground) => ({ foreground, background, minimum: 4.5 }))),
  ...(["primary", "destructive", "success", "warning", "info"] as const).map((fill) => ({ foreground: `${fill}-foreground`, background: fill, minimum: 4.5 })),
  ...(["destructive", "success", "warning", "info"] as const).map((role) => ({ foreground: role, background: `${role}-subtle`, minimum: 4.5 })),
  // A tint lets its surface through, and a notice sits on any of them.
  ...(["background-canvas", "background-raised", "background-dialog", "background-sunken"] as const).flatMap((over) =>
    (["destructive", "success", "warning", "info", "primary"] as const).map((role) => ({ foreground: role === "primary" ? "primary-text" : role, background: `${role}-subtle`, over, minimum: 4.5 }))),
  { foreground: "primary-text", background: "primary-subtle", minimum: 4.5 },
  { foreground: "primary-text-hover", background: "primary-subtle", minimum: 4.5 },
  ...(["neutral", "primary", "success", "warning", "danger", "info"] as const).map((tone) => ({
    foreground: tone === "neutral" ? "foreground-secondary" : tone === "primary" ? "primary-text" : tone === "danger" ? "destructive" : tone,
    background: `badge-${tone}`,
    minimum: 4.5,
  })),
  ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => [
    { foreground: `category-${n}`, background: `badge-category-${n}`, minimum: 4.5 },
    { foreground: `category-${n}`, background: "background", minimum: 4.5 },
    { foreground: `category-${n}`, background: "background-raised", minimum: 4.5 },
    ...["background", "background-raised"].map((background) => ({ foreground: `category-${n}-dot`, background, minimum: 3 })),
    // A chip without a ring sits right on its row.
    ...["background-hover", "background-selected"].map((background) => ({ foreground: `category-${n}-dot`, background, over: "background-raised", minimum: 3 })),
  ]),
  { foreground: "muted-foreground", background: "muted", minimum: 4.5 },
  { foreground: "secondary-foreground", background: "secondary", minimum: 4.5 },
  ...(["background", "background-canvas"] as const).map((background) => ({ foreground: "border-graphic", background, minimum: 3 })),
  { foreground: "primary-foreground", background: "primary-hover", minimum: 4.5 },
  ...(["background", "background-raised", "background-dialog", "popover"] as const).flatMap((over) =>
    (["destructive-subtle", "destructive-subtle-hover"] as const).map((background) => ({ foreground: "destructive", background, over, minimum: 4.5 }))),
  ...CONTROL_SURFACES.map((background) => ({ foreground: "ring", background, minimum: 3 })),
  { foreground: "primary", background: "background", minimum: 3 },
  // Parts a theme can give their own surface: the text the Kit puts on each.
  ...(["foreground", "sidebar-foreground", "foreground-tertiary"] as const).map((foreground) => ({ foreground, background: "sidebar", minimum: 4.5 })),
  ...(["sidebar-accent-foreground", "sidebar-accent-icon"] as const).map((foreground) => ({ foreground, background: "sidebar-accent", over: "sidebar", minimum: 4.5 })),
  // Initials sit on a gradient: both ends pass, so everything between them does.
  ...AVATAR_COLORS.flatMap((name) => [`avatar-${name}`, `avatar-${name}-end`].map((background) => ({ foreground: `avatar-${name}-foreground`, background, minimum: 4.5 }))),
  ...(["foreground", "foreground-secondary", "foreground-tertiary"] as const).map((foreground) => ({ foreground, background: "chat", minimum: 4.5 })),
  ...(["primary-text", "destructive"] as const).map((foreground) => ({ foreground, background: "chat", minimum: 4.5 })),
  // Small text in a bubble is foreground-secondary: foreground-tertiary is too faint on a brand tint.
  ...(["foreground", "foreground-secondary", "primary-text"] as const).map((foreground) => ({ foreground, background: "chat-incoming", minimum: 4.5 })),
  // Sent bubbles carry their own text colours, also on the quieter layer behind a quote, a document or code.
  ...(["chat-outgoing", "chat-success"] as const).flatMap((bubble) =>
    (["foreground", "secondary", "accent"] as const).flatMap((role) => [
      { foreground: `${bubble}-${role}`, background: bubble, minimum: 4.5 },
      { foreground: `${bubble}-${role}`, background: `${bubble}-well`, over: bubble, minimum: 4.5 },
    ])),
  // An unsent message, and a selected row that covers other content.
  ...(["foreground", "foreground-secondary", "primary-text"] as const).map((foreground) => ({ foreground, background: "background-brand", minimum: 4.5 })),
];

export interface ContrastResult extends ContrastPair { mode: Mode; ratio: number; pass: boolean }

export function contrastReport(theme: ThemeInput): ContrastResult[] {
  return (["light", "dark"] as const).flatMap((mode) => {
    const { solid } = resolver(theme, mode);
    return CONTRAST_PAIRS.map(({ foreground, background, minimum, over }) => {
      const ratio = contrastRatio(solid(foreground, background), solid(background, over));
      return { mode, foreground, background, ...(over ? { over } : null), ratio: Number(ratio.toFixed(2)), minimum, pass: ratio >= minimum };
    });
  });
}
