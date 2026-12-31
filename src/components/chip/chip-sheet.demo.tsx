"use client";

import { Check, CircleX, Clock, Globe, Hash, Info, Package, TriangleAlert, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { AttachmentCard } from "../attachment/attachment-card";
import { AttachmentChip } from "../attachment/attachment-chip";
import { Avatar } from "../avatar/avatar";
import { Badge, BADGE_CATEGORY_TONES, BADGE_STATUS_TONES, type BadgeStatusTone } from "../badge/badge";
import { CountChip } from "../count-chip/count-chip";
import { FilterChips, type FilterField, type FilterValue } from "../filter-bar/filter-bar";
import { SectionHeading } from "../section-heading/section-heading";
import { TagField } from "../tag-field/tag-field";
import { Chip } from "./chip";

const LONG = "A very long name that does not fit in the space it is given";
const KINDS = ["Design", "Research", "Legal", "Sales", "Travel", "Garden", "Support", "Archive"];
const STATUS: Record<BadgeStatusTone, [string, LucideIcon]> = {
  neutral: ["Draft", Clock], primary: ["New", Info], success: ["Paid", Check], warning: ["Due soon", TriangleAlert], danger: ["Failed", CircleX], info: ["Sent", Info],
};
const PICTURE = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#7dd3fc"/><circle cx="17" cy="7" r="3" fill="#fde047"/><path d="M0 24 9 11l6 8 3-4 6 9z" fill="#15803d"/></svg>');
const pdf = { id: "pdf", name: "quarterly-financial-report.pdf", type: "application/pdf", size: 1258291 };
const FILES = [pdf,
  { id: "sheet", name: "budget.xlsx", type: "application/vnd.ms-excel", size: 48200 },
  { id: "doc", name: "proposal.docx", type: "application/msword", size: 90110 },
  { id: "image", name: "mountains.svg", type: "image/svg+xml", size: 812, previewUrl: PICTURE },
  { id: "other", name: "backup.zip", type: "application/zip", size: 9000000 },
];
const FIELDS: FilterField[] = [
  { id: "status", label: "Status", icon: <Clock aria-hidden />, options: [{ value: "a", label: "In progress" }, { value: "b", label: "Todo" }] },
  { id: "owner", label: "Owner", negatable: false, options: [{ value: "ada", label: "Ada Lovelace" }] },
];
const nothing = () => {};

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-3">
    <span className="text-xs text-foreground-tertiary">{label}</span>
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">{children}</div>
  </div>
);
const Family = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title} className="flex min-w-0 flex-col gap-3"><SectionHeading title={title} level={3} />{children}</section>
);

function Filters({ isDisabled }: { isDisabled?: boolean }) {
  const [value, setValue] = useState<FilterValue>({ status: { values: ["a", "b"] }, owner: { values: ["ada"] } });
  return <FilterChips fields={FIELDS} value={value} onChange={setValue} isDisabled={isDisabled} />;
}

function Choices() {
  const [on, setOn] = useState(["Weekdays"]);
  return ["Weekdays", "Weekends"].map((name) => <Chip key={name} isSelected={on.includes(name)} onPress={() => setOn(on.includes(name) ? on.filter((item) => item !== name) : [...on, name])}>{name}</Chip>);
}

const Mix = () => (
  <>
    <Badge tone="category-1">Design</Badge>
    <Badge tone="category-5" size="sm">Travel</Badge>
    <Badge tone="category-2" variant="plain" size="sm">Research</Badge>
    <Badge tone="success" size="sm" icon={<Check />}>Paid</Badge>
    <Badge size="sm">Draft</Badge>
    <Chip leading={<Avatar name="Ada Lovelace" size="sm" />} onRemove={nothing}>Ada Lovelace</Chip>
    <CountChip count={3} tone="attention" />
    <CountChip count={12} />
  </>
);

/** Every chip of the Kit in every state, built from the real parts. */
export function ChipSheet() {
  const [tags, setTags] = useState(["design", "ada@example.com"]);
  return (
    <div data-slot="chip-sheet" className="grid min-w-0 gap-8 xl:grid-cols-2">
      <Family title="Labels: what kind">
        {(["md", "sm"] as const).map((size) => (
          <Row key={size} label={size}>{BADGE_CATEGORY_TONES.map((tone, index) => <Badge key={tone} size={size} tone={tone}>{KINDS[index]}</Badge>)}</Row>
        ))}
        <Row label="No ring">{BADGE_CATEGORY_TONES.map((tone, index) => <Badge key={tone} size="sm" variant="plain" tone={tone} className="pe-2">{KINDS[index]}</Badge>)}</Row>
        <Row label="Icon">
          <Badge tone="category-1" icon={<Package />}>Parcel</Badge>
          <Badge tone="category-5" icon={<Globe />}>Abroad</Badge>
          <Badge tone="category-2" icon={<img src={PICTURE} alt="" />}>Mountains</Badge>
          <Badge size="sm" tone="category-1" icon={<Package />}>Parcel</Badge>
          <Badge size="sm" tone="category-2" icon={<img src={PICTURE} alt="" />}>Mountains</Badge>
        </Row>
        <Row label="Soft">{BADGE_CATEGORY_TONES.map((tone, index) => <Badge key={tone} variant="soft" tone={tone}>{KINDS[index]}</Badge>)}</Row>
        <Row label="Outline">{BADGE_CATEGORY_TONES.map((tone, index) => <Badge key={tone} variant="outline" tone={tone}>{KINDS[index]}</Badge>)}</Row>
      </Family>
      <Family title="Labels: what state">
        {(["md", "sm"] as const).map((size) => (
          <Row key={size} label={size}>{BADGE_STATUS_TONES.map((tone) => { const [text, Icon] = STATUS[tone]; return <Badge key={tone} size={size} tone={tone} icon={<Icon />}>{text}</Badge>; })}</Row>
        ))}
        <Row label="Text only">{BADGE_STATUS_TONES.map((tone) => <Badge key={tone} size="sm" tone={tone}>{STATUS[tone][0]}</Badge>)}</Row>
        <Row label="Counts"><CountChip count={3} tone="attention" /><CountChip count={128} tone="attention" /><CountChip count={7} /><CountChip count={42} /><CountChip count={3} size="md" tone="attention" /><CountChip count={42} size="md" /></Row>
      </Family>
      <Family title="Things: people and tags">
        <Row label="Person"><Chip leading={<Avatar name="Ada Lovelace" size="sm" />}>Ada Lovelace</Chip><Chip leading={<Avatar name="Grace Hopper" size="sm" />} onRemove={nothing}>Grace Hopper</Chip><Chip leading={<img src={PICTURE} alt="" />} onPress={nothing} onRemove={nothing}>Alan Turing</Chip></Row>
        <Row label="Tag"><Chip>design</Chip><Chip leading={<Hash />} onRemove={nothing}>design</Chip><Chip onRemove={nothing}>research</Chip></Row>
        <Row label="Selected"><Choices /><Chip isSelected onRemove={nothing} leading={<Avatar name="Ada Lovelace" size="sm" />}>Ada Lovelace</Chip></Row>
        <Row label="Error"><Chip isInvalid>ada@example</Chip><Chip isInvalid onPress={nothing} onRemove={nothing}>ada@example</Chip></Row>
        <Row label="Disabled"><Chip isDisabled onPress={nothing} onRemove={nothing} leading={<Avatar name="Ada Lovelace" size="sm" />}>Ada Lovelace</Chip><Chip isDisabled isSelected onPress={nothing}>Weekdays</Chip></Row>
        <Row label="In a field"><div className="min-w-0 flex-1"><TagField aria-label="Tags" value={tags} onChange={setTags} /></div></Row>
      </Family>
      <Family title="Things: files">
        <Row label="Draft">{FILES.map((item) => <AttachmentChip key={item.id} item={item} onRemove={nothing} />)}</Row>
        <Row label="States"><AttachmentChip item={{ ...pdf, status: "uploading", progress: 48 }} onRemove={nothing} /><AttachmentChip item={{ ...pdf, status: "error", error: "Upload failed" }} onRetry={nothing} onRemove={nothing} /></Row>
        <Row label="Sent">{FILES.slice(0, 2).map((item) => <AttachmentCard key={item.id} item={item} onOpen={nothing} />)}</Row>
      </Family>
      <Family title="Controls: filters">
        <Row label="On"><Filters /></Row>
        <Row label="Disabled"><Filters isDisabled /></Row>
      </Family>
      <Family title="On other surfaces">
        <Row label="Page"><Mix /></Row>
        <Row label="Card"><div className="flex flex-1 flex-wrap items-center gap-1.5 rounded-card border border-border bg-card p-3"><Mix /></div></Row>
        <Row label="Selected row"><div className="flex flex-1 flex-wrap items-center gap-1.5 bg-background-selected p-3"><Mix /></div></Row>
        <Row label="Hovered row"><div className="flex flex-1 flex-wrap items-center gap-1.5 bg-background-hover p-3"><Mix /></div></Row>
        <Row label="Too long"><div className="flex w-(--size-step-60) min-w-0 flex-col gap-1.5"><Badge tone="category-1">{LONG}</Badge><Badge tone="danger" size="sm" icon={<CircleX />}>{LONG}</Badge><Chip leading={<Avatar name="Ada Lovelace" size="sm" />} onRemove={nothing}>{LONG}</Chip></div></Row>
      </Family>
    </div>
  );
}
