import { CATEGORY_COUNT } from "./categories";
import type { Mode, OutgoingName, PerMode, SurfaceName, Theme, ThemeInput } from "./types";

/** System font stack after the primary family (used when the web font is loading or missing). */
const SANS_FALLBACK = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace';

/**
 * The Revido theme — brand cobalt #4460E6 on warm grays, Inter, pill badges,
 * 8px buttons and fields / 12px cards / 16px dialogs, balanced density.
 * Inter comes from the Kit itself: `revidoFont` (@revido/kit/next/font) sets
 * `--font-inter` in Next apps; other apps import `@revido/kit/css/fonts.css`,
 * which registers "Inter Variable". The `var()` fallback keeps the stack
 * valid when `--font-inter` is not defined.
 */
export const revidoTheme: Theme = {
  name: "revido",
  colors: {
    brand: { l: 0.548, c: 0.205, h: 269.41 },
    gray: { hue: 75, chroma: 0.008 },
    error: { l: 0.52, c: 0.19, h: 27 },
    success: { l: 0.5, c: 0.13, h: 150 },
    warning: { l: 0.5, c: 0.12, h: 70 },
    info: { l: 0.505, c: 0.14, h: 245 },
  },
  radius: { control: 8, card: 12, dialog: 16, button: 8, badge: 9999, composer: 18 },
  shadow: { card: 1, hover: 1, control: 1, button: 1 },
  border: { subtle: 1, default: 1, strong: 1, input: 1 },
  surface: { page: { light: 25, dark: 950 }, canvas: { light: 75, dark: 975 } },
  frame: { inset: 0, radius: 16 },
  chat: { surface: "page", incoming: { light: "sunken", dark: "raised" }, outgoing: "brand-solid", border: 0, radius: 20 },
  sidebar: { surface: "canvas", current: "neutral", marker: 0 },
  avatar: { color: "neutral" },
  density: "balanced",
  font: {
    sans: `var(--font-inter, "Inter Variable"), "Inter Variable", "Inter", ${SANS_FALLBACK}`,
    mono: MONO,
    // Single-storey a (cv11) and open digits (ss01) — part of the Revido look.
    features: '"cv11", "ss01"',
    labels: "uppercase",
  },
};

type ThemeOverrides = Omit<Partial<ThemeInput>, "colors" | "radius" | "font" | "name"> & {
  name: string;
  colors?: Partial<ThemeInput["colors"]>;
  radius?: Partial<ThemeInput["radius"]>;
  font?: Partial<ThemeInput["font"]>;
};

/**
 * Derive a client theme from the Revido defaults. Only override what the
 * brand needs — usually `colors.brand`, sometimes `colors.gray` and `font`.
 * Corners, shadows, lines and page shade are separate values for the whole Kit;
 * `frame`, `chat`, `sidebar` and `avatar` set those parts on their own. Change one, or several
 * together for a softer or sharper look.
 *
 * @example createTheme({ name: "acme", colors: { brand: "#16A34A" } })
 * @example createTheme({ name: "acme", font: { sans: '"Geist", system-ui, sans-serif', features: "normal" } })
 * @example createTheme({ name: "acme", radius: { button: 9999, badge: 6 }, shadow: { card: 0, hover: 0, control: 0, button: 0 }, border: { strong: 0.6 }, surface: { page: 0 } })
 * @example createTheme({ name: "acme", border: { strong: { light: 0.6 } }, chat: { outgoing: "brand", radius: 12 }, sidebar: { surface: "brand" } })
 * @example createTheme({ name: "acme", colors: { categories: ["#7C3AED", "#0D9488", "#DB2777"] } })
 * @example createTheme({ name: "acme", surface: { page: { light: 0, dark: 925 } }, frame: { inset: 8 }, sidebar: { current: "raised" }, avatar: { color: "auto" } })
 */
export function createTheme(overrides: ThemeOverrides): Theme {
  for (const [part, value] of Object.entries(overrides)) {
    if (value === undefined) continue;
    // A typo would otherwise look like a theme that does nothing.
    const base = revidoTheme[part as keyof Theme];
    if (!Object.hasOwn(revidoTheme, part)) unknownPart(overrides.name, part, Object.keys(revidoTheme));
    if (typeof value === "object" && value !== null && !Array.isArray(value) && typeof base === "object") {
      const known = [...Object.keys(base), ...(part === "colors" ? ["categories"] : [])];
      for (const [key, each] of Object.entries(value)) if (each !== undefined && !known.includes(key)) unknownPart(overrides.name, `${part}.${key}`, known);
    }
    // Spreading a number or a string would lose it without a word.
    if (typeof base === "object" && value !== null && Object.prototype.toString.call(value) !== "[object Object]") {
      throw new Error(`Kit theme "${overrides.name}": ${part} must be an object of values, not ${JSON.stringify(value)}.`);
    }
  }
  const theme: Theme = {
    name: overrides.name,
    colors: merged(revidoTheme.colors, overrides.colors),
    radius: merged(revidoTheme.radius, overrides.radius),
    shadow: merged(revidoTheme.shadow, overrides.shadow),
    border: merged(revidoTheme.border, overrides.border),
    surface: {
      page: steps(revidoTheme.surface.page, overrides.surface?.page),
      canvas: steps(revidoTheme.surface.canvas, overrides.surface?.canvas),
    },
    frame: merged(revidoTheme.frame, overrides.frame),
    chat: chatLook(overrides.chat),
    sidebar: merged(revidoTheme.sidebar, overrides.sidebar),
    avatar: merged(revidoTheme.avatar, overrides.avatar),
    density: overrides.density ?? revidoTheme.density,
    font: merged(revidoTheme.font, overrides.font),
  };
  checkLook(theme);
  return theme;
}

function unknownPart(name: string, path: string, known: readonly string[]): never {
  throw new Error(`Kit theme "${name}": there is no ${path}. Use one of ${known.join(", ")}.`);
}

/** Received bubbles stand out from the surface behind them: soft gray on the page, white or raised on a tinted surface. */
function chatLook(overrides: ThemeInput["chat"]): Theme["chat"] {
  const chat = merged(revidoTheme.chat, overrides);
  const on = (mode: Mode): SurfaceName => {
    const surface = inMode(chat.surface, mode, "page");
    return surface === "raised" || (surface === "page" && mode === "light") ? "sunken" : "raised";
  };
  const own = overrides?.incoming;
  const incoming = typeof own === "string" ? own : merged({ light: on("light"), dark: on("dark") }, own);
  return { ...chat, incoming };
}

/** Gray steps per mode. One number is the light step: the dark ones have other numbers. */
function steps<T extends { light: number; dark: number }>(base: T, own: T["light"] | Partial<T> | undefined): T {
  return merged(base, typeof own === "object" && own !== null ? own : ({ light: own } as Partial<T>));
}

/** `overrides` over `base`; an undefined value, such as an unset app setting, keeps the default. */
function merged<T extends object>(base: T, overrides: Partial<NoInfer<T>> | undefined): T {
  return { ...base, ...Object.fromEntries(Object.entries(overrides ?? {}).filter(([, value]) => value !== undefined)) };
}

/** The value that applies in one mode; `fallback` is the Revido default. */
export function inMode<T extends string | number>(value: PerMode<T>, mode: Mode, fallback: T): T {
  return typeof value === "object" ? value[mode] ?? fallback : value;
}

const HEX = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;
const PAGE_STEPS = [0, 25, 50];
const SURFACE_STEPS = [...PAGE_STEPS, 75, 100];
const DARK_PAGE_STEPS = [925, 950];
const DARK_SURFACE_STEPS = [...DARK_PAGE_STEPS, 975, 1000];
const SURFACE_NAMES: readonly SurfaceName[] = ["page", "canvas", "raised", "sunken", "brand"];
const OUTGOING_NAMES: readonly OutgoingName[] = [...SURFACE_NAMES, "brand-solid"];

/** Themes also come from JSON and app settings, where a bad value would end up as broken CSS without a word. */
function checkLook({ name, colors, radius, shadow, border, surface, frame, chat, sidebar, avatar, density, font }: Theme) {
  type Check = (path: string, value: unknown) => void;
  const refuse = (path: string, value: unknown, expected: string): never => {
    throw new Error(`Kit theme "${name}": ${path} must be ${expected}, not ${JSON.stringify(value) ?? String(value)}.`);
  };
  const amount: Check = (path, value) => {
    if (!(Number.isFinite(value) && (value as number) >= 0)) refuse(path, value, "a number of 0 or more");
  };
  const oneOf = (options: readonly unknown[]): Check => (path, value) => {
    if (!options.includes(value)) refuse(path, value, options.join(", "));
  };
  const perMode = (check: Check): Check => (path, value) => {
    if (typeof value !== "object" || value === null) return check(path, value);
    for (const [mode, each] of Object.entries(value)) {
      if (mode !== "light" && mode !== "dark") refuse(path, value, "one value or { light, dark }");
      if (each !== undefined) check(`${path}.${mode}`, each);
    }
  };
  const surfaceName = perMode(oneOf(SURFACE_NAMES));

  const mainColor: Check = (path, value) => {
    const { l, c, h } = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
    const exact = [l, c, h].every(Number.isFinite) && (l as number) >= 0 && (l as number) <= 1 && (c as number) >= 0;
    if (!exact && !(typeof value === "string" && HEX.test(value))) refuse(path, value, 'a hex color such as "#7C3AED" or { l, c, h } with l from 0 to 1');
  };
  // The name ends up in a CSS selector and a CSS comment, and an app may print that CSS inside a <style>.
  if (typeof name !== "string" || !name || /["\\<\p{Cc}]|\*\//u.test(name)) refuse("name", name, 'one line of text without ", \\, < or */');
  for (const key of ["brand", "error", "warning", "success", "info"] as const) mainColor(`colors.${key}`, colors[key]);
  const { gray } = colors;
  if (typeof gray === "string" ? !HEX.test(gray) : !Number.isFinite(gray?.hue) || !(gray.chroma >= 0)) refuse("colors.gray", gray, 'a hex color such as "#7A818D" or { hue, chroma }');
  const { categories } = colors;
  if (categories !== undefined) {
    if (!Array.isArray(categories) || categories.length > CATEGORY_COUNT) refuse("colors.categories", categories, `a list of up to ${CATEGORY_COUNT} colors`);
    // Array.from also visits holes, which forEach skips.
    Array.from(categories as unknown[]).forEach((value, index) => mainColor(`colors.categories[${index}]`, value));
  }
  for (const [key, value] of Object.entries(radius)) amount(`radius.${key}`, value);
  amount("shadow.card", shadow.card);
  perMode(amount)("shadow.hover", shadow.hover);
  perMode(amount)("shadow.control", shadow.control);
  perMode(amount)("shadow.button", shadow.button);
  for (const [key, value] of Object.entries(border)) perMode(amount)(`border.${key}`, value);
  const perModeSteps = (light: readonly number[], dark: readonly number[]): Check => (path, value) => {
    for (const [mode, each] of Object.entries(value as object)) {
      if (mode !== "light" && mode !== "dark") refuse(path, value, "one light step or { light, dark }");
      oneOf(mode === "light" ? light : dark)(`${path}.${mode}`, each);
    }
  };
  perModeSteps(PAGE_STEPS, DARK_PAGE_STEPS)("surface.page", surface.page);
  perModeSteps(SURFACE_STEPS, DARK_SURFACE_STEPS)("surface.canvas", surface.canvas);
  amount("frame.inset", frame.inset);
  amount("frame.radius", frame.radius);
  for (const key of ["surface", "incoming"] as const) surfaceName(`chat.${key}`, chat[key]);
  perMode(oneOf(OUTGOING_NAMES))("chat.outgoing", chat.outgoing);
  perMode(amount)("chat.border", chat.border);
  amount("chat.radius", chat.radius);
  surfaceName("sidebar.surface", sidebar.surface);
  perMode(oneOf(["neutral", "brand", "raised"]))("sidebar.current", sidebar.current);
  amount("sidebar.marker", sidebar.marker);
  if (sidebar.marker > 8) refuse("sidebar.marker", sidebar.marker, "8 at most, or it covers the label");
  perMode(oneOf(["neutral", "auto"]))("avatar.color", avatar.color);
  oneOf(["compact", "balanced", "comfortable"])("density", density);
  for (const key of ["sans", "mono", "features"] as const) if (typeof font[key] !== "string" || !font[key].trim()) refuse(`font.${key}`, font[key], "a text, as CSS takes it");
  oneOf(["uppercase", "sentence"])("font.labels", font.labels);
}
