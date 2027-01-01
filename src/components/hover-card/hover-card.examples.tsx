"use client";
import { defineExamples } from "../../lib/examples";
import { HoverCard } from "./hover-card";
import { RecordPreview } from "../records/record-preview";
import type { RecordSummary } from "../records/types";
const summary: RecordSummary = { type: "feature", id: "f1", href: "/features/f1", title: "Performance Optimization", identifier: "WIL-APP-11", leading: { kind: "status", category: "in-progress" }, status: { label: "In review", category: "in-review" }, context: "Willow Mobile App", metric: { label: "Story points", value: "5 pts" }, fields: [{ key: "assignee", label: "Assignee", value: "Dev User" }, { key: "due", label: "Due", value: "Nov 28, 2026" }] };
export const { meta, examples } = defineExamples({ component: "HoverCard",
  samples: {
    HoverCard: `<HoverCard trigger={<Link href="/people/alex">Alex</Link>}>Designer in the web team</HoverCard>`,
  },
  category: "overlays", status: "beta", description: "A non-modal, hoverable rich preview beside a trigger.", whenToUse: ["Show a read-only record preview from a mention or row.", "Preserve rich Gantt and calendar hover content."], whenNotToUse: ["Use Popover for interactive controls and Tooltip for a short label."], keyboard: ["Focus opens the preview.", "Escape closes it without moving trigger focus."], tokens: ["popover", "border", "shadow-popover"], related: ["Popover", "RecordPreview", "Tooltip"], preview: () => <HoverCard trigger={<a href="/features/f1">Performance Optimization</a>} mention><RecordPreview summary={summary} /></HoverCard>, playground: () => <HoverCard trigger={<a href="/features/f1">Performance Optimization</a>} mention><RecordPreview summary={summary} /></HoverCard> }, [
  { name: "Mention preview",
  description: "Shows mention preview with HoverCard. Use it to show a read-only record preview from a mention or row.", render: () => <HoverCard trigger={<a href="/features/f1">Performance Optimization</a>} mention><RecordPreview summary={summary} /></HoverCard>, code: '<HoverCard trigger={<a href={href}>@Performance Optimization</a>} mention loaded={loaded}><RecordPreview summary={summary} /></HoverCard>' },
  { name: "Rich timeline hover",
  description: "Shows rich timeline hover with HoverCard. Use it to show a read-only record preview from a mention or row.", render: () => <HoverCard trigger={<button type="button">Milestone</button>}><div><strong>Release review</strong><p>Nov 28 · 2 dependent tasks</p></div></HoverCard>, code: '<HoverCard trigger={<button>Milestone</button>}><MilestoneDetails /></HoverCard>' },
]);
