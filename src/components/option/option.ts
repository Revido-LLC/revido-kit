import { createKitMessageFormatter, type KitMessages } from "../../lib/messages";
import type { ReactNode } from "react";
import type { IconTone } from "../icon/icon";
import type { IconName } from "../icon/icon-registry";
import type { StatusCategory } from "../status-icon/status-icon";

/** A semantic leading visual, shared by options, closed values and chips. */
export type OptionLeading =
  | { kind: "icon"; icon: IconName | ReactNode; tone?: IconTone }
  | { kind: "status"; category: StatusCategory; color?: string; progress?: number }
  | { kind: "avatar"; name: string; src?: string; shape?: "person" | "company" }
  | { kind: "color"; color: string }
  | { kind: "flag"; country: string }
  | { kind: "priority"; level: "none" | "low" | "medium" | "high" | "urgent" };

/** One choice or action. Its visual meaning is independent of the control. */
export interface Option {
  /** Stable identifier for option; provide it when selection, linking or accessibility needs a persistent key. */
  id: string;
  /** Accessible name for the option; provide it when the control needs a clear label. */
  label: string;
  /** Supporting description below the option title; provide it when the title needs context. */
  description?: string;
  /** Compact list-only metadata, such as a person's project or organization role. */
  meta?: string;
  /** Content placed before the main label in option; use it for an icon, avatar or other identifier. */
  leading?: OptionLeading;
  /** Keyboard shortcut displayed by option; set it when the same action also has a registered shortcut. */
  shortcut?: string;
  /** Disable interaction with the option; use it when the action is unavailable. */
  isDisabled?: boolean;
  /** Explain why the option cannot be used; provide it when disabling an available-looking action. */
  disabledReason?: string;
  /** Semantic colour treatment for the option; choose it to convey status or action intent. */
  tone?: "default" | "danger";
  /** Extra search terms for option; provide them when users may search by synonyms. */
  keywords?: string[];
}

/** A named group of options; a label is optional for untitled sections. */
export interface OptionSection {
  id: string;
  label?: string;
  options: Option[];
}

/** A workflow status keeps its hue and category-relative fill in every control. */
export function statusOption(id: string, label: string, category: StatusCategory, color?: string, progress?: number): Option {
  return { id, label, leading: { kind: "status", category, ...(color ? { color } : {}), ...(progress !== undefined ? { progress } : {}) } };
}

/** Standard priority choices, from no priority through urgent. */
export function priorityOptions(messages: KitMessages = {}): Option[] {
  const t = createKitMessageFormatter(messages);
  return (["none", "low", "medium", "high", "urgent"] as const).map((level) => ({
    id: level,
    label: ({ none: t("No priority"), low: t("Low"), medium: t("Medium"), high: t("High"), urgent: t("Urgent") })[level],
    leading: { kind: "priority", level },
  }));
}

/** Person choice with the same avatar in the list and selected value. */
export function personOption(user: { id: string; name: string; src?: string; email?: string; role?: string }): Option {
  const keywords = [user.email, user.role].filter((value): value is string => Boolean(value));
  return {
    id: user.id,
    label: user.name,
    leading: { kind: "avatar", name: user.name, ...(user.src ? { src: user.src } : {}) },
    ...(keywords.length ? { keywords } : {}),
    ...(user.role ? { meta: user.role } : {}),
  };
}
