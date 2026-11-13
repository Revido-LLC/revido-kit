export type RestyleGroup = "color" | "type" | "spacing" | "size" | "shape";

export interface ComponentAllowance {
  groups?: RestyleGroup[];
  /** Entries ending in `-` match by prefix; others match the base utility exactly. */
  classes?: string[];
}

export interface RestyleHint {
  component: string;
  /** Tested against the base utility (variants, `!` and `-` stripped). */
  match: RegExp;
  hint: string;
}

export declare function baseUtility(token: string): string;
export declare function classifyClass(token: string): RestyleGroup | "placement" | null;
export declare const COMPONENT_ALLOWANCES: Record<string, ComponentAllowance>;
export declare const RESTYLE_HINTS: RestyleHint[];
export declare function findRestyle(
  component: string,
  classes: string[],
): { classes: string[]; hints: string[] } | null;
