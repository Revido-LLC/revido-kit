import type { Linter } from "eslint";
export { VARIANT, PALETTE, COLOR_UTILS, SIZE_UTILS, DEFAULT_DOCS, restrictions, withoutScales, designRestrictions, designRestrictionsWithoutScales, SYNTAX_RULES, type DesignRestriction, type SyntaxRule, type SyntaxRuleKind } from "./restrictions.js";

export interface KitEslintOptions {
  files?: string[];
  ignores?: string[];
  allowRawScales?: string[];
  tailwindEntry?: string;
  uiImportHint?: string;
  /** Where fix instructions point for token docs. */
  docsHint?: string;
}

export type KitEslintBlock = Linter.Config & {
  files: string[];
  plugins: NonNullable<Linter.Config["plugins"]>;
  rules: NonNullable<Linter.Config["rules"]>;
};

export declare function kitEslint(options?: KitEslintOptions): KitEslintBlock[];
import type { Linter } from "eslint";
