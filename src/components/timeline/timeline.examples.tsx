"use client";

import { MessageSquare } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Amount } from "../amount/amount";
import { Button } from "../button/button";
import { Link } from "../link/link";
import { Timeline, TimelineItem, type TimelineEvent } from "./timeline";

const now = new Date("2026-10-12T12:00:00");
const events: TimelineEvent[] = [
  { id: "blocked", actor: "System", action: "Triage → QA Review · Automatic", tone: "warning", leading: { kind: "status", category: "blocked" }, createdAt: "2026-10-12T11:00:00", details: <>Blocked: 2 requirements missing <Button variant="secondary" size="xs">Video walkthrough</Button><p>Re-proposed 3×, last 1 hour ago</p><p>Rule: Dashboard layout cascade</p></> },
  { id: "comment", actor: "Ada", action: "added a comment", leading: { kind: "avatar", name: "Ada" }, createdAt: "2026-10-12T10:00:00" },
  { id: "created", actor: "Rev", action: "created this item", leading: { kind: "bot" }, createdAt: "2026-10-11T09:00:00" },
];
const ledgerNow = new Date("2026-10-12T12:00:00Z");
const ledger: TimelineEvent[] = [
  { id: "l3", actor: "Ada", action: <>reached review on <Link href="#">ITEM-12</Link></>, leading: { kind: "status", category: "in-review" }, createdAt: "2026-10-12T09:10:00Z", trailing: <Amount value={6} signDisplay="exceptZero" tone="sign" unit="pts" /> },
  { id: "l2", actor: "Ada", action: <>returned <Link href="#">ITEM-9</Link> to revise</>, leading: { kind: "status", category: "in-progress" }, createdAt: "2026-10-11T15:00:00Z", trailing: <Amount value={-1.5} signDisplay="exceptZero" tone="sign" unit="pts" />, details: "Reason: client found a regression" },
  { id: "l1", actor: "System", action: "applied the monthly allowance", leading: { kind: "bot" }, createdAt: "2026-10-01T00:00:00Z", trailing: <Amount value={-5} signDisplay="exceptZero" unit="pts" /> },
];
export const { meta, examples } = defineExamples({
  component: "Timeline", category: "data-display", status: "stable",
  description: "Compact activity events with day groups, small semantic markers, actor sentences, an optional right-aligned value per row and exact timestamps on focus or hover.",
  whenToUse: ["Status changes, audit logs and activity dialogs.", "A history where each row carries one signed value: pass trailing, plus timeZone and timeFormat=\"time\" for after-the-fact review.", "Use TimelineItem for events interleaved with comments."],
  whenNotToUse: ["Editable conversations: use RecordCommentStream.", "Readiness gates: use Callout with Checklist."],
  keyboard: ["Tab — focus timestamps and event actions.", "Enter / Space — show more events."],
  tokens: ["foreground", "foreground-secondary", "foreground-tertiary", "border-subtle", "warning", "destructive"],
  related: ["Callout", "RecordDrawer", "StatusIcon", "Avatar", "Amount"], subcomponents: ["TimelineItem"],
  preview: () => <TimelineItem as="div" event={events[1]!} now={now} />,
}, [
  { name: "Markers and tones", render: () => <Timeline items={[...events, { id: "failed", actor: "System", action: "could not save the transition", tone: "danger", leading: { kind: "icon", icon: MessageSquare }, createdAt: "2026-10-11T08:00:00" }]} now={now} />, code: '<Timeline items={events} />' },
  { name: "Collapsed history", render: () => <Timeline items={events} limit={1} now={now} />, code: '<Timeline items={events} limit={1} />' },
  { name: "Ledger with trailing values", description: "One right-aligned value per row; day groups and times in an explicit zone.", render: () => <Timeline items={ledger} limit={ledger.length} now={ledgerNow} timeZone="Europe/Amsterdam" timeFormat="time" />, code: '<Timeline items={entries} limit={entries.length} timeZone="Europe/Amsterdam" timeFormat="time" />' },
  { name: "Literal history", description: "Pass dated event objects directly; now defaults to the current time.", render: () => <Timeline items={[{ id: "created", actor: "Ada", action: "created this item", createdAt: "2026-10-12T10:00:00Z", leading: { kind: "avatar", name: "Ada" } }]} />, code: '<Timeline items={[{ id: "created", actor: "Ada", action: "created this item", createdAt: "2026-10-12T10:00:00Z", leading: { kind: "avatar", name: "Ada" } }]} />' },
  { name: "Literal event", description: "Use as=div when embedding an event outside a list.", render: () => <TimelineItem as="div" event={{ id: "created", actor: "Ada", action: "created this item", createdAt: "2026-10-12T10:00:00Z" }} />, code: '<TimelineItem as="div" event={{ id: "created", actor: "Ada", action: "created this item", createdAt: "2026-10-12T10:00:00Z" }} />' },
]);
