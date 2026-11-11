/**
 * Inline text style for the `textStyle` mark, in TipTap's own shape: `color`, `backgroundColor`, `fontSize` and
 * `fontFamily` attributes. Each attribute has a strict grammar, so a stored style can never load a resource, use a
 * custom property or reach outside its CSS declaration:
 *
 * - colours: `#rgb`, `#rrggbb`, and `rgb()`/`rgba()` with plain numbers. Canonical: lower-case hex or
 *   `rgb(r, g, b)` / `rgba(r, g, b, a)`.
 * - font size: `px` or `pt`, 8 to 72. Canonical: the number with a lower-case unit (`14px`, `10.5pt`).
 * - font family: up to 10 comma-separated names of ASCII letters, digits, spaces, `-` and `_`, optionally quoted, plus
 *   the generic families. Canonical: names joined by `, `, quoted only when CSS requires it.
 */
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const RGB = /^rgb(a?)\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(\d(?:\.\d{1,4})?|\.\d{1,4})\s*)?\)$/i;

/** The canonical colour, or null for anything that is not a strict literal colour. */
export function safeTextColor(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (HEX.test(raw)) return raw.toLowerCase();
  const rgb = RGB.exec(raw);
  if (!rgb) return null;
  const [, alpha, ...rest] = rgb;
  const channels = rest.slice(0, 3).map(Number);
  if (channels.some((channel) => channel > 255)) return null;
  // rgb() takes three numbers and rgba() four; browsers serialize an opaque rgba() as rgb().
  if (Boolean(alpha) !== (rest[3] !== undefined)) return null;
  if (rest[3] === undefined) return `rgb(${channels.join(", ")})`;
  const opacity = Number(rest[3]);
  return opacity > 1 ? null : `rgba(${channels.join(", ")}, ${opacity})`;
}

/** Sizes offered by formatting controls; pasted sizes may use any safe value. */
export const FONT_SIZE_PRESETS = ["10px", "12px", "14px", "16px", "18px", "24px", "32px"] as const;
const SIZE = /^(\d{1,2}(?:\.\d{1,2})?)(px|pt)$/i;

/** The canonical font size, or null unless it is 8–72 `px` or `pt`. */
export function safeFontSize(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const size = SIZE.exec(value.trim());
  if (!size) return null;
  const amount = Number(size[1]);
  return amount >= 8 && amount <= 72 ? `${amount}${size[2]!.toLowerCase()}` : null;
}

/** Families offered by formatting controls; pasted families may use any safe name. */
export const FONT_FAMILY_PRESETS = ["Arial", "Calibri", "Georgia", "Times New Roman", "Verdana"] as const;
const FAMILY = /^(?:"([\w -]+)"|'([\w -]+)'|([\w -]+))$/;
const GENERIC_FAMILIES = new Set(["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui"]);
const CSS_KEYWORDS = new Set(["inherit", "initial", "unset", "revert", "revert-layer", "default"]);
const IDENTIFIER = /^-?[A-Za-z_][\w-]*$/;

/** The canonical font family list, or null if any name is outside the safe grammar. */
export function safeFontFamily(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 200) return null;
  const parts = value.split(",");
  if (parts.length > 10) return null;
  const names: string[] = [];
  for (const part of parts) {
    const family = FAMILY.exec(part.trim());
    if (!family) return null;
    const name = (family[1] ?? family[2] ?? family[3]!).trim().replace(/\s+/g, " ");
    const quoted = family[3] === undefined;
    const lower = name.toLowerCase();
    if (!name || (!quoted && CSS_KEYWORDS.has(lower))) return null;
    if (!quoted && GENERIC_FAMILIES.has(lower)) names.push(lower);
    // A quoted generic or keyword name is a real family name, and so is any name CSS cannot read unquoted.
    else if (GENERIC_FAMILIES.has(lower) || CSS_KEYWORDS.has(lower) || !name.split(" ").every((word) => IDENTIFIER.test(word))) names.push(`"${name}"`);
    else names.push(name);
  }
  return names.join(", ");
}

/** The `textStyle` attributes, with their CSS property and grammar, in serialization order. */
export const TEXT_STYLE_PROPERTIES = {
  color: { css: "color", safe: safeTextColor },
  backgroundColor: { css: "background-color", safe: safeTextColor },
  fontSize: { css: "font-size", safe: safeFontSize },
  fontFamily: { css: "font-family", safe: safeFontFamily },
} as const;
/** A `textStyle` attribute name. */
export type TextStyleAttribute = keyof typeof TEXT_STYLE_PROPERTIES;
const entries = Object.entries(TEXT_STYLE_PROPERTIES) as [TextStyleAttribute, (typeof TEXT_STYLE_PROPERTIES)[TextStyleAttribute]][];

/** Whether `attrs` is a valid `textStyle` mark: only known attributes, each safe or null, at least one set. */
export function isValidTextStyleAttrs(attrs: unknown): boolean {
  if (typeof attrs !== "object" || attrs === null || Array.isArray(attrs)) return false;
  const values = Object.entries(attrs);
  return values.every(([key, value]) => key in TEXT_STYLE_PROPERTIES && (value == null || TEXT_STYLE_PROPERTIES[key as TextStyleAttribute].safe(value) !== null)) &&
    values.some(([, value]) => value != null);
}

/** The safe, canonical attributes of a `textStyle` mark; unsafe and unset values are left out. */
export function safeTextStyle(attrs: Record<string, unknown> | undefined): Partial<Record<TextStyleAttribute, string>> {
  const style: Partial<Record<TextStyleAttribute, string>> = {};
  for (const [key, { safe }] of entries) {
    const value = safe(attrs?.[key]);
    if (value) style[key] = value;
  }
  return style;
}

/** The CSS declarations for a `textStyle` mark; unsafe values are left out. */
export function textStyleCss(attrs: Record<string, unknown> | undefined): string {
  const style = safeTextStyle(attrs);
  return entries.filter(([key]) => style[key]).map(([key, { css }]) => `${css}: ${style[key]}`).join("; ");
}

/** The safe declarations of an inline `style` attribute, as `textStyle` attributes. */
export function textStyleFromCss(style: string | undefined): Partial<Record<TextStyleAttribute, string>> {
  const attrs: Partial<Record<TextStyleAttribute, string>> = {};
  for (const [key, { css, safe }] of entries) {
    const match = new RegExp(`(?:^|;)\\s*${css}\\s*:\\s*([^;]*)`, "i").exec(style ?? "");
    const value = safe(match?.[1]);
    if (value) attrs[key] = value;
  }
  return attrs;
}

/** The `textStyle` attributes of a legacy `<font color face>` element. Its `size` scale has no safe CSS equivalent. */
export function textStyleFromFont(attrs: { color?: string | null; face?: string | null }): Partial<Record<TextStyleAttribute, string>> {
  const color = safeTextColor(attrs.color), fontFamily = safeFontFamily(attrs.face);
  return { ...(color ? { color } : {}), ...(fontFamily ? { fontFamily } : {}) };
}
