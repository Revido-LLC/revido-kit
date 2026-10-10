import betterTailwind from "eslint-plugin-better-tailwindcss";

/** @typedef {{ pattern: string, message: string, fix?: string }} DesignRestriction */
/**
 * @typedef {object} KitEslintOptions
 * @property {string[]} [files] Files to lint.
 * @property {string[]} [ignores] Files to exempt from the main rules.
 * @property {string[]} [allowRawScales] Files that may use raw color scale steps.
 * @property {string} [tailwindEntry] Tailwind CSS entry point for class checks.
 * @property {string} [uiImportHint] Import path named in fix instructions.
 * @property {string} [docsHint] Where fix instructions point for token docs.
 */

/** Pattern building blocks shared with consumers that inspect the restrictions. */
export const VARIANT = "^([a-zA-Z0-9:/_\\[\\]&*>=@.-]*:)?";
export const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
export const COLOR_UTILS =
  "bg|text|border|border-[trblxy]|ring|ring-offset|divide|outline|fill|stroke|from|via|to|shadow|decoration|accent|caret|placeholder";
export const SIZE_UTILS =
  "w|h|size|min-w|min-h|max-w|max-h|p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y|top|right|bottom|left|inset|inset-x|inset-y|rounded|rounded-[a-z]{1,2}|text|leading|tracking|shadow|z";

const DEFAULT_DOCS = "the Revido Kit docs (README › Theming, tokens.json)";

/**
 * The design restrictions with fix instructions pointing at `docs`.
 * @param {string} docs
 * @returns {DesignRestriction[]}
 */
function restrictions(docs) {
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
const withoutScales = (list) => list.filter((restriction) => restriction.pattern !== SCALE_PATTERN);

/** @type {DesignRestriction[]} The restrictions as data (also used by agent tooling). */
export const designRestrictions = restrictions(DEFAULT_DOCS);

export const designRestrictionsWithoutScales = withoutScales(designRestrictions);

/**
 * Design guardrails for ESLint flat config. Class checks need the consumer's
 * Tailwind CSS entry point; import and JSX checks work without it.
 *
 * @param {KitEslintOptions} [options]
 * @returns {import("eslint").Linter.Config[]}
 */
export function kitEslint(options = {}) {
  const {
    files = ["**/*.{ts,tsx,js,jsx}"],
    ignores = [],
    allowRawScales = [],
    tailwindEntry,
    uiImportHint = "@revido-llc/kit",
    docsHint = DEFAULT_DOCS,
  } = options;
  const restrict = restrictions(docsHint);

  const base = {
    files,
    ignores,
    plugins: { "better-tailwindcss": betterTailwind },
    ...(tailwindEntry ? { settings: { "better-tailwindcss": { entryPoint: tailwindEntry } } } : {}),
    rules: {
      ...(tailwindEntry
        ? {
            "better-tailwindcss/no-restricted-classes": ["error", { restrict }],
            "better-tailwindcss/no-conflicting-classes": "error",
          }
        : {}),
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@radix-ui/*", "radix-ui"],
              message: `Import the wrapped primitive from ${uiImportHint} instead of Radix directly (it carries our tokens, z-index tiers and a11y fixes).`,
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXOpeningElement[name.name=/^(button|input|select|textarea|table)$/]",
          message: `Native form/table element. Use the matching primitive from ${uiImportHint} (Button, TextField, Select, TextArea, Table) so tokens, focus rings and sizes stay consistent.`,
        },
        {
          selector:
            "JSXOpeningElement[name.name='Loader2'] > JSXAttribute[name.name='className'] Literal[value=/animate-spin/]",
          message: `Ad-hoc spinner. Use <Spinner /> (or the Button's pending state) from ${uiImportHint}.`,
        },
        {
          selector:
            "JSXAttribute[name.name='style'] Property[key.name=/^(color|background|backgroundColor|borderColor|fill|stroke|outlineColor)$/]",
          message:
            "Inline color style. Use a semantic token class (bg-card, text-muted-foreground, …) or a CSS variable from the token set.",
        },
      ],
    },
  };

  return allowRawScales.length && tailwindEntry
    ? [
        base,
        {
          files: allowRawScales,
          plugins: { "better-tailwindcss": betterTailwind },
          rules: {
            "better-tailwindcss/no-restricted-classes": ["error", { restrict: withoutScales(restrict) }],
          },
        },
      ]
    : [base];
}
