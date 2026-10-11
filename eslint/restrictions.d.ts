export interface DesignRestriction {
  pattern: string;
  message: string;
  fix?: string;
}

export type SyntaxRuleKind = "native-element" | "radix-import" | "adhoc-spinner" | "inline-color-style";
export interface SyntaxRule {
  id: SyntaxRuleKind;
  kind: SyntaxRuleKind;
  selector?: string;
  message: string | ((uiImportHint: string) => string);
}

export declare const VARIANT: string;
export declare const PALETTE: string;
export declare const COLOR_UTILS: string;
export declare const SIZE_UTILS: string;
export declare const DEFAULT_DOCS: string;
export declare function restrictions(docs: string): DesignRestriction[];
export declare function withoutScales(list: DesignRestriction[]): DesignRestriction[];
export declare const designRestrictions: DesignRestriction[];
export declare const designRestrictionsWithoutScales: DesignRestriction[];
export declare const SYNTAX_RULES: SyntaxRule[];
