"use client";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { RecordCard } from "./record-card";
import { RecordList } from "./record-list";
import { RecordPreview } from "./record-preview";
import { RecordProvider } from "./record-provider";
import { RecordRow } from "./record-row";
import { type RecordRef, type RecordSummary } from "./types";

const records: RecordSummary[] = [
  { type: "project", id: "p1", href: "/projects/p1", title: "Acme Mobile App", identifier: "ACME-APP", leading: { kind: "status", category: "in-progress" }, status: { label: "Active", category: "in-progress" }, context: "Acme Corp", metric: { label: "Progress", value: "62% done" }, fields: [{ key: "milestone", label: "Next milestone", value: "Beta" }, { key: "team", label: "Team size", value: "4" }] },
  { type: "deal", id: "d1", href: "/deals/d1", title: "Acme Mobile App", identifier: "ACME-D1", leading: { kind: "status", category: "done" }, status: { label: "Won", category: "done" }, context: "Acme Corp", metric: { label: "Value", value: "€12,000" }, fields: [{ key: "close", label: "Close date", value: "Nov 30, 2026" }, { key: "owner", label: "Owner", value: "Sales User" }] },
  { type: "person", id: "c1", typeLabel: "Contact", title: "Client Admin", leading: { kind: "avatar", name: "Client Admin" }, context: "Acme Corp", metric: { label: "Email", value: "client@acme.local" }, fields: [{ key: "role", label: "Role", value: "Client Admin" }] },
];
const longMeeting: RecordSummary = { type: "meeting", id: "m1", href: "/meetings/m1", title: "Quarterly planning and delivery review for the international platform migration and all related client workstreams across every team", leading: { kind: "icon", icon: "meeting" }, context: "Acme Corp · Mobile app", metric: { label: "Date", value: "Nov 13, 2026 · 60 min" }, fields: [] };
function Demo() { const [note, setNote] = useState(""); return <div className="max-w-lg flex flex-col gap-3"><RecordRow summary={records[0]!} onOpen={(record) => setNote(`Opened ${record.title}`)} /><RecordRow summary={records[2]!} onOpen={(record) => setNote(`Opened ${record.title}`)} /><RecordCard summary={records[1]!} onOpen={(record) => setNote(`Opened ${record.title}`)} />{note ? <p role="status">{note}</p> : null}</div>; }
export const { meta, examples } = defineExamples({
  component: "RecordRow", category: "data-display", status: "beta", description: "A two-line record opener with a visible type word and full accessible name.",
  whenToUse: ["Show mixed record summaries in a Rev reply or read-only record section."], whenNotToUse: ["Use ListRow for selectable work lists and KanbanCard for board lanes."],
  keyboard: ["Enter opens the record panel.", "Cmd/Ctrl+Enter follows a real page link.", "Arrow keys move through a RecordList."],
  tokens: ["background-hover", "background-active", "foreground", "foreground-secondary", "foreground-tertiary", "ring", "radius-control"], related: ["ListRow", "WorkItemRow", "KanbanCard", "RecordDrawer", "HoverCard"],
  subcomponents: ["RecordCard", "RecordList", "RecordPeek", "RecordProvider"],
  preview: () => <div className="flex w-full max-w-lg flex-col gap-1"><RecordRow summary={records[0]!} /><RecordRow summary={records[1]!} /></div>,
  playground: () => <Demo />,
}, [
  { name: "Compact rows and card",
  description: "Shows compact rows and card with RecordRow. Use it to show mixed record summaries in a Rev reply or read-only record section.", render: () => <Demo />, code: '<RecordRow summary={summary} density="compact" onOpen={openRecord} />' },
  { name: "Preview body",
  description: "Shows preview body with RecordRow. Use it to show mixed record summaries in a Rev reply or read-only record section.", render: () => <div className="w-(--popover-width-md)"><RecordPreview summary={records[1]!} /></div>, code: '<div className="w-(--popover-width-md)"><RecordPreview summary={summary} /></div>' },
  { name: "Default density rows",
  description: "Default density keeps the same full-width flex row with roomier padding; titles truncate cleanly while identifiers, status and the right-aligned metric keep their width.", render: () => <div className="flex max-w-lg flex-col"><RecordRow summary={records[0]!} density="default" onOpen={() => {}} /><RecordRow summary={longMeeting} density="default" onOpen={() => {}} /></div>, code: '<RecordRow summary={summary} density="default" onOpen={openRecord} />' },
  { name: "Long meeting title and metric",
  description: "Shows long meeting title and metric with RecordRow. Use it to show mixed record summaries in a Rev reply or read-only record section.", render: () => <div className="w-full"><RecordRow summary={longMeeting} /></div>, code: '<RecordRow summary={longMeeting} />' },
  { name: "Loaded list",
  description: "Shows loaded list with RecordRow. Use it to show mixed record summaries in a Rev reply or read-only record section.", render: () => <RecordList refs={records.map(({ type, id }) => ({ type, id }))} results={records.map((summary) => ({ status: "ok", summary }))} />, code: '<RecordList refs={refs} results={results} />' },
  { name: "Unavailable contact",
  description: "Shows unavailable contact with RecordRow. Use it to show mixed record summaries in a Rev reply or read-only record section.", render: () => <div className="max-w-sm"><RecordRow summary={records[2]!} /></div>, code: '<RecordRow summary={contactWithoutHref} />' },
]);
