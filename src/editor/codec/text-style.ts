/**
 * Inline text style for the `textStyle` mark, in TipTap's own shape: `color`, `backgroundColor`, `fontSize` and
 * `fontFamily` attributes, plus paragraph alignment. Each value has a strict grammar, so a stored style can never load
 * a resource, use a custom property or reach outside its CSS declaration. Safe values are normalized rather than
 * refused, so pasted email keeps as much of its look as can be shown safely:
 *
 * - colours: `#rgb`, `#rrggbb`, `rgb()`/`rgba()` with plain numbers, and CSS named colours (stored as hex).
 *   Canonical: lower-case hex or `rgb(r, g, b)` / `rgba(r, g, b, a)`.
 * - font size: `px` or `pt`, clamped to 8–72 and rounded to two decimals (`14.6667px` → `14.67px`, `7.5pt` → `8pt`).
 * - font family: up to 10 names of ASCII letters, digits, spaces, `-` and `_` (quoted names may also hold `.` and
 *   parentheses) plus the generic families. Unsafe names are left out of the list. Canonical: names joined by `, `,
 *   quoted only when CSS requires it.
 *
 * `!important` is ignored. Word/Outlook highlight (`background`, `mso-highlight`, colour values only) and the size and
 * family of the `font` shorthand are read. Shared by the server codec and the editor's paste handling, so both read
 * HTML the same way. Normalizing happens only when reading HTML: `validateRichDoc` accepts only canonical values.
 */
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const RGB = /^rgb(a?)\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(\d(?:\.\d{1,4})?|\.\d{1,4})\s*)?\)$/i;
const own = (object: object, key: string) => Object.prototype.hasOwnProperty.call(object, key);
// Ignore a trailing `!important`. Written without a regular expression: value scans stay linear on any input.
const clean = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed.toLowerCase().endsWith("important")) return trimmed;
  const bang = trimmed.slice(0, -"important".length).trimEnd();
  return bang.endsWith("!") ? bang.slice(0, -1).trim() : trimmed;
};
// Colours and sizes are short; anything longer is refused before any pattern runs.
const MAX_COLOR = 64, MAX_SIZE = 32, MAX_FAMILY_INPUT = 2000, MAX_FAMILY = 1000;

// CSS Color 4 named colours; `transparent` and `currentColor` are not literal colours.
const NAMED_COLORS: Record<string, string> = Object.fromEntries(
  ("aliceblue:f0f8ff antiquewhite:faebd7 aqua:00ffff aquamarine:7fffd4 azure:f0ffff beige:f5f5dc bisque:ffe4c4 black:000000 " +
    "blanchedalmond:ffebcd blue:0000ff blueviolet:8a2be2 brown:a52a2a burlywood:deb887 cadetblue:5f9ea0 chartreuse:7fff00 " +
    "chocolate:d2691e coral:ff7f50 cornflowerblue:6495ed cornsilk:fff8dc crimson:dc143c cyan:00ffff darkblue:00008b " +
    "darkcyan:008b8b darkgoldenrod:b8860b darkgray:a9a9a9 darkgreen:006400 darkgrey:a9a9a9 darkkhaki:bdb76b " +
    "darkmagenta:8b008b darkolivegreen:556b2f darkorange:ff8c00 darkorchid:9932cc darkred:8b0000 darksalmon:e9967a " +
    "darkseagreen:8fbc8f darkslateblue:483d8b darkslategray:2f4f4f darkslategrey:2f4f4f darkturquoise:00ced1 " +
    "darkviolet:9400d3 deeppink:ff1493 deepskyblue:00bfff dimgray:696969 dimgrey:696969 dodgerblue:1e90ff " +
    "firebrick:b22222 floralwhite:fffaf0 forestgreen:228b22 fuchsia:ff00ff gainsboro:dcdcdc ghostwhite:f8f8ff gold:ffd700 " +
    "goldenrod:daa520 gray:808080 green:008000 greenyellow:adff2f grey:808080 honeydew:f0fff0 hotpink:ff69b4 " +
    "indianred:cd5c5c indigo:4b0082 ivory:fffff0 khaki:f0e68c lavender:e6e6fa lavenderblush:fff0f5 lawngreen:7cfc00 " +
    "lemonchiffon:fffacd lightblue:add8e6 lightcoral:f08080 lightcyan:e0ffff lightgoldenrodyellow:fafad2 lightgray:d3d3d3 " +
    "lightgreen:90ee90 lightgrey:d3d3d3 lightpink:ffb6c1 lightsalmon:ffa07a lightseagreen:20b2aa lightskyblue:87cefa " +
    "lightslategray:778899 lightslategrey:778899 lightsteelblue:b0c4de lightyellow:ffffe0 lime:00ff00 limegreen:32cd32 " +
    "linen:faf0e6 magenta:ff00ff maroon:800000 mediumaquamarine:66cdaa mediumblue:0000cd mediumorchid:ba55d3 " +
    "mediumpurple:9370db mediumseagreen:3cb371 mediumslateblue:7b68ee mediumspringgreen:00fa9a mediumturquoise:48d1cc " +
    "mediumvioletred:c71585 midnightblue:191970 mintcream:f5fffa mistyrose:ffe4e1 moccasin:ffe4b5 navajowhite:ffdead " +
    "navy:000080 oldlace:fdf5e6 olive:808000 olivedrab:6b8e23 orange:ffa500 orangered:ff4500 orchid:da70d6 " +
    "palegoldenrod:eee8aa palegreen:98fb98 paleturquoise:afeeee palevioletred:db7093 papayawhip:ffefd5 peachpuff:ffdab9 " +
    "peru:cd853f pink:ffc0cb plum:dda0dd powderblue:b0e0e6 purple:800080 rebeccapurple:663399 red:ff0000 " +
    "rosybrown:bc8f8f royalblue:4169e1 saddlebrown:8b4513 salmon:fa8072 sandybrown:f4a460 seagreen:2e8b57 " +
    "seashell:fff5ee sienna:a0522d silver:c0c0c0 skyblue:87ceeb slateblue:6a5acd slategray:708090 slategrey:708090 " +
    "snow:fffafa springgreen:00ff7f steelblue:4682b4 tan:d2b48c teal:008080 thistle:d8bfd8 tomato:ff6347 " +
    "turquoise:40e0d0 violet:ee82ee wheat:f5deb3 white:ffffff whitesmoke:f5f5f5 yellow:ffff00 yellowgreen:9acd32")
    .split(" ")
    .map((entry) => entry.split(":") as [string, string]),
);
/** Every CSS named colour with its hex value. */
export const CSS_NAMED_COLORS: Readonly<Record<string, string>> = NAMED_COLORS;

/** The canonical colour, or null for anything that is not a literal or named colour. */
export function safeTextColor(value: unknown): string | null {
  if (typeof value !== "string" || value.length > MAX_COLOR) return null;
  const raw = clean(value);
  if (HEX.test(raw)) return raw.toLowerCase();
  const named = raw.toLowerCase();
  if (own(NAMED_COLORS, named)) return `#${NAMED_COLORS[named]}`;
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
const SIZE = /^(\d{1,4}(?:\.\d{1,8})?|\.\d{1,8})(px|pt)$/i;

/** The canonical font size: `px` or `pt`, clamped to 8–72 and rounded to two decimals; null for other units. */
export function safeFontSize(value: unknown): string | null {
  if (typeof value !== "string" || value.length > MAX_SIZE) return null;
  const size = SIZE.exec(clean(value));
  if (!size || !(Number(size[1]) > 0)) return null;
  const amount = Math.round(Math.min(72, Math.max(8, Number(size[1]))) * 100) / 100;
  return `${amount}${size[2]!.toLowerCase()}`;
}

/** Families offered by formatting controls; pasted families may use any safe name. */
export const FONT_FAMILY_PRESETS = ["Arial", "Calibri", "Georgia", "Times New Roman", "Verdana"] as const;
const FAMILY = /^(?:"([\w .()-]+)"|'([\w .()-]+)'|([\w -]+))$/;
const GENERIC_FAMILIES = new Set(["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui"]);
const CSS_KEYWORDS = new Set(["inherit", "initial", "unset", "revert", "revert-layer", "default"]);
const IDENTIFIER = /^-?[A-Za-z_][\w-]*$/;

/**
 * The canonical font family list with only its safe names, or null if none is safe. Names are kept while the list stays
 * within 10 names and 1,000 characters, so the result is always a canonical value itself.
 */
export function safeFontFamily(value: unknown): string | null {
  if (typeof value !== "string" || value.length > MAX_FAMILY_INPUT) return null;
  const names: string[] = [];
  for (const part of clean(value).split(",")) {
    const family = FAMILY.exec(part.trim());
    if (!family) continue;
    const name = (family[1] ?? family[2] ?? family[3]!).trim().replace(/\s+/g, " ");
    const quoted = family[3] === undefined;
    const lower = name.toLowerCase();
    if (!name || (!quoted && CSS_KEYWORDS.has(lower))) continue;
    // A quoted generic or keyword name is a real family name, and so is any name CSS cannot read unquoted.
    const canonical = !quoted && GENERIC_FAMILIES.has(lower) ? lower
      : GENERIC_FAMILIES.has(lower) || CSS_KEYWORDS.has(lower) || !name.split(" ").every((word) => IDENTIFIER.test(word)) ? `"${name}"` : name;
    if ([...names, canonical].join(", ").length > MAX_FAMILY) break;
    names.push(canonical);
    if (names.length === 10) break;
  }
  return names.length ? names.join(", ") : null;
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
/** Canonical `textStyle` attributes. */
export type TextStyleAttrs = Partial<Record<TextStyleAttribute, string>>;
const entries = Object.entries(TEXT_STYLE_PROPERTIES) as [TextStyleAttribute, (typeof TEXT_STYLE_PROPERTIES)[TextStyleAttribute]][];
/** Whether `key` is a `textStyle` attribute (an own key, never an inherited object member). */
export const isTextStyleAttribute = (key: string): key is TextStyleAttribute => own(TEXT_STYLE_PROPERTIES, key);

/**
 * Whether `attrs` is a valid stored `textStyle` mark: only known attributes, each null or already canonical (the value
 * its grammar would produce), at least one set. A server gate: it never accepts a value it would have to rewrite.
 */
export function isValidTextStyleAttrs(attrs: unknown): boolean {
  if (typeof attrs !== "object" || attrs === null || Array.isArray(attrs)) return false;
  const values = Object.entries(attrs);
  return values.every(([key, value]) => isTextStyleAttribute(key) && (value == null || TEXT_STYLE_PROPERTIES[key].safe(value) === value)) &&
    values.some(([, value]) => value != null);
}

/** The safe, canonical attributes of a `textStyle` mark; unsafe, unknown and unset values are left out. */
export function safeTextStyle(attrs: unknown): TextStyleAttrs {
  const style: TextStyleAttrs = {};
  if (typeof attrs !== "object" || attrs === null) return style;
  for (const [key, { safe }] of entries) {
    const value = own(attrs, key) ? safe((attrs as Record<string, unknown>)[key]) : null;
    if (value) style[key] = value;
  }
  return style;
}

/** The CSS declarations for a `textStyle` mark; unsafe values are left out. */
export function textStyleCss(attrs: unknown): string {
  const style = safeTextStyle(attrs);
  return entries.filter(([key]) => style[key]).map(([key, { css }]) => `${css}: ${style[key]}`).join("; ");
}

/** The raw value of a declaration in an inline `style` attribute; the last one wins, as in CSS. */
export const declaration = (style: string | null | undefined, property: string) => {
  let value: string | undefined;
  for (const match of (style ?? "").matchAll(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]*)`, "gi"))) value = match[1];
  return value;
};

// One shorthand token: a number (unambiguous grammar) with a unit, optionally followed by `/line-height`.
const SIZE_TOKEN = /^((?:\d+(?:\.\d+)?|\.\d+)[a-z%]+)(\/.*)?$/i;
/** The size and family of a `font` shorthand (`[style] [weight] size[/line-height] family`), split on whitespace. */
function fontShorthand(value: string | undefined): [string?, string?] {
  if (!value || value.length > MAX_FAMILY_INPUT) return [];
  const tokens = clean(value).split(/\s+/);
  const index = tokens.findIndex((token) => token.length <= MAX_SIZE && SIZE_TOKEN.test(token));
  if (index < 0) return [];
  let rest = tokens.slice(index + 1);
  // A line height written apart from the size: `12pt / 1.2 Arial`.
  if (!SIZE_TOKEN.exec(tokens[index]!)?.[2] && rest[0]?.startsWith("/")) rest = rest.slice(rest[0] === "/" ? 2 : 1);
  return [SIZE_TOKEN.exec(tokens[index]!)![1], rest.join(" ") || undefined];
}

/**
 * The safe declarations of an inline `style` attribute, as `textStyle` attributes. Longhands win over the `font`
 * shorthand; `background-color` wins over Word's `mso-highlight`, which wins over a `background` that is only a colour.
 */
export function textStyleFromCss(style: string | null | undefined): TextStyleAttrs {
  const attrs: TextStyleAttrs = {};
  const font = fontShorthand(declaration(style, "font"));
  const fallbacks: Partial<Record<TextStyleAttribute, (string | undefined)[]>> = {
    backgroundColor: [declaration(style, "mso-highlight"), declaration(style, "background")],
    fontSize: [font[0]],
    fontFamily: [font[1]],
  };
  for (const [key, { css, safe }] of entries) {
    const value = [declaration(style, css), ...(fallbacks[key] ?? [])].map((candidate) => safe(candidate)).find(Boolean);
    if (value) attrs[key] = value;
  }
  return attrs;
}

/** The `textStyle` attributes of a legacy `<font color face>` element. Its `size` scale has no safe CSS equivalent. */
export function textStyleFromFont(attrs: { color?: string | null; face?: string | null }): TextStyleAttrs {
  const color = safeTextColor(attrs.color), fontFamily = safeFontFamily(attrs.face);
  return { ...(color ? { color } : {}), ...(fontFamily ? { fontFamily } : {}) };
}

/** An element's own text style: its inline style, over the legacy attributes of a `<font>`. */
export function elementTextStyle(tag: string, attrs: { style?: string | null; color?: string | null; face?: string | null }): TextStyleAttrs {
  return { ...(tag.toLowerCase() === "font" ? textStyleFromFont(attrs) : {}), ...textStyleFromCss(attrs.style) };
}

/** Paragraph alignment values. */
export const TEXT_ALIGNMENTS = ["left", "center", "right", "justify"] as const;
/** An element's own alignment from its `text-align` style or legacy `align` attribute; null for anything else. */
export function elementAlignment(attrs: { style?: string | null; align?: string | null }): (typeof TEXT_ALIGNMENTS)[number] | null {
  for (const value of [declaration(attrs.style, "text-align"), attrs.align]) {
    const alignment = value == null ? "" : clean(value).toLowerCase();
    if ((TEXT_ALIGNMENTS as readonly string[]).includes(alignment)) return alignment as (typeof TEXT_ALIGNMENTS)[number];
  }
  return null;
}

/**
 * A copy of `doc` without presentation it cannot show safely: `textStyle` marks keep only their safe attributes (a mark
 * with none is removed) and an alignment outside left/center/right/justify becomes null. Display surfaces use it so a
 * stored document renders instead of failing; servers still validate with `validateRichDoc`. Returns `doc` itself when
 * nothing changes.
 */
export function dropUnsafePresentation<T>(doc: T): T {
  const seen = new WeakSet<object>();
  const visit = (value: unknown, depth: number): unknown => {
    if (typeof value !== "object" || value === null || depth > 100 || seen.has(value)) return value;
    seen.add(value);
    // Depth counts nodes, not their content arrays, matching validateRichDoc's 100 node levels; an array nested directly
    // in an array (never a valid document) counts as a level too, so malformed input cannot overflow the stack.
    if (Array.isArray(value)) {
      const next = value.map((child) => visit(child, Array.isArray(child) ? depth + 1 : depth));
      return next.some((child, index) => child !== value[index]) ? next : value;
    }
    const node = value as Record<string, unknown>;
    let changed = false;
    let marks = node.marks;
    if (Array.isArray(node.marks)) {
      const kept = node.marks.flatMap((mark: unknown) => {
        if (typeof mark !== "object" || mark === null || (mark as { type?: unknown }).type !== "textStyle") return [mark];
        if (isValidTextStyleAttrs((mark as { attrs?: unknown }).attrs)) return [mark];
        const attrs = safeTextStyle((mark as { attrs?: unknown }).attrs);
        return Object.keys(attrs).length ? [{ type: "textStyle", attrs }] : [];
      });
      if (kept.length !== node.marks.length || kept.some((mark, index) => mark !== (node.marks as unknown[])[index])) {
        marks = kept;
        changed = true;
      }
    }
    let attrs = node.attrs;
    // `textAlign` (paragraphs, cells) and `align` (TipTap's table-cell alignment) are both rendered into CSS.
    for (const key of ["textAlign", "align"]) {
      if (typeof attrs !== "object" || attrs === null || !own(attrs, key)) continue;
      const align = (attrs as Record<string, unknown>)[key];
      if (align != null && !(TEXT_ALIGNMENTS as readonly unknown[]).includes(align)) {
        attrs = { ...attrs, [key]: null };
        changed = true;
      }
    }
    const content = Array.isArray(node.content) ? visit(node.content, depth + 1) : node.content;
    if (content !== node.content) changed = true;
    if (!changed) return value;
    const { marks: _marks, ...rest } = node;
    return { ...rest, ...(attrs !== undefined ? { attrs } : {}), ...(Array.isArray(marks) && marks.length ? { marks } : {}), ...(content !== undefined ? { content } : {}) };
  };
  return visit(doc, 0) as T;
}
