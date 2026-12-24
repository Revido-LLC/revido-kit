"use client";

import { Bug, CalendarDays, Check, CircleDot, Copy, ExternalLink, MessageSquare, Paperclip, Plus, Trash2 } from "lucide-react";
import React, { useEffect, useRef, useState, type MutableRefObject } from "react";
import { defineExamples } from "../../lib/examples";
import { AlertDialog } from "../alert-dialog/alert-dialog";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Breadcrumbs } from "../breadcrumbs/breadcrumbs";
import { Button } from "../button/button";
import { EditableTitle } from "../editable-title/editable-title";
import { EmptyState } from "../empty-state/empty-state";
import { Link } from "../link/link";
import { ListRowButton } from "../list-view/list-row-button";
import { ListRow, ListView } from "../list-view/list-view";
import { personOption, priorityOptions, statusOption } from "../option/option";
import { ProgressPill } from "../progress-pill/progress-pill";
import { PropertyField, PropertyGrid } from "../property/property-field";
import { PropertySelect, type PropertyOption } from "../property/property-select";
import { PropertyValue } from "../property/property-value";
import { PropertyLink } from "../property/property-link";
import { StatGroup } from "../stat-group/stat-group";
import { Switch } from "../switch/switch";
import { EditorComposer } from "../../editor/composer";
import { fromMarkdown } from "../../editor/codec/from-markdown";
import { CommentVisibilityBadge } from "./comment-visibility-badge";
import { RecordCommentStream, type StreamItem } from "./record-comments-layout";
import { RecordDrawer, RecordPropertyBarEnd, useRecordPendingEdits, type RecordDrawerProps } from "./record-drawer";
import { RecordFooter } from "./record-footer";
import { RecordDecisionBar } from "./record-actions";
import { RecordSection } from "./record-section";

const RECORDS = [
  { id: "ACME-42", title: "Review client portal permissions and the onboarding experience", status: "in_progress", priority: "high", assignee: "ada", due: "oct16", progress: 67, description: "Make the first visit feel effortless. Clients should see their projects, understand what needs their input, and know exactly who to contact.", tasks: ["Audit client and team permissions", "Review the first-login experience", "Validate invitations on mobile"] },
  { id: "ACME-43", title: "Design the invitation and first-login flow", status: "todo", priority: "medium", assignee: "grace", due: "oct19", progress: 33, description: "Create a clear path from the invitation email to the first project. Keep the copy personal and explain what happens next.", tasks: ["Draft invitation copy", "Design the welcome checklist", "Test expired invitations"] },
  { id: "ACME-44", title: "Ship the project overview and launch checklist", status: "done", priority: "medium", assignee: "ada", due: "oct23", progress: 100, description: "Give clients one place to follow milestones, review deliverables, and approve the work that is ready for launch.", tasks: ["Review milestone summaries", "Verify shared project links", "Publish the launch checklist"] },
];
const STATUS = [statusOption("todo", "Not started", "todo"), statusOption("in_progress", "In progress", "in-progress"), statusOption("done", "Done", "done")];
const PRIORITY = priorityOptions();
const PEOPLE = [personOption({ id: "ada", name: "Ada Lovelace" }), personOption({ id: "grace", name: "Grace Hopper" }), personOption({ id: "ana", name: "Ana Costa" })];
const DATES: PropertyOption[] = [{ id: "oct16", label: "Oct 16", leading: { kind: "icon", icon: <CalendarDays /> } }, { id: "oct19", label: "Oct 19", leading: { kind: "icon", icon: <CalendarDays /> } }, { id: "oct23", label: "Oct 23", leading: { kind: "icon", icon: <CalendarDays /> } }];
type LeaveGuard = (action: () => void) => Promise<void>;

function FixtureTitle({ value, onCommit, create, readOnly, guardRef }: { value: string; onCommit: (title: string) => void; create: boolean; readOnly: boolean; guardRef: MutableRefObject<LeaveGuard | null> }) {
  const [draft, setDraft] = useState(value);
  const { register, requestLeave } = useRecordPendingEdits();
  useEffect(() => { guardRef.current = requestLeave; return () => { guardRef.current = null; }; }, [guardRef, requestLeave]);
  useEffect(() => {
    if (readOnly || create || draft === value) return;
    return register("fixture-title", async () => onCommit(draft));
  }, [create, draft, onCommit, readOnly, register, value]);
  return <EditableTitle mode={create ? "input" : "clickToEdit"} value={draft} onChange={(next) => { setDraft(next); if (create) onCommit(next); }} onBlur={() => { if (!readOnly) onCommit(draft); }} disabled={readOnly} autoFocus={create} placeholder="Name your feature…" aria-label={create ? "Record title" : "Edit record title"}
    // eslint-disable-next-line revido-kit/no-kit-restyle -- a record title shows in full in the drawer; EditableTitle has no unclamped option
    className="w-full max-w-xl field-sizing-content line-clamp-none" />;
}

function FixtureComment({ name, date, children, internal }: { name: string; date: string; children: string; internal?: boolean }) {
  return <article className="flex gap-2">
    <Avatar name={name} size="sm" className="shrink-0" />
    <div className="min-w-0 flex-1 flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"><span className="font-medium text-foreground">{name}</span><time className="text-foreground-tertiary">{date}</time><CommentVisibilityBadge isInternal={Boolean(internal)} /></div>
      <p className="text-body leading-relaxed text-foreground-secondary">{children}</p>
    </div>
  </article>;
}

function FixtureVisibility() {
  const [internal, setInternal] = useState(true);
  return <div className="flex items-center gap-2"><CommentVisibilityBadge isInternal={internal} onPress={() => setInternal(!internal)} /><CommentVisibilityBadge isInternal inherited /></div>;
}

function FixtureComposer({ onSend, readOnly }: { onSend: (comment: string, internal: boolean) => void; readOnly: boolean }) {
  const [draft, setDraft] = useState("");
  const [internal, setInternal] = useState(false);
  const send = () => { if (draft.trim() && !readOnly) { onSend(draft.trim(), internal); setDraft(""); } };
  return <EditorComposer size="compact" aria-label="Comment" placeholder={readOnly ? "Comments are shared with your project team" : "Write a comment…"} value={fromMarkdown(draft)} onChange={({ markdown }) => setDraft(markdown)} readOnly={readOnly} onSubmit={send} sendAction={{ onPress: send, isDisabled: readOnly || !draft.trim() }} footer={{ left: !readOnly ? <>
    <CommentVisibilityBadge isInternal={internal} onPress={() => setInternal(!internal)} />
    <Button variant="ghost" size="icon-xs" aria-label="Attach file" onPress={() => setDraft((value) => `${value}${value ? "\n" : ""}Attachment: portal-review.pdf`)}><Paperclip /></Button>
    <span className="text-xs text-foreground-tertiary">Use @ to mention</span>
  </> : undefined }} />;
}

/** Shared, local fixture preview for the Kit component page and the ERP design hub. */
export function RecordDrawerShowcase({ size = "record", mode = "view", withRail = true, withComments = true, readOnly = false, openerLabel = "Open details" }: { size?: RecordDrawerProps["size"]; mode?: RecordDrawerProps["mode"]; withRail?: boolean; withComments?: boolean; readOnly?: boolean; openerLabel?: string }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [properties, setProperties] = useState<Record<string, Record<string, string | null>>>({});
  const [newTitle, setNewTitle] = useState("");
  const [feedback, setFeedback] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [newTasks, setNewTasks] = useState<Record<string, string[]>>({});
  const [bugs, setBugs] = useState<Record<string, boolean>>({});
  const [posted, setPosted] = useState<Record<string, { body: string; internal: boolean }[]>>({});
  const guard = useRef<LeaveGuard | null>(null);
  const record = RECORDS[index]!;
  const create = mode === "create" && !readOnly;
  const recordKey = create ? "draft" : record.id;
  const title = create ? newTitle : (titles[record.id] ?? record.title);
  const disabledReason = readOnly ? "Only the project team can change properties" : undefined;
  const property = (key: "status" | "priority" | "assignee" | "due") => properties[recordKey]?.[key] ?? (create && key === "status" ? "todo" : record[key]);
  const change = (key: string, value: string | null) => setProperties((previous) => ({ ...previous, [recordKey]: { ...previous[recordKey], [key]: value } }));
  const tasks = [...(create ? [] : record.tasks), ...(newTasks[recordKey] ?? [])];
  const addTask = () => setNewTasks((previous) => ({ ...previous, [recordKey]: [...(previous[recordKey] ?? []), "Confirm the launch checklist"] }));
  const addBug = () => setBugs((previous) => ({ ...previous, [recordKey]: true }));
  const jumpComments = () => document.querySelector('[data-slot="record-comments"]')?.scrollIntoView({ block: "start" });
  const selectRecord = (next: number) => {
    const select = () => { setIndex(next); setOpen(true); };
    if (open && guard.current) void guard.current(select); else select();
  };
  const contextComments: StreamItem[] = create ? [] : [
    { id: "context", kind: "comment", createdAt: "2026-10-09", render: () => <FixtureComment name="Ana Costa" date="Oct 9">Let&apos;s make the welcome flow feel like a conversation, with one clear next step.</FixtureComment> },
    ...Array.from({ length: 6 }, (_, i) => ({ id: `earlier-${i}`, kind: "comment" as const, createdAt: "2026-10-10", render: () => <FixtureComment name={i % 2 ? "Grace Hopper" : "Ada Lovelace"} date="Oct 10">{i % 2 ? "Invitation copy is ready for review." : "The permission checks now cover shared projects."}</FixtureComment> })),
    { id: "design", kind: "comment", createdAt: "2026-10-11", render: () => <FixtureComment name="Grace Hopper" date="Yesterday">The updated welcome screen is ready. I added the mobile states to the design file.</FixtureComment> },
    ...(!readOnly ? [{ id: "internal", kind: "comment" as const, createdAt: "2026-10-12", render: () => <FixtureComment name="Ada Lovelace" date="Today · 09:14" internal>Check the project-role mapping before the client review.</FixtureComment> }] : []),
    { id: "review", kind: "comment", createdAt: "2026-10-12", unread: true, render: () => <FixtureComment name="Ana Costa" date="Today · 10:32">This is much clearer. Can we keep the invitation link available for seven days?</FixtureComment> },
    { id: "status-event", kind: "event", createdAt: "2026-10-12", render: () => <p className="flex items-center gap-2 text-xs text-foreground-tertiary"><CircleDot />Ada moved this feature to In progress</p> },
  ];

  const comments: StreamItem[] = [...contextComments, ...(posted[recordKey] ?? []).filter((comment) => !readOnly || !comment.internal).map((comment, i) => ({ id: `posted-${i}`, kind: "comment" as const, createdAt: "2026-10-12", render: () => <FixtureComment name="You" date="Just now" internal={comment.internal}>{comment.body}</FixtureComment> }))];

  return <div className="w-full flex flex-col gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-col gap-1"><h3 className="text-sm font-medium text-foreground">Onboarding · Client portal</h3><p className="text-body text-foreground-tertiary">Three features for a calmer first visit.</p></div>
      <Button size="sm" onPress={() => setOpen(true)}>{openerLabel}</Button>
    </div>
    <div className="divide-y divide-border-subtle overflow-hidden rounded-card border border-border-subtle bg-background-raised">
      {RECORDS.map((item, i) => <ListRowButton key={item.id} onPress={() => selectRecord(i)}
        leading={<span className="text-foreground-tertiary">{item.status === "done" ? <Check /> : <CircleDot />}</span>}
        description={item.id} title={titles[item.id] ?? item.title}
        trailing={<Avatar name={PEOPLE.find((person) => person.id === item.assignee)!.label} size="sm" />} />)}
    </div>
    {feedback ? <p role="status" className="text-xs text-foreground-secondary">{feedback}</p> : null}
    <RecordDrawer isOpen={open} onOpenChange={setOpen} recordType={`showcase-${size}`} size={size} mode={create ? "create" : "view"} aria-label={create ? "New feature" : title}
      recordId={create ? undefined : { label: record.id, copyValue: `/projects/acme/features/${record.id}` }}
      breadcrumb={<Breadcrumbs items={[{ label: "Acme", onAction: () => setFeedback("Client: Acme") }, { label: "Client portal", onAction: () => setFeedback("Project: Client portal") }, { label: create ? "New feature" : record.id }]} />}
      title={<FixtureTitle key={`${mode}-${record.id}`} value={title} create={create} readOnly={readOnly} guardRef={guard} onCommit={(value) => { if (create) setNewTitle(value); else setTitles((previous) => ({ ...previous, [record.id]: value })); }} />}
      actions={[
        { id: "template", label: "Save as template", icon: <Copy />, onAction: () => setFeedback("Template saved in this preview"), isHidden: readOnly || create },
        { id: "full", label: "Open full page", icon: <ExternalLink />, onAction: () => setFeedback(`Full page: ${record.id}`), isHidden: create },
        { id: "copy-id", label: "Copy ID", icon: <Copy />, onAction: () => setFeedback(`Record ID: ${record.id}`), isHidden: create },
        { id: "delete", label: "Delete", icon: <Trash2 />, tone: "danger", onAction: () => setConfirmDelete(true), isHidden: readOnly || create },
      ]}
      navigation={create ? undefined : { index, total: RECORDS.length, onPrevious: () => setIndex((value) => Math.max(0, value - 1)), onNext: () => setIndex((value) => Math.min(RECORDS.length - 1, value + 1)) }}
      propertyBar={<>
        {readOnly ? <Badge variant="outline" size="sm">Client view</Badge> : null}
        {withComments && !create ? <Button variant="ghost" size="xs" onPress={jumpComments} aria-label="Jump to comments"><MessageSquare />{comments.filter((item) => item.kind === "comment").length}</Button> : null}
        <PropertySelect label="Status" options={STATUS} value={property("status")} onChange={(value) => change("status", value)} isDisabled={readOnly} disabledReason={disabledReason} />
        <PropertySelect label="Priority" options={PRIORITY} value={property("priority")} onChange={(value) => change("priority", value)} isDisabled={readOnly} disabledReason={disabledReason} />
        <PropertySelect label="Assignee" options={PEOPLE} value={property("assignee")} onChange={(value) => change("assignee", value)} isDisabled={readOnly} disabledReason={disabledReason} />
        <PropertySelect label="Due date" options={DATES} value={property("due")} onChange={(value) => change("due", value)} isDisabled={readOnly} disabledReason={disabledReason} />
        {!create ? <RecordPropertyBarEnd><ProgressPill value={record.progress} label="Progress" detail={`${record.progress === 100 ? 3 : record.progress === 67 ? 2 : 1} of 3 tasks complete`} /></RecordPropertyBarEnd> : null}
      </>}
      comments={withComments ? <RecordCommentStream key={record.id} items={comments} composer={<FixtureComposer readOnly={readOnly} onSend={(body, internal) => setPosted((previous) => ({ ...previous, [recordKey]: [...(previous[recordKey] ?? []), { body, internal }] }))} /> } /> : undefined}
      rail={withRail ? <>
        <RecordSection title="Details"><PropertyGrid>
          <PropertyField label="Client"><PropertyValue icon={<Avatar name="Acme" shape="company" size="xs" />}>Acme</PropertyValue></PropertyField>
          <PropertyField label="Project"><PropertyValue>Client portal</PropertyValue></PropertyField>
          <PropertyField label="Module"><PropertyValue>Onboarding</PropertyValue></PropertyField>
          <PropertyField label="Owner"><PropertyValue icon={<Avatar name="Ana Costa" size="xs" />}>Ana Costa</PropertyValue></PropertyField>
          <PropertyField label="Milestone"><PropertyValue isEmpty>No milestone</PropertyValue></PropertyField>
          <PropertyField label="QA"><PropertySelect label="QA" options={STATUS} value={properties[recordKey]?.qa ?? null} onChange={(value) => change("qa", value)} placeholder="Unassigned" isDisabled={readOnly} /></PropertyField>
          <PropertyField label="Dates" isEmpty><Button variant="ghost" size="sm" onPress={() => setFeedback("Date picker opened in this preview")}><CalendarDays />Add dates</Button></PropertyField>
          <PropertyField label="Public"><Switch aria-label="Public" size="sm" defaultSelected isDisabled={readOnly} /></PropertyField>
        </PropertyGrid></RecordSection>
        <RecordSection title="Tracking"><PropertyGrid>
          <PropertyField label="Estimate"><PropertyValue>5 SP</PropertyValue></PropertyField><PropertyField label="Logged"><PropertyValue>3.5 hours</PropertyValue></PropertyField>
          <PropertyField label="Created"><PropertyValue>Oct 9 · by Ana Costa</PropertyValue></PropertyField>
        </PropertyGrid><StatGroup layout="rows" items={[{ label: "Steps", value: tasks.length }, { label: "Remaining", value: tasks.filter((_, i) => create || i >= 2).length }]} />
          <RecordSection title="Review" defaultExpanded><PropertyValue>QA follows delivery.</PropertyValue></RecordSection>
        </RecordSection>
        <RecordSection title="Links" actions={!readOnly ? <Button variant="ghost" size="icon-sm" aria-label="Add link" onPress={() => setFeedback("Link added in this preview")}><Plus /></Button> : undefined}><PropertyGrid>
          <PropertyField label="Preview"><PropertyLink label="Preview" value={properties[recordKey]?.preview ?? ""} onChange={(value) => change("preview", value)} isDisabled={readOnly} /></PropertyField>
          <PropertyField label="Design"><PropertyValue><span className="text-xs"><Link href="https://www.figma.com">Welcome flow design</Link></span></PropertyValue></PropertyField>
          <PropertyField label="Pull request"><PropertyValue><span className="text-xs"><Link href="https://github.com">Permission review</Link></span></PropertyValue></PropertyField>
        </PropertyGrid></RecordSection>
      </> : undefined}
      footer={create ? <RecordFooter primary={{ label: "Create feature", isDisabled: !newTitle.trim(), disabledReason: !newTitle.trim() ? "Give your feature a title to continue." : undefined, onPress: () => { setFeedback(`Created ${newTitle.trim()}`); setOpen(false); setNewTitle(""); } }} cancel={{ onPress: () => setOpen(false) }} /> : undefined}
    >
      <section className="flex flex-col gap-2"><h3 className="text-sm font-medium text-foreground">Description</h3><p className="text-body leading-relaxed text-foreground-secondary">{create ? "Describe the outcome and what a successful first visit should feel like." : record.description}</p>{!create ? <p className="text-body leading-relaxed text-foreground-secondary">Keep permissions clear, make invitations easy to recover, and check every step on a narrow screen.</p> : null}</section>
      <RecordSection title="Tasks" count={tasks.length} actions={!readOnly ? <Button variant="ghost" size="sm" aria-label="Add task" onPress={addTask}><Plus /><span className="hidden @md:inline">Add task</span></Button> : undefined}>
        {tasks.length ? <ListView aria-label="Feature tasks" selectionMode="none" items={tasks.map((task, i) => ({ id: `task-${i}`, title: task, done: !create && i < 2 }))}>
          {(task) => <ListRow id={task.id} title={task.title} leading={statusOption(task.id, task.done ? "Done" : "Not started", task.done ? "done" : "todo").leading} trailing={<Avatar name={task.done ? "Ada Lovelace" : "Grace Hopper"} size="xs" />} />}
        </ListView> : <p className="text-body text-foreground-tertiary">Break this feature into a few clear next steps.</p>}
      </RecordSection>
      <RecordSection title="Bugs" count={bugs[recordKey] ? 1 : 0} actions={!readOnly ? <Button variant="ghost" size="sm" aria-label="Add bug" onPress={addBug}><Plus /><span className="hidden @md:inline">Add bug</span></Button> : undefined}>
        {bugs[recordKey] ? <p className="flex items-center gap-2 text-body text-foreground-secondary"><Bug />Portal access needs review</p> : <EmptyState icon={Bug} density="compact" title="No bugs reported" description="A clear path to launch. Track anything that needs a fix here." actionLabel={readOnly ? undefined : "Add bug"} onAction={addBug} />}
      </RecordSection>
    </RecordDrawer>
    <AlertDialog isOpen={confirmDelete} onOpenChange={setConfirmDelete} danger title={`Delete ${record.id}?`} description="This feature and its tasks will be removed from the project. This preview does not change project data." confirmLabel="Delete feature" onConfirm={() => { setFeedback(`Deletion of ${record.id} confirmed in this preview`); setOpen(false); }} />
  </div>;
}

function RenameTitle() {
  const [title, setTitle] = useState("Client portal launch");
  return <EditableTitle value={title} onChange={setTitle} />;
}

function RecordDrawerPreview() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<string | null>("in_progress");
  return <>
    <Button variant="outline" size="sm" onPress={() => setOpen(true)}>Open record</Button>
    <RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="preview-feature" size="sm" aria-label="Review permissions" title="Review permissions"
      breadcrumb={<Breadcrumbs items={[{ label: "Client portal" }, { label: "ACME-42" }]} />}
      propertyBar={<PropertySelect label="Status" options={STATUS} value={status} onChange={setStatus} />}>
      <p className="text-body text-foreground-secondary">Check client access before launch.</p>
    </RecordDrawer>
  </>;
}

export const { meta, examples } = defineExamples({
  preview: () => <RecordDrawerPreview />,
  component: "RecordDrawer", category: "overlays", status: "stable",
  description: "Non-modal record inspector. Control isOpen/onOpenChange; provide recordType and title. The drawer owns one rail label track, section widths, dividers and compact rows.",
  whenToUse: ["Description and content sections precede comments; the comment stream precedes its composer. Supply recordId to copy a link beside the current breadcrumb with toast feedback.", "Without breadcrumb or recordId, the title shares the toolbar with Expand and Close. A string title truncates; a custom title can supply its own icon and name.", "Property chips and progress wrap inline at the main column’s top. The canvas rail starts on that same line and scrolls independently.", "Place RecordSection directly or through a wrapper or Fragment. Drawer placement is inferred, and nested RecordSection is the one indented level. The drawer owns section edges and dividers.", "Use PropertyField isEmpty for app-supplied empty date or credential triggers, PropertyValue isEmpty for read-only placeholders, and StatGroup layout=rows for metrics. A Switch inside PropertyField uses the same label track.", "Inspect and edit a work item while keeping the list or board usable.", "Use mode=create for a new record and supply its title editor and footer action; register pending edits so navigation waits for saves."],
  whenNotToUse: ["Full-width property bands or pushing progress to the far edge — keep summaries inline after chips.", "Rail values without PropertyField rows, uppercase labels or bordered chips.", "Never repeat the ID (breadcrumb owns it) or any property shown in the properties bar.", "Unrelated modal forms: use Sheet.", "Long documents without record properties: use a document page."],
  keyboard: ["J / K or ↓ / ↑ — next / previous record, after saving edits.", "Enter or ⌘Enter — expand; Escape — collapse, then close.", "Tab — properties and actions; editing fields keep their own keys."],
  tokens: ["record-drawer-width", "record-drawer-width-md", "record-drawer-width-sm", "background-canvas", "border-subtle", "foreground-secondary"],
  related: ["Peek", "EditableTitle", "PropertySelect", "Disclosure", "ProgressPill"],
  subcomponents: ["RecordPropertyBarEnd", "RecordSection", "RecordDecisionBar", "RecordFooter", "RecordCommentStream", "CommentVisibilityBadge", "usePendingEdits", "useRecordPendingEdits"],
  controls: {
    size: { type: "select", options: ["record", "md", "sm"], default: "record" },
    mode: { type: "select", options: ["view", "create"], default: "view" },
    withRail: { type: "boolean", default: true }, withComments: { type: "boolean", default: true }, readOnly: { type: "boolean", default: false },
  },
  playground: ({ size, mode, withRail, withComments, readOnly }) => <RecordDrawerShowcase size={size as RecordDrawerProps["size"]} mode={mode as RecordDrawerProps["mode"]} withRail={withRail} withComments={withComments} readOnly={readOnly} />,
  playgroundCode: ({ size, mode, withRail, withComments, readOnly }) => `<RecordDrawer
  isOpen={open} onOpenChange={setOpen} recordType="feature" size="${size}" mode="${readOnly ? "view" : mode}"
  aria-label={title}
  breadcrumb={<Breadcrumbs items={[{ label: "Acme", onAction: openClient }, { label: "Client portal", onAction: openProject }, { label: "ACME-42" }]} />}
  title={<EditableTitle ${mode === "create" && !readOnly ? 'mode="input" ' : ""}${readOnly ? "disabled " : ""}value={title} onChange={setTitle} className="max-w-xl" />}
  propertyBar={${readOnly ? "readOnlyProperties" : "propertyChips"}}
  ${withComments ? `comments={<RecordCommentStream items={${readOnly ? "sharedComments" : "comments"}} composer={composer} />}` : ""}
  ${withRail ? 'rail={<RecordSection placement="rail" title="Details"><PropertyGrid><PropertyField label="Client"><PropertyValue>Acme</PropertyValue></PropertyField></PropertyGrid></RecordSection>}' : ""}
  ${mode === "create" && !readOnly ? 'footer={<RecordFooter primary={{ label: "Create feature", onPress: createFeature, isDisabled: !title.trim(), disabledReason: "Give the feature a title." }} cancel={{ onPress: close }} />}' : ""}
>
  {description}
  <RecordSection title="Tasks" count={tasks.length} actions={addTaskAction}>{taskRows}</RecordSection>
  <RecordSection title="Bugs" count={0}>{bugsEmptyState}</RecordSection>
</RecordDrawer>`,
}, [
  { name: "A complete feature", description: "Property bar, description and content sections, then one chronological comment and event stream with its composer last. A quiet property rail scrolls alongside the main column.", render: () => <RecordDrawerShowcase />, code: '<RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title={<EditableTitle value={title} onChange={setTitle} />} recordId={{ label: "ACME-13", copyValue: "/projects/acme?feature=ACME-13" }} propertyBar={properties} comments={comments} rail={rail}>\n  <RecordSection title="Tasks" count={3}>{tasks}</RecordSection>\n</RecordDrawer>' },
  { name: "Aligned rail contract", description: "Sections, a nested subsection, empty values, date and switch rows, and stat rows share one drawer-owned rail.", render: () => <RecordDrawerShowcase />, code: `<RecordDrawer rail={<>\n  <RecordSection title="Properties"><PropertyGrid>\n    <PropertyField label="Owner"><PropertySelect label="Owner" value={owner} onChange={setOwner} options={people} placeholder="Unassigned" /></PropertyField>\n    <PropertyField label="Milestone"><PropertyValue isEmpty>No milestone</PropertyValue></PropertyField>\n    <PropertyField label="Dates"><DatePicker aria-label="Dates" variant="ghost" /></PropertyField>\n    <PropertyField label="Public"><Switch aria-label="Public" isSelected={isPublic} onChange={setPublic} /></PropertyField>\n  </PropertyGrid></RecordSection>\n  <RecordSection title="Tracking"><StatGroup layout="rows" items={stats} />\n    <RecordSection title="Review">{review}</RecordSection>\n  </RecordSection>\n</>} {...recordProps}>{content}</RecordDrawer>` },
  { name: "Create a feature", description: "The title receives focus. The footer places its reason beside the actions at wider widths and above them on narrow screens.", render: () => <RecordDrawerShowcase mode="create" />, code: '<RecordDrawer isOpen={open} onOpenChange={setOpen} mode="create" recordType="feature" title={<EditableTitle mode="input" value={title} onChange={setTitle} />} footer={<RecordFooter primary={{ label: "Create feature", onPress: create, isDisabled: !title.trim(), disabledReason: "Give the feature a title." }} cancel={{ onPress: close }} />}>{description}</RecordDrawer>' },
  { name: "Compact peek", description: "Rail groups stack beneath the main column; with a breadcrumb, the title keeps two lines instead of truncating early.", render: () => <RecordDrawerShowcase size="sm" />, code: '<RecordDrawer size="sm" isOpen={open} onOpenChange={setOpen} recordType="feature" title={title} rail={rail}>{description}</RecordDrawer>' },
  { name: "Shared with a client", description: "Shared discussion and project context, with internal comments and team actions omitted.", render: () => <RecordDrawerShowcase readOnly />, code: '<RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title={<EditableTitle disabled value={title} onChange={setTitle} />} comments={sharedComments} propertyBar={readOnlyProperties} rail={rail}>{description}</RecordDrawer>' },
  { name: "Decision with checklist", description: "Callout feedback and explicit readiness share the drawer banner gutter.", render: () => <RecordDecisionBar tone="warning" message="Finish the handoff before QA review." checklist={[{ id: "loom", label: "Video walkthrough", state: "done" }, { id: "preview", label: "Preview link", state: "missing", actionLabel: "Add", onAction: () => {} }]} primary={{ label: "Submit for QA", isDisabled: true, disabledReason: "Add the preview link first.", onPress: () => {} }} />, code: '<RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title={title} banner={<RecordDecisionBar tone="warning" message="Finish the handoff before QA review." checklist={requirements} primary={{ label: "Submit for QA", onPress: submitForQa }} />}>{description}</RecordDrawer>' },

    { name: "Comment visibility", description: "One warning-tinted lock badge. Authors pass onPress to toggle a root comment; inherited replies remain static with the same size and tone.", render: () => <FixtureVisibility />, code: '<CommentVisibilityBadge isInternal />\n<CommentVisibilityBadge isInternal inherited />' },
    {
      name: "Record inside another panel",
      description: "Set embedded when the surface around it already owns focus and closing.",
      render: () => (
        <RecordDrawer embedded isOpen recordType="feature" title="Client portal launch" onOpenChange={() => {}}>
          <RecordPropertyBarEnd>5 of 8 tasks done</RecordPropertyBarEnd>
          <RecordSection title="Scope">Invoices, files and updates in one place.</RecordSection>
          <RecordDecisionBar tone="info" message="Harbor Studio approved the design." />
          <RecordCommentStream items={[]} composer="Comments open when the build starts." />
          <RecordFooter primary={{ label: "Start build", onPress: () => {} }} />
        </RecordDrawer>
      ),
      code: `<RecordDrawer embedded isOpen onOpenChange={setOpen} recordType="feature" title="Client portal launch">
  <RecordPropertyBarEnd>5 of 8 tasks done</RecordPropertyBarEnd>
  <RecordSection title="Scope">Invoices, files and updates in one place.</RecordSection>
  <RecordDecisionBar tone="info" message="Harbor Studio approved the design." />
  <RecordCommentStream items={[]} composer="Comments open when the build starts." />
  <RecordFooter primary={{ label: "Start build", onPress: startBuild }} />
</RecordDrawer>`,
    },
    {
      name: "Rename in place",
      description: "Let people click the title to rename the record without opening a form.",
      render: () => <RenameTitle />,
      code: `<EditableTitle value="Client portal launch" onChange={setTitle} />`,
    },
]);
