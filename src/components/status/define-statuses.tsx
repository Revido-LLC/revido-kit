import { chipDot, chipTone } from "../../lib/chip-styles";
import { cn } from "../../lib/cn";
import type { BadgeTone } from "../badge/badge";
import type { Option } from "../option/option";
import type { StatusCategory } from "../status-icon/status-icon";

export interface StatusDefinition {
  /** What people read: "In review". Give a function when it depends on the language. */
  label: string | (() => string);
  /** Color by meaning: `success` for done or paid, `danger` for failed or overdue. @default the category's, or `neutral` */
  tone?: BadgeTone;
  /** Step of a workflow. It adds the status glyph, and the status then reads like a work item's. */
  category?: StatusCategory;
  /** Hue of the glyph, from a workflow people can change. */
  color?: string;
  /** Position within the category, 0 to 1. */
  progress?: number;
  /** What the status means, in lists people choose from. */
  description?: string;
}

/** A status that is ready to show. */
export interface ResolvedStatus {
  value: string;
  label: string;
  tone: BadgeTone;
  category?: StatusCategory;
  color?: string;
  progress?: number;
  /** False for a value the definition does not have, such as one a newer server sends. */
  isKnown: boolean;
}

export interface StatusSet<Value extends string = string> {
  /** Every value, in the order of the definition. */
  readonly values: readonly Value[];
  /** Label, tone and category of a value. An unknown one is neutral and reads as its own words. */
  get(value: string): ResolvedStatus;
  label(value: string): string;
  /** For values from a server or an address. */
  has(value: unknown): value is Value;
  /** Choices for Select, PropertySelect and filters, with the same glyph or color. */
  options(): Array<Option & { id: Value }>;
}

const CATEGORY_TONE: Record<StatusCategory, BadgeTone> = {
  backlog: "neutral",
  todo: "neutral",
  "in-progress": "warning",
  "in-review": "primary",
  done: "success",
  cancelled: "neutral",
  blocked: "danger",
};

/** "in_review" and "inReview" as a person writes them: "In review". */
function readable(value: string): string {
  const words = value.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/[_\-\s]+/g, " ").trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * The one place that says what the statuses of something are called and how they look. Define it next to the type, then
 * show a value with `<Status of={…} value={…} />` and offer the choices with `options()`.
 */
export function defineStatuses<const Definitions extends Record<string, StatusDefinition>>(definitions: Definitions): StatusSet<Extract<keyof Definitions, string>> {
  type Value = Extract<keyof Definitions, string>;
  const values = Object.keys(definitions) as Value[];
  const has = (value: unknown): value is Value => typeof value === "string" && Object.hasOwn(definitions, value);
  const get = (value: string): ResolvedStatus => {
    if (!has(value)) return { value, label: readable(String(value ?? "")) || "—", tone: "neutral", isKnown: false };
    const { label, tone, category, color, progress }: StatusDefinition = definitions[value]!;
    return { value, label: typeof label === "function" ? label() : label, tone: tone ?? (category ? CATEGORY_TONE[category] : "neutral"), category, color, progress, isKnown: true };
  };
  return {
    values,
    get,
    has,
    label: (value) => get(value).label,
    options: () => values.map((id) => {
      const { label, tone, category, color, progress } = get(id);
      const { description }: StatusDefinition = definitions[id]!;
      return {
        id,
        label,
        ...(description ? { description } : {}),
        leading: category ? { kind: "status", category, ...(color ? { color } : {}), ...(progress === undefined ? {} : { progress }) } : { kind: "icon", icon: <span className={cn(chipDot, chipTone[tone].dot)} /> },
      };
    }),
  };
}
