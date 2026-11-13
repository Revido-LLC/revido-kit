import betterTailwind from "eslint-plugin-better-tailwindcss";
import noKitRestyle from "./no-kit-restyle.js";
import { DEFAULT_DOCS, restrictions, withoutScales, SYNTAX_RULES } from "./restrictions.js";
export { VARIANT, PALETTE, COLOR_UTILS, SIZE_UTILS, DEFAULT_DOCS, restrictions, withoutScales, designRestrictions, designRestrictionsWithoutScales, SYNTAX_RULES } from "./restrictions.js";
export { classifyClass, findRestyle, COMPONENT_ALLOWANCES, RESTYLE_HINTS } from "./restyle.js";

const DEFAULT_KIT_SOURCES = ["@revido-llc/kit", "@revido-llc/kit/next"];

/** @typedef {{ pattern: string, message: string, fix?: string }} DesignRestriction */
/**
 * @typedef {object} KitEslintOptions
 * @property {string[]} [files] Files to lint.
 * @property {string[]} [ignores] Files to exempt from the main rules.
 * @property {string[]} [allowRawScales] Files that may use raw color scale steps.
 * @property {string} [tailwindEntry] Tailwind CSS entry point for class checks.
 * @property {string} [uiImportHint] Import path named in fix instructions.
 * @property {string} [docsHint] Where fix instructions point for token docs.
 * @property {"warn" | "error" | "off"} [restyle] Severity of no-kit-restyle (default "warn").
 * @property {string[]} [strictRestyle] Kit components held to the strict restyle contract.
 * @property {string[]} [kitImportSources] Extra import sources whose components count as Kit components.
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
    uiImportHint = "@revido-llc/kit",
    docsHint = DEFAULT_DOCS,
    restyle = "warn",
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
      "revido-kit": { rules: { "no-kit-restyle": noKitRestyle, "no-kit-restyle-strict": noKitRestyle } },
    },
    ...(tailwindEntry ? { settings: { "better-tailwindcss": { entryPoint: tailwindEntry } } } : {}),
    rules: {
      ...(restyle === "off"
        ? {
            "revido-kit/no-kit-restyle": "off",
            ...(strictRestyle.length ? { "revido-kit/no-kit-restyle-strict": "off" } : {}),
          }
        : {
            "revido-kit/no-kit-restyle": [restyle, { importSources, except: strictRestyle }],
            ...(strictRestyle.length
              ? { "revido-kit/no-kit-restyle-strict": [restyle, { importSources, only: strictRestyle }] }
              : {}),
          }),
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
