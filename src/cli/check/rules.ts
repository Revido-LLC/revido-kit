/** The Kit's lint rules as `revido check` counts them, one id per thing that can be wrong. */

export interface CheckFamily {
  id: string;
  label: string;
  /** What to do about it, in one line. */
  advice: string;
}

export const CHECK_FAMILIES = [
  { id: "components", label: "Kit components", advice: "Use the Kit component instead of a plain element, another library or your own spinner." },
  { id: "parts", label: "Parts written again", advice: "Use the Kit part: SectionHeading, DateText, defineStatuses, useConfirm, PersonName or Icon." },
  { id: "misuse", label: "Parts that cannot work", advice: "Give the part what it needs: a name, an empty state, its handler or the prop it waits for." },
  { id: "restyling", label: "Restyled components", advice: "Use the prop the message names; className is for placement only." },
  { id: "colors", label: "Colors", advice: "Use token classes, so the theme and dark mode apply." },
  { id: "spacing", label: "Spacing", advice: "Use the parent's gap, then padding. No margins." },
  { id: "sizes", label: "Sizes and layers", advice: "Use the size scale and the Kit's z tiers instead of values in brackets." },
  { id: "conflicts", label: "Conflicting classes", advice: "Keep one of the classes that set the same thing." },
  { id: "exceptions", label: "Exceptions without a reason", advice: "Follow the rule, or say why not: eslint-disable-next-line <rule> -- <reason>." },
] as const satisfies readonly CheckFamily[];

export type CheckFamilyId = (typeof CHECK_FAMILIES)[number]["id"];

export interface CheckRule {
  id: string;
  family: CheckFamilyId;
  /** The ESLint rules that report it; none when the check finds it itself. */
  eslint: readonly string[];
  /** How the message starts, for ESLint rules that an app can also use for itself. */
  message?: string;
  /** Its name in the `except` option of `no-own-part`. */
  part?: string;
  /** The version in which it began to find more. A baseline from before may take that in once, as for a new rule. */
  stricterSince?: string;
}

const CLASSES = ["better-tailwindcss/no-restricted-classes"];
const SYNTAX = ["no-restricted-syntax"];
const PARTS = ["revido-kit/no-own-part"];
const MISUSE = ["revido-kit/no-misuse"];

export const CHECK_RULES = [
  { id: "native-element", family: "components", eslint: SYNTAX, message: "Native form/table element." },
  { id: "other-library", family: "components", eslint: ["no-restricted-imports"], message: "Import the Kit wrapped primitive" },
  { id: "own-spinner", family: "components", eslint: SYNTAX, message: "Ad-hoc spinner." },
  { id: "cut-off-button", family: "components", eslint: ["revido-kit/no-cut-off-button"] },
  { id: "own-heading", family: "parts", eslint: PARTS, part: "heading", message: "Own heading:" },
  { id: "own-date", family: "parts", eslint: PARTS, part: "date", message: "Own date:" },
  { id: "own-status", family: "parts", eslint: PARTS, part: "status", message: "Own status color:" },
  { id: "browser-dialog", family: "parts", eslint: PARTS, part: "confirm", message: "Browser dialog:" },
  { id: "own-person", family: "parts", eslint: PARTS, part: "person", message: "Own person:" },
  { id: "own-icon-size", family: "parts", eslint: PARTS, part: "icon-size", message: "Own icon size:" },
  { id: "missing-name", family: "misuse", eslint: MISUSE, message: "No name:", stricterSince: "0.46.0" },
  { id: "missing-empty-state", family: "misuse", eslint: MISUSE, message: "No empty state:" },
  { id: "dead-control", family: "misuse", eslint: MISUSE, message: "Dead control:" },
  { id: "idle-prop", family: "misuse", eslint: MISUSE, message: "No effect:" },
  { id: "restyle", family: "restyling", eslint: ["revido-kit/no-kit-restyle", "revido-kit/no-kit-restyle-strict"] },
  { id: "palette-color", family: "colors", eslint: CLASSES, message: "Raw Tailwind palette color" },
  { id: "raw-scale", family: "colors", eslint: CLASSES, message: "Raw scale step" },
  { id: "arbitrary-color", family: "colors", eslint: CLASSES, message: "Arbitrary colour" },
  { id: "black-white", family: "colors", eslint: CLASSES, message: "Hard-coded black/white" },
  { id: "primary-as-text", family: "colors", eslint: CLASSES, message: "'text-primary' is the brand FILL colour" },
  { id: "faded-text", family: "colors", eslint: CLASSES, message: "Opacity on a text colour" },
  { id: "inline-color", family: "colors", eslint: SYNTAX, message: "Inline color style." },
  { id: "margin", family: "spacing", eslint: ["revido-kit/no-margin"] },
  { id: "arbitrary-size", family: "sizes", eslint: CLASSES, message: "Arbitrary size" },
  { id: "arbitrary-layer", family: "sizes", eslint: CLASSES, message: "Arbitrary z-index." },
  { id: "class-conflict", family: "conflicts", eslint: ["better-tailwindcss/no-conflicting-classes"] },
  { id: "silent-exception", family: "exceptions", eslint: [] },
] as const satisfies readonly CheckRule[];

export type CheckRuleId = (typeof CHECK_RULES)[number]["id"];

const RULES: readonly CheckRule[] = CHECK_RULES;

/** Every ESLint rule `revido check` runs. */
export const ESLINT_RULES: ReadonlySet<string> = new Set(RULES.flatMap((rule) => rule.eslint));

export const familyOf = (rule: string): CheckFamilyId | undefined => RULES.find(({ id }) => id === rule)?.family;

/** The Kit rule behind an ESLint message; undefined for an app's own use of a shared ESLint rule. */
export function kitRule(eslintRule: string | null, message: string): CheckRuleId | undefined {
  // `no-restricted-imports` and the class rules put the name or the class before the message.
  return RULES.find((rule) => eslintRule !== null && rule.eslint.includes(eslintRule) && (rule.message === undefined || message.includes(rule.message)))?.id as CheckRuleId | undefined;
}
