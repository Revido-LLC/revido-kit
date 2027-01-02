import type { Linter } from "eslint";
export { VARIANT, PALETTE, COLOR_UTILS, SIZE_UTILS, DEFAULT_DOCS, restrictions, withoutScales, designRestrictions, designRestrictionsWithoutScales, SYNTAX_RULES, type DesignRestriction, type SyntaxRule, type SyntaxRuleKind } from "./restrictions.js";

export { classifyClass, findRestyle, COMPONENT_ALLOWANCES, RESTYLE_HINTS, DEFAULT_KIT_SOURCES, findMargins, marginHint, type RestyleGroup } from "./restyle.js";

export interface KitEslintOptions {
  files?: string[];
  ignores?: string[];
  allowRawScales?: string[];
  tailwindEntry?: string;
  uiImportHint?: string;
  /** Where fix instructions point for token docs. */
  docsHint?: string;
  /** Severity of no-kit-restyle (default "error"); "off" does not disable strictRestyle components. */
  restyle?: "warn" | "error" | "off";
  /**
   * Severity of `revido-kit/no-margin` (default "error"). Space comes from the parent's `gap-*` and from padding; a margin
   * needs a `spacing-exception: <reason>` comment on its line or the line above.
   */
  margins?: "warn" | "error" | "off";
  /** Severity of `revido-kit/no-cut-off-button` (default "error"): a Button is one line high, so several lines need `height="content"`. */
  cutOffButtons?: "warn" | "error" | "off";
  /**
   * Severity of `revido-kit/no-own-part` (default "error"): headings, dates, status colors, confirms, people and icon
   * sizes come from their Kit part (SectionHeading, DateText, defineStatuses, useConfirm, PersonName, Icon).
   */
  ownParts?: "warn" | "error" | "off";
  /** Parts this app may write itself, for example `["date"]` with a calendar of its own. */
  allowOwnParts?: ("heading" | "date" | "status" | "confirm" | "person" | "icon-size")[];
  /**
   * Severity of `revido-kit/no-misuse` (default "error"): a field without a name, a list without an empty state, a
   * control without the handler that changes it, and a prop that does nothing where it stands.
   */
  misuse?: "warn" | "error" | "off";
  /**
   * Kit components held to the strict restyle contract (`revido-kit/no-kit-restyle-strict`); always "error", even when
   * restyle is "off". When you add a component to `strictRestyle`, rename its disable comments to
   * `revido-kit/no-kit-restyle-strict`.
   */
  strictRestyle?: string[];
  /** Extra import sources whose components count as Kit components (for re-export shims). An entry ending in `*` is a prefix match, e.g. `"@/components/ui/*"`. */
  kitImportSources?: string[];
}

export type KitEslintBlock = Linter.Config & {
  files: string[];
  plugins: NonNullable<Linter.Config["plugins"]>;
  rules: NonNullable<Linter.Config["rules"]>;
};

export declare function kitEslint(options?: KitEslintOptions): KitEslintBlock[];
import type { Linter } from "eslint";
