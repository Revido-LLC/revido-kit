import type { ReactNode } from "react";
import { createKitMessageFormatter, type KitMessageFormatter, type KitMessageKey } from "../../lib/messages";
/** Record types the Kit names, translates and draws by itself. */
export type KnownRecordType = "person" | "client" | "deal" | "proposal" | "project" | "feature" | "module" | "task" | "bug" | "meeting" | "doc";
/** A type the Kit knows, or one of your own such as `invoice`; describe your own in the `recordTypes` of `RecordProvider`. */
export type RecordType = KnownRecordType | (string & {});
/** How record surfaces show one type. */
export interface RecordTypeDefinition {
  /** Readable name in the singular, such as "Invoice", already in the reader's language. */
  label: string;
  /** What `context` means for this type, such as "Customer". Previews leave the context of a new type out without it. */
  contextLabel?: string;
  /** Icon of the type. Without it a new type gets the document icon and a known one keeps its own. */
  icon?: ReactNode;
}
/** Definitions by record type. An entry for a type the Kit knows replaces the Kit's name and icon. */
export type RecordTypes = Readonly<Record<string, RecordTypeDefinition>>;
/** Plain record data. Field names and meanings mirror the Portal RecordSummary contract without a package dependency. */
export interface RecordRef {
  /** `person`, `client`, `deal`, `proposal`, `project`, `feature`, `module`, `task`, `bug`, `meeting`, `doc`, or a type of your own. */
  type: RecordType;
  id: string;
}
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
const recordTypeNames = { person: "Person", client: "Client", deal: "Deal", proposal: "Proposal", project: "Project", feature: "Feature", module: "Module", task: "Task", bug: "Bug", meeting: "Meeting", doc: "Doc" } as const satisfies Record<KnownRecordType, KitMessageKey>;
const contextNames = { person: "Role", client: "Main contact", deal: "Client", proposal: "Client", project: "Client", feature: "Project", module: "Project", task: "Assignee", bug: "Project", meeting: "Client", doc: "Folder" } as const satisfies Record<KnownRecordType, KitMessageKey>;
export const isKnownRecordType = (type: RecordType): type is KnownRecordType => Object.hasOwn(recordTypeNames, type);
/** The app's definition of a type. The type is data, so a name such as `constructor` must find nothing. */
export const recordTypeDefinition = (type: RecordType, recordTypes?: RecordTypes): RecordTypeDefinition | undefined => recordTypes && Object.hasOwn(recordTypes, type) ? recordTypes[type] : undefined;
const contextName = ({ type, typeLabel }: RecordSummary, t: KitMessageFormatter, recordTypes?: RecordTypes): string => {
  if (typeLabel === "Contact") return t("Client");
  return recordTypeDefinition(type, recordTypes)?.contextLabel ?? (isKnownRecordType(type) ? t(contextNames[type]) : "");
};
/** The app's label, else the Kit's name. A type that neither knows shows as it came instead of failing. */
export const recordTypeName = (type: RecordType, t: KitMessageFormatter, recordTypes?: RecordTypes): string => recordTypeDefinition(type, recordTypes)?.label ?? (isKnownRecordType(type) ? t(recordTypeNames[type]) : type);
/** Readable record type. Pass `useKitMessages()` to translate the Kit's own names and `recordTypes` for your own; `summary.typeLabel` always wins. */
export const recordTypeLabel = (summary: RecordSummary, t: KitMessageFormatter = createKitMessageFormatter(), recordTypes?: RecordTypes): string => summary.typeLabel ?? recordTypeName(summary.type, t, recordTypes);
export const recordContextLabel = (summary: RecordSummary, t: KitMessageFormatter = createKitMessageFormatter(), recordTypes?: RecordTypes): string => summary.contextLabel ?? contextName(summary, t, recordTypes);
export const recordKey = (record: RecordRef) => `${record.type}:${record.id}`;
