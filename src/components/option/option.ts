import { createKitMessageFormatter, type KitMessages } from "../../lib/messages";
import { isValidElement, type ReactNode } from "react";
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

/** What `leading` of a row or a chip takes: a semantic visual in the Kit's size, or an element of your own, such as an `Avatar`, in its own size. */
export type LeadingVisual = OptionLeading | ReactNode;

/** Tells a semantic visual from an element of the app. @internal */
export function isOptionLeading(leading: LeadingVisual): leading is OptionLeading {
  return typeof leading === "object" && leading !== null && !isValidElement(leading) && "kind" in leading;
}

/** One choice or action. Its visual meaning is independent of the control. */
export interface Option {
  /** Stable identifier, used for selection, links and accessibility. */
  id: string;
  /** Visible text of the option, and its accessible name. */
  label: string;
  /** Supporting line, for a label that needs context. */
  description?: string;
  /** Short extra text in lists, such as a person's role. */
  meta?: string;
  /** Icon, avatar, status or other visual before the label. */
  leading?: OptionLeading;
  /** Shows a keyboard shortcut; the app registers the shortcut itself. */
  shortcut?: string;
  /** The option cannot be chosen now. */
  isDisabled?: boolean;
  /** With `isDisabled`, why the option cannot be chosen. */
  disabledReason?: string;
  /** Colour by intent: `danger` for a destructive action. */
  tone?: "default" | "danger";
  /** Extra search terms, such as synonyms. */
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
