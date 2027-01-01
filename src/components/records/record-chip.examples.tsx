"use client";
import { defineExamples } from "../../lib/examples";
import { RecordChip } from "./record-chip";
import { RecordPreview } from "./record-preview";
import type { KnownRecordType } from "./types";

const types: KnownRecordType[] = ["person", "client", "deal", "proposal", "project", "feature", "module", "task", "bug", "meeting", "doc"];
const names: Record<KnownRecordType, string> = { person: "Ana Costa", client: "Acme", deal: "Renewal", proposal: "Platform proposal", project: "Mobile app", feature: "Navigation", module: "Billing", task: "Review scope", bug: "Login fails", meeting: "Planning", doc: "Requirements" };
const preview = <RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={[{ label: "Project", value: "Harbor Web" }, { label: "Owner", value: "Ana Costa" }]} href="/features/navigation" />;

export const { meta, examples } = defineExamples({
  component: "RecordChip", category: "data-display", status: "beta", description: "An inline, read-only record tag for chat prose with an optional hover preview.",
  whenToUse: ["Name a known, available record or person inside a message."], whenNotToUse: ["Unavailable records: render the saved label as plain text.", "References while writing: use Editor with its reference sources."],
  keyboard: ["Tab focuses a linked chip.", "Focus opens its preview; Escape closes it.", "Cmd/Ctrl-click follows its page link."],
  tokens: ["background-raised", "border-subtle", "border", "primary", "background-hover", "background-active", "foreground", "foreground-tertiary", "radius-control"], related: ["RecordPreview", "HoverCard", "Editor"],
  preview: () => <p className="text-body leading-6">Review <RecordChip type="feature" displayId="HBR-WEB-1" label="Navigation" href="/features/navigation" preview={preview} /> today.</p>,
  playground: () => <p className="text-body leading-6">Review <RecordChip type="feature" displayId="HBR-WEB-1" label="Navigation" href="/features/navigation" preview={preview} /> today.</p>,
}, [
  { name: "Every record type",
  description: "Shows every record type with RecordChip. Use it for name a known, available record or person inside a message.", render: () => <div className="flex max-w-xl flex-wrap gap-2">{types.map((type) => <RecordChip key={type} type={type} label={names[type]} displayId={["person", "meeting", "doc"].includes(type) ? undefined : `ACME-${type.toUpperCase()}`} />)}</div>, code: '<RecordChip type="feature" displayId="HBR-WEB-1" label="Navigation" />' },
  { name: "Preview and loading",
  description: "Shows preview and loading with RecordChip. Use it for name a known, available record or person inside a message.", render: () => <div className="flex flex-wrap gap-2"><RecordChip type="feature" displayId="HBR-WEB-1" label="Navigation" href="/features/navigation" preview={preview} /><RecordChip type="client" label="Acme" loading /></div>, code: '<RecordChip type="feature" label="Navigation" preview={<RecordPreview type="feature" title="Navigation" />} />' },
  { name: "Long label in prose",
  description: "Shows long label in prose with RecordChip. Use it for name a known, available record or person inside a message.", render: () => <div className="flex flex-col gap-3"><p className="text-sm leading-6">Please review <RecordChip type="proposal" displayId="ACME-P2" label="A very long platform proposal and migration scope for next year" /> before Friday.</p><p className="text-base leading-7">Ana mentioned <RecordChip type="person" label="Ana Costa" /> in the meeting.</p></div>, code: '<p>Please review <RecordChip type="proposal" displayId="ACME-P2" label={proposal.title} /> before Friday.</p>' },
  { name: "Compact anatomy",
  description: "One 24px chip: semantic icon, muted tabular ID, crisp title, and a primary-tinted hover/press lift when interactive.", render: () => <div className="flex flex-wrap items-center gap-2"><RecordChip type="deal" displayId="ACME-D2" label="Renewal" href="/deals/2" /><RecordChip type="person" label="Ana Costa" /><RecordChip type="bug" displayId="ACME-B7" label="Login fails" onOpen={() => {}} /></div>, code: '<RecordChip type="deal" displayId="ACME-D2" label="Renewal" href="/deals/2" />' },
  { name: "Light and dark",
  description: "Shows light and dark with RecordChip. Use it for name a known, available record or person inside a message.", render: () => <div className="flex flex-col gap-2"><div className="rounded-card bg-background p-3 text-foreground"><RecordChip type="task" label="Review scope" /></div><div className="dark rounded-card bg-background p-3 text-foreground"><RecordChip type="task" label="Review scope" /></div></div>, code: '<RecordChip type="task" label="Review scope" />' },
]);
