/** Convert a CSS hex color to OKLCH without adding a runtime dependency. */
export function hexToOklch(hex: string): { l: number; c: number; h: number } {
  const match = /^#(?:([\da-f]{3})|([\da-f]{6}))$/i.exec(hex);
  if (!match) throw new Error(`Expected #RGB or #RRGGBB hex color, received ${hex}`);
  const digits = match[1]
    ? [...match[1]].map((digit) => digit + digit).join("")
    : match[2]!;
  const channel = (offset: number) => {
    const srgb = Number.parseInt(digits.slice(offset, offset + 2), 16) / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = [channel(0), channel(2), channel(4)];

  // Björn Ottosson's linear sRGB → LMS → OKLab matrices.
  const lRoot = Math.cbrt(0.4122214708 * r! + 0.5363325363 * g! + 0.0514459929 * b!);
  const mRoot = Math.cbrt(0.2119034982 * r! + 0.6806995451 * g! + 0.1073969566 * b!);
  const sRoot = Math.cbrt(0.0883024619 * r! + 0.2817188376 * g! + 0.6299787005 * b!);
  const l = 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot;
  const a = 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot;
  const labB = 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot;
  const c = Math.hypot(a, labB);
  const h = c < 0.0005 ? 0 : (Math.atan2(labB, a) * 180 / Math.PI + 360) % 360;
  return { l, c, h };
}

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

/** A see-through color on an opaque one, mixed in encoded sRGB like browsers do. */
export function compositeOver(color: RgbColor, base: RgbColor): RgbColor {
  const alpha = color.alpha ?? 1;
  const mix = (channel: "r" | "g" | "b") => color[channel] * alpha + base[channel] * (1 - alpha);
  return { mode: "rgb", r: mix("r"), g: mix("g"), b: mix("b"), alpha: 1 };
}
