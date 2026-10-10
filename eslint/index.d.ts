export interface DesignRestriction {
  pattern: string;
  message: string;
  fix?: string;
}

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

export declare const VARIANT: string;
export declare const PALETTE: string;
export declare const COLOR_UTILS: string;
export declare const SIZE_UTILS: string;
export declare const designRestrictions: DesignRestriction[];
export declare const designRestrictionsWithoutScales: DesignRestriction[];
export declare function kitEslint(options?: KitEslintOptions): KitEslintBlock[];
import type { Linter } from "eslint";
