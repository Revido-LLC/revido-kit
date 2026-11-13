import type { Linter } from "eslint";
export { VARIANT, PALETTE, COLOR_UTILS, SIZE_UTILS, DEFAULT_DOCS, restrictions, withoutScales, designRestrictions, designRestrictionsWithoutScales, SYNTAX_RULES, type DesignRestriction, type SyntaxRule, type SyntaxRuleKind } from "./restrictions.js";

export { classifyClass, findRestyle, COMPONENT_ALLOWANCES, RESTYLE_HINTS, type RestyleGroup } from "./restyle.js";

export interface KitEslintOptions {
  files?: string[];
  ignores?: string[];
  allowRawScales?: string[];
  tailwindEntry?: string;
  uiImportHint?: string;
  /** Where fix instructions point for token docs. */
  docsHint?: string;
  /** Severity of no-kit-restyle (default "warn"); "off" does not disable strictRestyle components. */
  restyle?: "warn" | "error" | "off";
  /** Kit components held to the strict restyle contract; always "error", even when restyle is "off". */
  strictRestyle?: string[];
  /** Extra import sources whose components count as Kit components. */
  kitImportSources?: string[];
}

export type KitEslintBlock = Linter.Config & {
  files: string[];
  plugins: NonNullable<Linter.Config["plugins"]>;
  rules: NonNullable<Linter.Config["rules"]>;
};

export declare function kitEslint(options?: KitEslintOptions): KitEslintBlock[];
import type { Linter } from "eslint";
