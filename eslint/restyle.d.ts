export type RestyleGroup = "color" | "type" | "spacing" | "size" | "shape" | "alignment";

export interface ComponentAllowance {
  groups?: RestyleGroup[];
  /** Entries ending in `-` match by prefix; others match the base utility exactly. */
  classes?: string[];
}

export interface RestyleHint {
  component: string;
  /** Tested against the base utility (variants, `!` and `-` stripped). */
  match: RegExp;
  /** When set, the class must also classify as this group. */
  group?: RestyleGroup;
  /** `"prop"` (default): a prop suggestion, rendered "Use ….". `"note"`: a full sentence, rendered as written. */
  kind?: "prop" | "note";
  hint: string;
}

/** Import sources whose named imports are Kit components by default. */
export declare const DEFAULT_KIT_SOURCES: string[];

export declare function baseUtility(token: string): string;
export declare function classifyClass(token: string): RestyleGroup | "placement" | null;
/** The group of a class on one component: an alignment class is owned by the headings of dialogs and sheets, and placement elsewhere. */
export declare function restyleGroup(component: string, token: string, classes?: readonly string[]): RestyleGroup | "placement" | null;
export declare const COMPONENT_ALLOWANCES: Record<string, ComponentAllowance>;
export declare const RESTYLE_HINTS: RestyleHint[];
/** Classes with a prop that looks exactly the same; `isVisible` when the prop brings a little more. */
export declare const EXACT_PROPS: { component: string; class: string; prop: string; gap?: string; isVisible?: boolean }[];
export declare function findRestyle(
  component: string,
  classes: string[],
): { classes: string[]; hints: string[]; notes: string[] } | null;
/** The classes that make space with a margin (`mt-4`, `-mx-2`, `mx-auto`, `space-y-2`), in order and without doubles. */
export declare function findMargins(classes: string[]): string[];
/** What to write in place of these margins. */
export declare function marginHint(classes: string[]): string;
