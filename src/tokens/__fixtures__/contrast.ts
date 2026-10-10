import { converter, parse, wcagContrast, type Rgb } from "culori";
import { clampColors } from "../../../scripts/gamut";
import { defineTokens } from "../definitions";
import type { Mode, ThemeInput } from "../types";

const toRgb = converter("rgb");
const SURFACES = ["background", "background-canvas", "background-raised", "background-sunken", "card", "popover"];
const TEXT = [
  "foreground", "foreground-secondary", "foreground-tertiary", "muted-foreground", "card-foreground",
  "popover-foreground", "primary-text", "destructive", "success", "warning", "info", "sidebar-foreground",
];

export const MODES: Mode[] = ["light", "dark"];

export function resolver(theme: ThemeInput, mode: Mode) {
  const tokens = new Map(defineTokens(theme).map((t) => [t.name, t]));
  const raw = (name: string): string => {
    const t = tokens.get(name);
    if (!t) throw new Error(`Unknown token --${name}`);
    const value = mode === "dark" && t.dark !== undefined ? t.dark : t.light;
    const ref = /^var\(--([\w-]+)\)$/.exec(value);
    return ref ? raw(ref[1]!) : clampColors(value);
  };
  /** Opaque sRGB colour of `name`, composited over `over` when translucent. */
  const solid = (name: string, over = "background"): Rgb => {
    const color = toRgb(parse(raw(name))!);
    const alpha = color.alpha ?? 1;
    if (alpha >= 1) return { ...color, alpha: 1 };
    const base = solid(over);
    const mix = (a: number, b: number) => a * alpha + b * (1 - alpha);
    return { mode: "rgb", r: mix(color.r, base.r), g: mix(color.g, base.g), b: mix(color.b, base.b), alpha: 1 };
  };
  return { raw, solid };
}

/** The same AA matrix is checked for Revido and each hex-derived client theme. */
export function wcagAaFailures(theme: ThemeInput, mode: Mode): string[] {
  const { solid } = resolver(theme, mode);
  const failures: string[] = [];
  const check = (label: string, foreground: Rgb, background: Rgb, minimum: number) => {
    const ratio = wcagContrast(foreground, background);
    if (ratio < minimum) failures.push(`${label}: ${ratio.toFixed(2)} < ${minimum}`);
  };
  for (const surface of SURFACES) {
    for (const text of TEXT) check(`${text} on ${surface}`, solid(text, surface), solid(surface), 4.5);
  }
  for (const [text, fill] of [
    ["primary-foreground", "primary"], ["destructive-foreground", "destructive"],
    ["success-foreground", "success"], ["warning-foreground", "warning"], ["info-foreground", "info"],
  ] as const) check(`${text} on ${fill}`, solid(text), solid(fill), 4.5);
  for (const role of ["destructive", "success", "warning", "info"]) {
    check(`${role} on ${role}-subtle`, solid(role), solid(`${role}-subtle`, "background"), 4.5);
  }
  check("primary-text on primary-subtle", solid("primary-text"), solid("primary-subtle"), 4.5);
  check("ring on background", solid("ring"), solid("background"), 3);
  check("primary on background", solid("primary"), solid("background"), 3);
  return failures;
}
