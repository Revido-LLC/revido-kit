"use client";
import { CalendarPlus, Receipt, Send, Stethoscope } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { RecordCard } from "./record-card";
import { RecordChip } from "./record-chip";
import { RecordList } from "./record-list";
import { RecordPreview } from "./record-preview";
import { RecordProvider } from "./record-provider";
import { RecordRow } from "./record-row";
import type { RecordSummary, RecordTypes } from "./types";

const records: RecordSummary[] = [
  { type: "project", id: "p1", href: "/projects/p1", title: "Willow Mobile App", identifier: "WIL-APP", leading: { kind: "status", category: "in-progress" }, status: { label: "Active", category: "in-progress" }, context: "Willow Clinic", metric: { label: "Progress", value: "62% done" }, fields: [{ key: "milestone", label: "Next milestone", value: "Beta" }, { key: "team", label: "Team size", value: "4" }] },
  { type: "deal", id: "d1", href: "/deals/d1", title: "Willow Mobile App", identifier: "WIL-D1", leading: { kind: "status", category: "done" }, status: { label: "Won", category: "done" }, context: "Willow Clinic", metric: { label: "Value", value: "€12,000" }, fields: [{ key: "close", label: "Close date", value: "Nov 30, 2026" }, { key: "owner", label: "Owner", value: "Sales User" }] },
  { type: "person", id: "c1", typeLabel: "Contact", title: "Client Admin", leading: { kind: "avatar", name: "Client Admin" }, context: "Willow Clinic", metric: { label: "Email", value: "client@willow.example" }, fields: [{ key: "role", label: "Role", value: "Client Admin" }] },
];
const longMeeting: RecordSummary = { type: "meeting", id: "m1", href: "/meetings/m1", title: "Quarterly planning and delivery review for the international platform migration and all related client workstreams across every team", leading: { kind: "icon", icon: "meeting" }, context: "Willow Clinic · Mobile app", metric: { label: "Date", value: "Nov 13, 2026 · 60 min" }, fields: [] };
function Demo() { const [note, setNote] = useState(""); return <div className="max-w-lg flex flex-col gap-3"><RecordRow summary={records[0]!} onOpen={(record) => setNote(`Opened ${record.title}`)} /><RecordRow summary={records[2]!} onOpen={(record) => setNote(`Opened ${record.title}`)} /><RecordCard summary={records[1]!} onOpen={(record) => setNote(`Opened ${record.title}`)} />{note ? <p role="status">{note}</p> : null}</div>; }
const recordTypes: RecordTypes = {
  invoice: { label: "Invoice", contextLabel: "Customer", icon: <Receipt /> },
  patient: { label: "Patient", contextLabel: "Practice", icon: <Stethoscope /> },
};
const ownRecords: RecordSummary[] = [
  { type: "invoice", id: "i1", title: "Website redesign, second part", identifier: "INV-204", leading: { kind: "icon", icon: "invoice" }, status: { label: "Overdue", category: "in-progress" }, context: "Harbor Studio", metric: { label: "Total", value: "€4,200" }, fields: [{ key: "due", label: "Due", value: "Dec 1, 2026" }] },
  { type: "patient", id: "n1", title: "Noor Haddad", identifier: "PT-1093", leading: { kind: "avatar", name: "Noor Haddad" }, context: "Harbor Clinic", metric: { label: "Next visit", value: "Jan 12, 2027" }, fields: [{ key: "doctor", label: "Doctor", value: "Dr. Lena Vos" }] },
];
function OwnTypes() {
  const [note, setNote] = useState("");
  return <RecordProvider
    recordTypes={recordTypes}
    actions={(record) => record.type === "invoice"
      ? [{ id: "remind", label: "Send reminder", icon: <Send />, onAction: () => setNote(`Reminder sent for ${record.identifier}`) }]
      : [{ id: "visit", label: "Plan a visit", icon: <CalendarPlus />, onAction: () => setNote(`Visit planned for ${record.title}`) }]}
    loadSummaries={async (refs) => refs.map(({ id }) => { const summary = ownRecords.find((record) => record.id === id); return summary ? { status: "ok", summary } : { status: "unavailable" }; })}
    loadDetail={async ({ id }) => ({ status: "ok", detail: { sections: [{ key: "about", title: "About", fields: ownRecords.find((record) => record.id === id)?.fields }] } })}
  >
    <div className="flex w-full max-w-lg flex-col gap-3">
      <RecordList refs={ownRecords.map(({ type, id }) => ({ type, id }))} />
      <p className="px-3 text-body leading-6">See <RecordChip type="invoice" displayId="INV-204" label="Website redesign" preview={<RecordPreview summary={ownRecords[0]!} />} /> first.</p>
      {note ? <p role="status" className="px-3 text-xs">{note}</p> : null}
    </div>
  </RecordProvider>;
}
export const { meta, examples } = defineExamples({
  component: "RecordRow",
  samples: {
    RecordRow: `<RecordRow summary={{ type: "project", id: "p1", title: "Website redesign", identifier: "WEB-1", leading: { kind: "status", category: "in-progress" }, status: { label: "In progress", category: "in-progress" }, fields: [] }} />`,
    RecordCard: `<RecordCard summary={{ type: "project", id: "p1", title: "Website redesign", identifier: "WEB-1", leading: { kind: "status", category: "in-progress" }, status: { label: "In progress", category: "in-progress" }, fields: [] }} />`,
    RecordList: `<RecordList refs={[{ type: "project", id: "p1" }]} results={[{ status: "ok", summary: { type: "project", id: "p1", title: "Website redesign", identifier: "WEB-1", leading: { kind: "status", category: "in-progress" }, status: { label: "In progress", category: "in-progress" }, fields: [] } }]} />`,
    RecordPeek: `const summary: RecordSummary = { type: "project", id: "p1", title: "Website redesign", leading: { kind: "status", category: "todo" }, fields: [] };
const [open, setOpen] = useState<RecordSummary | null>(summary);

<RecordPeek summary={open} loadDetail={async () => ({ status: "ok", detail: { sections: [] } })} onClose={() => setOpen(null)} />`,
    RecordProvider: `const summary: RecordSummary = { type: "project", id: "p1", title: "Website redesign", leading: { kind: "status", category: "todo" }, fields: [] };

<RecordProvider
  loadSummaries={async (refs) => refs.map(() => ({ status: "ok", summary }))}
  loadDetail={async () => ({ status: "ok", detail: { sections: [] } })}
>
  <RecordList refs={[{ type: "project", id: "p1" }]} />
</RecordProvider>`,
  }, category: "data-display", status: "beta", description: "A two-line record opener with a visible type word and full accessible name.",
  whenToUse: ["Show mixed record summaries in an assistant reply or read-only record section.", "Show records of your own types, such as invoices or patients: name them in `recordTypes` of RecordProvider."], whenNotToUse: ["Use ListRow for selectable work lists and KanbanCard for board lanes."],
  keyboard: ["Enter opens the record panel.", "Cmd/Ctrl+Enter follows a real page link.", "Arrow keys move through a RecordList."],
  tokens: ["background-hover", "background-active", "foreground", "foreground-secondary", "foreground-tertiary", "ring", "radius-control"], related: ["ListRow", "WorkItemRow", "KanbanCard", "RecordDrawer", "HoverCard"],
  subcomponents: ["RecordCard", "RecordList", "RecordPeek", "RecordProvider"],
  preview: () => <div className="flex w-full max-w-lg flex-col gap-1"><RecordRow summary={records[0]!} /><RecordRow summary={records[1]!} /></div>,
  playground: () => <Demo />,
}, [
  { name: "Compact rows and card",
  description: "Shows compact rows and card with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section.", render: () => <Demo />, code: '<RecordRow summary={summary} density="compact" onOpen={openRecord} />' },
  { name: "Preview body",
  description: "Shows preview body with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section.", render: () => <div className="w-(--popover-width-md) max-w-full"><RecordPreview summary={records[1]!} /></div>, code: '<div className="w-(--popover-width-md) max-w-full"><RecordPreview summary={summary} /></div>' },
  { name: "Default density rows",
  description: "Default density keeps the same full-width flex row with roomier padding; titles truncate cleanly while identifiers, status and the right-aligned metric keep their width.", render: () => <div className="flex max-w-lg flex-col"><RecordRow summary={records[0]!} density="default" onOpen={() => {}} /><RecordRow summary={longMeeting} density="default" onOpen={() => {}} /></div>, code: '<RecordRow summary={summary} density="default" onOpen={openRecord} />' },
  { name: "Long meeting title and metric",
  description: "Shows long meeting title and metric with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section.", render: () => <div className="w-full"><RecordRow summary={longMeeting} /></div>, code: '<RecordRow summary={longMeeting} />' },
  { name: "Loaded list",
  description: "Shows loaded list with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section.", render: () => <RecordList refs={records.map(({ type, id }) => ({ type, id }))} results={records.map((summary) => ({ status: "ok", summary }))} />, code: '<RecordList refs={refs} results={results} />' },
  { name: "Unavailable contact",
  description: "Shows unavailable contact with RecordRow. Use it to show mixed record summaries in an assistant reply or read-only record section.", render: () => <div className="max-w-sm"><RecordRow summary={records[2]!} /></div>, code: '<RecordRow summary={contactWithoutHref} />' },
  { name: "Your own record types",
  description: "Any app can use record surfaces: `recordTypes` gives invoices and patients their name, context label and icon in rows, cards, chips, previews and the panel, and `actions` adds what a reader can do with the open record.", render: () => <OwnTypes />, code: `const recordTypes = {
  invoice: { label: "Invoice", contextLabel: "Customer", icon: <Receipt /> },
  patient: { label: "Patient", contextLabel: "Practice", icon: <Stethoscope /> },
};

<RecordProvider
  recordTypes={recordTypes}
  actions={(record) => record.type === "invoice"
    ? [{ id: "remind", label: "Send reminder", icon: <Send />, onAction: () => sendReminder(record.id) }]
    : []}
  loadSummaries={loadSummaries}
  loadDetail={loadDetail}
>
  <RecordList refs={[{ type: "invoice", id: "i1" }, { type: "patient", id: "n1" }]} />
</RecordProvider>` },
]);
