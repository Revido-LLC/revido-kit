/** @typedef {{ pattern: string, message: string, fix?: string }} DesignRestriction */
/** Pattern building blocks shared with consumers that inspect the restrictions. */
export const VARIANT = "^([a-zA-Z0-9:/_\\[\\]&*>=@.-]*:)?";
export const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
export const COLOR_UTILS =
  "bg|text|border|border-[trblxy]|ring|ring-offset|divide|outline|fill|stroke|from|via|to|shadow|decoration|accent|caret|placeholder";
export const SIZE_UTILS =
  "w|h|size|min-w|min-h|max-w|max-h|p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y|top|right|bottom|left|inset|inset-x|inset-y|rounded|rounded-[a-z]{1,2}|text|leading|tracking|shadow|z";

export const DEFAULT_DOCS = "the Revido Kit docs (README › Theming, tokens.json)";

/**
 * The design restrictions with fix instructions pointing at `docs`.
 * @param {string} docs
 * @returns {DesignRestriction[]}
 */
export function restrictions(docs) {
  return [
    {
      pattern: `${VARIANT}(${COLOR_UTILS})-(${PALETTE})-\\d{2,3}(\\/\\d{1,3})?$`,
      message: `Raw Tailwind palette color '$2-…'. Use a semantic token class instead (bg-background, bg-card, text-foreground, text-muted-foreground, border-border, bg-primary, text-destructive, status-* tokens). See ${docs}.`,
    },
    {
      pattern: SCALE_PATTERN,
      message: `Raw scale step '$2-…'. Components use semantic tokens (bg-primary, text-destructive, bg-success-subtle, …) — scale steps don't flip in dark mode. Raw steps are allowed only in chart code. See ${docs}.`,
    },
    {
      pattern: `${VARIANT}(${COLOR_UTILS})-\\[[^\\]]*(#[0-9a-fA-F]{3,8}|(?<![a-zA-Z])(rgba?|hsla?|hwb|oklab|oklch|lab|lch|color)\\()[^\\]]*\\](\\/\\d{1,3})?$`,
      message: `Arbitrary colour '$2-[…]'. Use a semantic token class (bg-primary, text-foreground, border-border, …): hex and colour functions don't follow the theme or dark mode, and a project's brand colours belong in its theme. See ${docs}.`,
    },
    {
      pattern: `${VARIANT}(${COLOR_UTILS})-(black|white)(\\/\\d{1,3})?$`,
      message: `Hard-coded black/white breaks light/dark themes. Use a semantic token (text-foreground, bg-background, bg-card, text-primary-foreground). See ${docs}.`,
    },
    {
      pattern: `${VARIANT}text-primary(\\/\\d{1,3})?$`,
      fix: "$1text-primary-text$2",
      message: `'text-primary' is the brand FILL colour; as text it fails WCAG AA in dark mode. Use 'text-primary-text' (accent text/links, AA in both themes) — \`eslint --fix\` rewrites it. See ${docs}.`,
    },
    {
      pattern: `${VARIANT}text-(muted-foreground|foreground|foreground-secondary|foreground-tertiary|card-foreground|primary-text)\\/\\d{1,3}$`,
      message:
        "Opacity on a text colour drops it below WCAG AA. Use a text token: text-foreground-secondary, text-foreground-tertiary (faintest readable text), or text-foreground-quaternary (placeholders, disabled text, decorative icons only).",
    },
    {
      pattern: `${VARIANT}z-\\[[^\\]]+\\]$`,
      message: "Arbitrary z-index. Use the Kit overlay tiers (z-drawer, z-dialog, z-popover, z-toast …).",
    },
    {
      pattern: `${VARIANT}(${SIZE_UTILS})-\\[(?!var\\()[^\\]]*\\d(px|rem|em)[^\\]]*\\]$`,
      message: `Arbitrary size '$2-[…]'. Use the spacing/size/type scale (e.g. w-64, max-w-md, text-xs, rounded-lg) or add a named token. See ${docs}.`,
    },
  ];
}

const SCALE_PATTERN = `${VARIANT}(${COLOR_UTILS})-(brand|error|warning|success|info)-\\d{2,3}(\\/\\d{1,3})?$`;
export const withoutScales = (list) => list.filter((restriction) => restriction.pattern !== SCALE_PATTERN);

/** @type {DesignRestriction[]} The restrictions as data (also used by agent tooling). */
export const designRestrictions = restrictions(DEFAULT_DOCS);

export const designRestrictionsWithoutScales = withoutScales(designRestrictions);

/** Editor syntax rules shared with the MCP snippet validator. */
export const SYNTAX_RULES = [
  {
    id: "native-element",
    kind: "native-element",
    selector: "JSXOpeningElement[name.name=/^(button|input|select|textarea|table)$/]",
    message: (uiImportHint) => `Native form/table element. Use the matching Kit primitive (Button, TextField, Select, TextArea, Table) from ${uiImportHint} so tokens, focus rings and sizes stay consistent.`,
  },
  {
    id: "radix-import",
    kind: "radix-import",
    message: (uiImportHint) => `Import the Kit wrapped primitive from ${uiImportHint} instead of Radix directly (it carries our tokens, z-index tiers and a11y fixes).`,
  },
  {
    id: "adhoc-spinner",
    kind: "adhoc-spinner",
    selector: "JSXOpeningElement[name.name='Loader2'] > JSXAttribute[name.name='className'] Literal[value=/animate-spin/]",
    message: (uiImportHint) => `Ad-hoc spinner. Use the Kit <Spinner /> (or Button's pending state) from ${uiImportHint}.`,
  },
  {
    id: "inline-color-style",
    kind: "inline-color-style",
    selector: "JSXAttribute[name.name='style'] Property[key.name=/^(color|background|backgroundColor|borderColor|fill|stroke|outlineColor)$/]",
    message: "Inline color style. Use a semantic token class (bg-card, text-muted-foreground, …) or a CSS variable from the token set.",
  },
];
