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
  metric?: { label: string; value: string };
  fields: Array<{ key: string; label: string; value: string }>;
}
export type RecordResult = { status: "ok"; summary: RecordSummary } | { status: "unavailable" } | { status: "error" };
export interface RecordSectionData { key: string; title: string; fields?: RecordSummary["fields"]; records?: RecordSummary[]; content?: string; status?: "ok" | "error" }
export interface RecordDetail { sections: RecordSectionData[] }
export type RecordDetailResult = { status: "ok"; detail: RecordDetail } | { status: "unavailable" } | { status: "error" };
export const recordTypeLabel = (summary: RecordSummary): string => summary.typeLabel ?? ({ person: "Person", client: "Client", deal: "Deal", proposal: "Proposal", project: "Project", feature: "Feature", module: "Module", task: "Task", bug: "Bug", meeting: "Meeting", doc: "Doc" } as const)[summary.type];
export const recordKey = (record: RecordRef) => `${record.type}:${record.id}`;
