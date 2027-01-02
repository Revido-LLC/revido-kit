import betterTailwind from "eslint-plugin-better-tailwindcss";
import noKitRestyle from "./no-kit-restyle.js";
import noCutOffButton from "./no-cut-off-button.js";
import noMisuse from "./no-misuse.js";
import noMargin from "./no-margin.js";
import noOwnPart from "./no-own-part.js";
import { DEFAULT_DOCS, restrictions, withoutScales, SYNTAX_RULES } from "./restrictions.js";
export { VARIANT, PALETTE, COLOR_UTILS, SIZE_UTILS, DEFAULT_DOCS, restrictions, withoutScales, designRestrictions, designRestrictionsWithoutScales, SYNTAX_RULES } from "./restrictions.js";
import { DEFAULT_KIT_SOURCES } from "./restyle.js";
export { classifyClass, findRestyle, COMPONENT_ALLOWANCES, RESTYLE_HINTS, DEFAULT_KIT_SOURCES, findMargins, marginHint } from "./restyle.js";

// One plugin object for every kitEslint() block: ESLint refuses two different
// objects under the same plugin name when blocks overlap.
const revidoKitPlugin = { rules: { "no-kit-restyle": noKitRestyle, "no-kit-restyle-strict": noKitRestyle, "no-margin": noMargin, "no-cut-off-button": noCutOffButton, "no-own-part": noOwnPart, "no-misuse": noMisuse } };

/** @typedef {{ pattern: string, message: string, fix?: string }} DesignRestriction */
/**
 * @typedef {object} KitEslintOptions
 * @property {string[]} [files] Files to lint.
 * @property {string[]} [ignores] Files to exempt from the main rules.
 * @property {string[]} [allowRawScales] Files that may use raw color scale steps.
 * @property {string} [tailwindEntry] Tailwind CSS entry point for class checks.
 * @property {string} [uiImportHint] Import path named in fix instructions.
 * @property {string} [docsHint] Where fix instructions point for token docs.
 * @property {"warn" | "error" | "off"} [restyle] Severity of no-kit-restyle (default "error"); "off" does not disable strictRestyle components.
 * @property {"warn" | "error" | "off"} [margins] Severity of no-margin (default "error"): space comes from gaps and padding.
 * @property {"warn" | "error" | "off"} [cutOffButtons] Severity of no-cut-off-button (default "error"): a Button with several lines needs `height="content"`.
 * @property {"warn" | "error" | "off"} [ownParts] Severity of no-own-part (default "error"): headings, dates, status colors, confirms, people and icon sizes come from their Kit part.
 * @property {("heading" | "date" | "status" | "confirm" | "person" | "icon-size")[]} [allowOwnParts] Parts this app may write itself.
 * @property {"warn" | "error" | "off"} [misuse] Severity of no-misuse (default "error"): a field without a name, a list without an empty state, a control without its handler, a prop that does nothing.
 * @property {string[]} [strictRestyle] Kit components held to the strict restyle contract (`revido-kit/no-kit-restyle-strict`); always "error", even when restyle is "off". When you add a component to `strictRestyle`, rename its disable comments to `revido-kit/no-kit-restyle-strict`.
 * @property {string[]} [kitImportSources] Extra import sources whose components count as Kit components (for re-export shims). An entry ending in `*` is a prefix match, e.g. `"@/components/ui/*"`.
 */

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
    uiImportHint = "@revido/kit",
    docsHint = DEFAULT_DOCS,
    restyle = "error",
    margins = "error",
    cutOffButtons = "error",
    ownParts = "error",
    allowOwnParts = [],
    misuse = "error",
    strictRestyle = [],
    kitImportSources = [],
  } = options;
  const importSources = [...DEFAULT_KIT_SOURCES, ...kitImportSources];
  const restrict = restrictions(docsHint);

  const base = {
    files,
    ignores,
    plugins: {
      "better-tailwindcss": betterTailwind,
      "revido-kit": revidoKitPlugin,
    },
    ...(tailwindEntry ? { settings: { "better-tailwindcss": { entryPoint: tailwindEntry } } } : {}),
    rules: {
      "revido-kit/no-kit-restyle": restyle === "off" ? "off" : [restyle, { importSources, except: strictRestyle }],
      "revido-kit/no-margin": margins,
      "revido-kit/no-cut-off-button": cutOffButtons === "off" ? "off" : [cutOffButtons, { importSources }],
      "revido-kit/no-own-part": ownParts === "off" ? "off" : [ownParts, { importSources, except: allowOwnParts }],
      "revido-kit/no-misuse": misuse === "off" ? "off" : [misuse, { importSources }],
      ...(strictRestyle.length
        ? { "revido-kit/no-kit-restyle-strict": ["error", { importSources, only: strictRestyle }] }
        : {}),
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
              message: SYNTAX_RULES.find((rule) => rule.kind === "radix-import").message(uiImportHint),
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        ...SYNTAX_RULES.filter((rule) => rule.selector).map((rule) => ({
          selector: rule.selector,
          message: typeof rule.message === "function" ? rule.message(uiImportHint) : rule.message,
        })),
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
