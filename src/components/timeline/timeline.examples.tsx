"use client";

import { MessageSquare } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Timeline, TimelineItem, type TimelineEvent } from "./timeline";

const now = new Date("2026-10-12T12:00:00");
const events: TimelineEvent[] = [
  { id: "blocked", actor: "System", action: "Triage → QA Review · Automatic", tone: "warning", leading: { kind: "status", category: "blocked" }, createdAt: "2026-10-12T11:00:00", details: <>Blocked: 2 requirements missing <Button variant="secondary" size="xs">Video walkthrough</Button><p>Re-proposed 3×, last 1 hour ago</p><p>Rule: Dashboard layout cascade</p></> },
  { id: "comment", actor: "Ada", action: "added a comment", leading: { kind: "avatar", name: "Ada" }, createdAt: "2026-10-12T10:00:00" },
  { id: "created", actor: "Rev", action: "created this item", leading: { kind: "bot" }, createdAt: "2026-10-11T09:00:00" },
];
export const { meta, examples } = defineExamples({
  component: "Timeline", category: "data-display", status: "stable",
  description: "Compact activity events with day groups, small semantic markers, actor sentences and exact timestamps on focus or hover.",
  whenToUse: ["Status changes, audit logs and activity dialogs.", "Use TimelineItem for events interleaved with comments."],
  whenNotToUse: ["Editable conversations: use RecordCommentStream.", "Readiness gates: use Callout with Checklist."],
  keyboard: ["Tab — focus timestamps and event actions.", "Enter / Space — show more events."],
  tokens: ["foreground", "foreground-secondary", "foreground-tertiary", "border-subtle", "warning", "destructive"],
  related: ["Callout", "RecordDrawer", "StatusIcon", "Avatar"], subcomponents: ["TimelineItem"],
  preview: () => <TimelineItem as="div" event={events[1]!} now={now} />,
}, [
  { name: "Markers and tones", render: () => <Timeline items={[...events, { id: "failed", actor: "System", action: "could not save the transition", tone: "danger", leading: { kind: "icon", icon: MessageSquare }, createdAt: "2026-10-11T08:00:00" }]} now={now} />, code: '<Timeline items={events} />' },
  { name: "Collapsed history", render: () => <Timeline items={events} limit={1} now={now} />, code: '<Timeline items={events} limit={1} />' },
  { name: "Literal history", description: "Pass dated event objects directly; now defaults to the current time.", render: () => <Timeline items={[{ id: "created", actor: "Ada", action: "created this item", createdAt: "2026-10-12T10:00:00Z", leading: { kind: "avatar", name: "Ada" } }]} />, code: '<Timeline items={[{ id: "created", actor: "Ada", action: "created this item", createdAt: "2026-10-12T10:00:00Z", leading: { kind: "avatar", name: "Ada" } }]} />' },
  { name: "Literal event", description: "Use as=div when embedding an event outside a list.", render: () => <TimelineItem as="div" event={{ id: "created", actor: "Ada", action: "created this item", createdAt: "2026-10-12T10:00:00Z" }} />, code: '<TimelineItem as="div" event={{ id: "created", actor: "Ada", action: "created this item", createdAt: "2026-10-12T10:00:00Z" }} />' },
]);
