"use client";

import { MessageSquare } from "lucide-react";
import { I18nProvider } from "react-aria-components";
import { defineExamples } from "../../lib/examples";
import { Amount } from "../amount/amount";
import { Button } from "../button/button";
import { Link } from "../link/link";
import { Timeline, TimelineItem, type TimelineEvent } from "./timeline";

const now = new Date("2026-10-12T12:00:00");
const events: TimelineEvent[] = [
  { id: "blocked", actor: "System", action: "Triage → QA Review · Automatic", tone: "warning", leading: { kind: "status", category: "blocked" }, createdAt: "2026-10-12T11:00:00", details: <>Blocked: 2 requirements missing <Button variant="secondary" size="xs">Video walkthrough</Button><p>Re-proposed 3×, last 1 hour ago</p><p>Rule: Dashboard layout cascade</p></> },
  { id: "comment", actor: "Nora", action: "added a comment", leading: { kind: "avatar", name: "Nora" }, createdAt: "2026-10-12T10:00:00" },
  { id: "created", actor: "Assistant", action: "created this item", leading: { kind: "bot" }, createdAt: "2026-10-11T09:00:00" },
];
const entriesNow = new Date("2026-10-12T12:00:00Z");
const entries: TimelineEvent[] = [
  { id: "l3", actor: "Nora", action: <>reached review on <Link href="#">ITEM-12</Link></>, leading: { kind: "status", category: "in-review" }, createdAt: "2026-10-12T09:10:00Z", trailing: <Amount value={6} signDisplay="exceptZero" tone="sign" unit="pts" /> },
  { id: "l2", actor: "Nora", action: <>returned <Link href="#">ITEM-9</Link> to revise</>, leading: { kind: "status", category: "in-progress" }, createdAt: "2026-10-11T15:00:00Z", trailing: <Amount value={-1.5} signDisplay="exceptZero" tone="sign" unit="pts" />, details: "Reason: client found a regression" },
  { id: "l1", actor: "System", action: "applied the monthly allowance", leading: { kind: "bot" }, createdAt: "2026-10-01T00:00:00Z", trailing: <Amount value={-5} signDisplay="exceptZero" unit="pts" /> },
];
const dutchEvents: TimelineEvent[] = [
  { id: "nl-comment", actor: "Nora", action: "heeft een opmerking geplaatst", leading: { kind: "avatar", name: "Nora" }, createdAt: "2026-10-12T10:00:00" },
  { id: "nl-created", actor: "Assistant", action: "heeft dit item aangemaakt", leading: { kind: "bot" }, createdAt: "2026-10-11T09:00:00" },
  { id: "nl-import", actor: "Assistant", action: "importeerde een record zonder datum", leading: { kind: "bot" }, createdAt: "onbekend" },
];
export const { meta, examples } = defineExamples({
  component: "Timeline", category: "data-display", status: "stable",
  description: "Compact activity events with day groups, small semantic markers, actor sentences, an optional end-aligned value per row and exact timestamps on focus or hover.",
  whenToUse: ["Status changes, audit logs and activity dialogs.", "A history where each row carries one signed value: pass trailing, plus timeZone and timeFormat=\"time\" for after-the-fact review.", "Use TimelineItem for events interleaved with comments."],
  whenNotToUse: ["Editable conversations: use RecordCommentStream.", "Readiness gates: use Callout with Checklist."],
  keyboard: ["Tab — focus timestamps and event actions.", "Enter / Space — show more events."],
  tokens: ["foreground", "foreground-secondary", "foreground-tertiary", "border-subtle", "warning", "destructive"],
  related: ["Callout", "RecordDrawer", "StatusIcon", "Avatar", "Amount"], subcomponents: ["TimelineItem"],
  preview: () => <TimelineItem as="div" event={events[1]!} now={now} />,
}, [
  { name: "Markers and tones",
  description: "Shows markers and tones with Timeline. Use it for status changes, audit logs and activity dialogs.", render: () => <Timeline items={[...events, { id: "failed", actor: "System", action: "could not save the transition", tone: "danger", leading: { kind: "icon", icon: MessageSquare }, createdAt: "2026-10-11T08:00:00" }]} now={now} />, code: '<Timeline items={events} />' },
  { name: "Collapsed history",
  description: "Shows collapsed history with Timeline. Use it for status changes, audit logs and activity dialogs.", render: () => <Timeline items={events} limit={1} now={now} />, code: '<Timeline items={events} limit={1} />' },
  { name: "Dated values per row", description: "One end-aligned value per row; day groups and times in an explicit zone.", render: () => <Timeline items={entries} limit={entries.length} now={entriesNow} timeZone="Europe/Amsterdam" timeFormat="time" />, code: '<Timeline items={entries} limit={entries.length} timeZone="Europe/Amsterdam" timeFormat="time" />' },
  {
      name: "Invoice history",
      description: "Pass plain event objects with a date; each row shows who did what and how long ago.",
      render: () => (
        <Timeline
          items={[
            { id: "paid", actor: "Harbor Studio", action: "paid the invoice", createdAt: "2026-10-14T09:30:00Z", leading: { kind: "status", category: "done" } },
            { id: "sent", actor: "Priya Nair", action: "sent the invoice", createdAt: "2026-10-12T10:00:00Z", leading: { kind: "avatar", name: "Priya Nair" } },
          ]}
        />
      ),
      code: `<Timeline
  items={[
    { id: "paid", actor: "Harbor Studio", action: "paid the invoice", createdAt: "2026-10-14T09:30:00Z", leading: { kind: "status", category: "done" } },
    { id: "sent", actor: "Priya Nair", action: "sent the invoice", createdAt: "2026-10-12T10:00:00Z", leading: { kind: "avatar", name: "Priya Nair" } },
  ]}
/>`,
    },
  {
      name: "Latest update only",
      description: "Set as to div when you show one event outside a list, such as the last change on a card.",
      render: () => (
        <TimelineItem
          as="div"
          event={{ id: "moved", actor: "Marco Silva", action: "moved this task to review", createdAt: "2026-10-12T10:00:00Z" }}
        />
      ),
      code: `<TimelineItem
  as="div"
  event={{ id: "moved", actor: "Marco Silva", action: "moved this task to review", createdAt: "2026-10-12T10:00:00Z" }}
/>`,
    },
  {
    name: "Dutch labels (nl-NL)",
    description: "Day titles and times follow the Kit locale (KitProvider locale). The strings the Kit cannot translate for you are props: pass each in your language.",
    render: () => <I18nProvider locale="nl-NL"><Timeline items={dutchEvents} limit={1} now={now} earlierLabel="Eerder" showMoreLabel={(hidden) => `Toon nog ${hidden}`} showLessLabel="Toon minder" timeUnavailableLabel="Tijd onbekend" /></I18nProvider>,
    code: `<Timeline items={events} limit={1}
  earlierLabel="Eerder"
  showMoreLabel={(hidden) => \`Toon nog \${hidden}\`}
  showLessLabel="Toon minder"
  timeUnavailableLabel="Tijd onbekend" />`,
  },
  { name: "Date and time per row", description: "Each item shows its full date and time, for logs where a row is read on its own rather than under its day heading.", render: () => <Timeline items={entries} limit={entries.length} now={entriesNow} timeZone="Europe/Amsterdam" timeFormat="dateTime" />, code: '<Timeline items={entries} limit={entries.length} timeZone="Europe/Amsterdam" timeFormat="dateTime" />' },
  { name: "24-hour clock", description: "`hourCycle` sets 12 or 24 hours for every time, also in the tooltip, when the app does not follow the language.", render: () => <Timeline items={entries} limit={entries.length} now={entriesNow} timeZone="Europe/Amsterdam" timeFormat="time" hourCycle={24} />, code: '<Timeline items={entries} limit={entries.length} timeZone="Europe/Amsterdam" timeFormat="time" hourCycle={24} />' },
]);
