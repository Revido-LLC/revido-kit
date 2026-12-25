import { AVATAR_COLORS } from "./avatar-colors";
import { defineTokens } from "./definitions";
import type { Mode, ThemeInput } from "./types";

/** OKLCH values emitted by the Kit ramp, including percent alpha. */
const OKLCH = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+)%)?\)$/;
const fmt = (value: number, digits = 4) => Number(value.toFixed(digits)).toString();

export interface OklchColor { l: number; c: number; h: number; alpha: number }
export interface RgbColor { mode: "rgb"; r: number; g: number; b: number; alpha?: number }

export function parseOklch(css: string): OklchColor {
  const match = OKLCH.exec(css);
  if (!match) throw new Error(`Unsupported colour: ${css}`);
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]), alpha: match[4] === undefined ? 1 : Number(match[4]) / 100 };
}

/** CSS Color 4 OKLab → linear sRGB matrices; channels may be outside 0..1. */
export function oklchToLinearSrgb({ l, c, h, alpha }: OklchColor): RgbColor {
  const radians = h * Math.PI / 180;
  const a = c * Math.cos(radians);
  const b = c * Math.sin(radians);
  const ll = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const ss = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return {
    mode: "rgb",
    r: 4.0767416621 * ll - 3.3077115913 * mm + 0.2309699292 * ss,
    g: -1.2684380046 * ll + 2.6097574011 * mm - 0.3413193965 * ss,
    b: -0.0041960863 * ll - 0.7034186147 * mm + 1.707614701 * ss,
    alpha,
  };
}

function encode(channel: number): number {
  return channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
}

export function oklchToSrgb(color: OklchColor): RgbColor {
  const linear = oklchToLinearSrgb(color);
  return { mode: "rgb", r: encode(linear.r), g: encode(linear.g), b: encode(linear.b), alpha: color.alpha };
}

export function inSrgbGamut(rgb: RgbColor): boolean {
  return [rgb.r, rgb.g, rgb.b].every((channel) => channel >= -0.000001 && channel <= 1.000001);
}

/** Reduce chroma while preserving the input lightness, hue and alpha. */
export function clampToSrgb(css: string): string {
  if (!OKLCH.test(css)) return css;
  const color = parseOklch(css);
  let chroma = color.c;
  if (!inSrgbGamut(oklchToLinearSrgb(color))) {
    let low = 0;
    let high = chroma;
    for (let i = 0; i < 30; i++) {
      const mid = (low + high) / 2;
      if (inSrgbGamut(oklchToLinearSrgb({ ...color, c: mid }))) low = mid;
      else high = mid;
    }
    chroma = low;
  }
  const alpha = / \/ ([\d.]+)%\)$/.exec(css)?.[1];
  const body = `${fmt(color.l)} ${fmt(chroma)} ${fmt(color.h, 2)}`;
  return alpha === undefined ? `oklch(${body})` : `oklch(${body} / ${alpha}%)`;
}

function decode(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(rgb: RgbColor): number {
  return 0.2126 * decode(rgb.r) + 0.7152 * decode(rgb.g) + 0.0722 * decode(rgb.b);
}

export function contrastRatio(a: RgbColor, b: RgbColor): number {
  const first = relativeLuminance(a);
  const second = relativeLuminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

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
    const base = solid(over);
    const mix = (channel: "r" | "g" | "b") => color[channel] * alpha + base[channel] * (1 - alpha);
    return { mode: "rgb", r: mix("r"), g: mix("g"), b: mix("b"), alpha: 1 };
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
  // Small text in a bubble is foreground-secondary: foreground-tertiary is too faint on a brand tint.
  ...(["chat-incoming", "chat-outgoing"] as const).flatMap((background) =>
    (["foreground", "foreground-secondary", "primary-text"] as const).map((foreground) => ({ foreground, background, over: "chat", minimum: 4.5 }))),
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
