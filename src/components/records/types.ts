import { createKitMessageFormatter, type KitMessageFormatter, type KitMessageKey } from "../../lib/messages";
/** Plain record data. Field names and meanings mirror the Portal RecordSummary contract without a package dependency. */
export type RecordType = "person" | "client" | "deal" | "proposal" | "project" | "feature" | "module" | "task" | "bug" | "meeting" | "doc";
export interface RecordRef { type: RecordType; id: string }
export interface RecordSummary extends RecordRef {
  /** Canonical page link. Omit when the reader has no page to open. */
  href?: string;
  title: string;
  identifier?: string;
  /** Contact is a person record presented as a client contact. */
  typeLabel?: "Contact";
  leading: { kind: "status"; category: "todo" | "in-progress" | "done" | "cancelled" } | { kind: "avatar"; name: string; src?: string } | { kind: "icon"; icon: RecordType };
  status?: { label: string; category: string };
  context?: string;
  /** Label for context in record details; defaults to the relationship named by the record type. */
  contextLabel?: string;
  metric?: { label: string; value: string };
  fields: Array<{ key: string; label: string; value: string }>;
}
export type RecordResult = { status: "ok"; summary: RecordSummary } | { status: "unavailable" } | { status: "error" };
export interface RecordSectionData { key: string; title: string; fields?: RecordSummary["fields"]; records?: RecordSummary[]; content?: string; status?: "ok" | "error" }
export interface RecordDetail { sections: RecordSectionData[] }
export type RecordDetailResult = { status: "ok"; detail: RecordDetail } | { status: "unavailable" } | { status: "error" };
export const recordTypeNames = { person: "Person", client: "Client", deal: "Deal", proposal: "Proposal", project: "Project", feature: "Feature", module: "Module", task: "Task", bug: "Bug", meeting: "Meeting", doc: "Doc" } as const satisfies Record<RecordType, KitMessageKey>;
const contextNames = { person: "Role", client: "Main contact", deal: "Client", proposal: "Client", project: "Client", feature: "Project", module: "Project", task: "Assignee", bug: "Project", meeting: "Client", doc: "Folder" } as const satisfies Record<RecordType, KitMessageKey>;
const contextName = ({ type, typeLabel }: RecordSummary, t: KitMessageFormatter): string => {
  if (typeLabel === "Contact") return t("Client");
  return Object.hasOwn(contextNames, type) ? t(contextNames[type]) : "";
};
/** A newer server can send a type this Kit does not know yet; show it as it came instead of failing. */
export const recordTypeName = (type: RecordType, t: KitMessageFormatter): string => Object.hasOwn(recordTypeNames, type) ? t(recordTypeNames[type]) : type;
/** Readable record type. Pass `useKitMessages()` to translate the Kit's own names; `summary.typeLabel` always wins. */
export const recordTypeLabel = (summary: RecordSummary, t: KitMessageFormatter = createKitMessageFormatter()): string => summary.typeLabel ?? recordTypeName(summary.type, t);
export const recordContextLabel = (summary: RecordSummary, t: KitMessageFormatter = createKitMessageFormatter()): string => summary.contextLabel ?? contextName(summary, t);
export const recordKey = (record: RecordRef) => `${record.type}:${record.id}`;
