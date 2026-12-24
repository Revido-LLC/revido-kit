import { clampChroma, converter, formatHex, formatHex8, oklch as toOklch, parse } from "culori";

/**
 * Build-time colour helpers (culori stays a devDependency).
 * Only literal `oklch(...)` values are touched; `var(...)` references pass through.
 */

const OKLCH = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+)%)?\)$/;

const fmt = (n: number, digits = 4) => Number(n.toFixed(digits)).toString();

/** Reduce chroma until the colour fits sRGB, keeping lightness and hue. */
export function clampColors(css: string): string {
  const m = OKLCH.exec(css);
  if (!m) return css;
  const [, l, c, h, alpha] = m;
  const clamped = clampChroma({ mode: "oklch", l: Number(l), c: Number(c), h: Number(h) }, "oklch", "rgb");
  const body = `${fmt(clamped.l)} ${fmt(clamped.c ?? 0)} ${fmt(clamped.h ?? Number(h), 2)}`;
  return alpha === undefined ? `oklch(${body})` : `oklch(${body} / ${alpha}%)`;
}

/** Email hex serialization: opaque colors use six digits; translucent colors retain alpha. */
export function toHex(css: string): string {
  const parsed = parse(clampColors(css));
  if (!parsed) throw new Error(`Cannot convert ${css} to hex`);
  const color = toOklch(parsed);
  return (color.alpha !== undefined && color.alpha < 1 ? formatHex8(color) : formatHex(color))!;
}

const toRgb = converter("rgb");

/** Opaque hex of a colour drawn on a backdrop, for mail clients that do not support alpha. */
export function toFlatHex(css: string, backdrop: string): string {
  const top = toRgb(parse(toHex(css)))!;
  const base = toRgb(parse(toHex(backdrop)))!;
  const alpha = top.alpha ?? 1;
  const mix = (a: number, b: number) => a * alpha + b * (1 - alpha);
  return formatHex({ mode: "rgb", r: mix(top.r, base.r), g: mix(top.g, base.g), b: mix(top.b, base.b) });
}
