"use client";

import { Bug, CalendarDays, Check, Circle, CircleDot, Copy, ExternalLink, Flag, Link2, LockKeyhole, MessageSquare, Paperclip, Plus, Send, Trash2 } from "lucide-react";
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
import { ListRow, ListView } from "../list-view/list-view";
import { ProgressPill } from "../progress-pill/progress-pill";
import { PropertyField, PropertyGrid } from "../property/property-field";
import { PropertySelect } from "../property/property-select";
import { PropertyValue } from "../property/property-value";
import { Textarea } from "../textarea/textarea";
import { RecordCommentStream, type StreamItem } from "./record-comments-layout";
import { RecordDrawer, RecordPropertyBarEnd, useRecordPendingEdits, type RecordDrawerProps } from "./record-drawer";
import { RecordFooter } from "./record-footer";
import { RecordSection } from "./record-section";

const RECORDS = [
  { id: "ACME-42", title: "Review client portal permissions and the onboarding experience", status: "in_progress", priority: "high", assignee: "ada", due: "oct16", progress: 67, description: "Make the first visit feel effortless. Clients should see their projects, understand what needs their input, and know exactly who to contact.", tasks: ["Audit client and team permissions", "Review the first-login experience", "Validate invitations on mobile"] },
  { id: "ACME-43", title: "Design the invitation and first-login flow", status: "todo", priority: "normal", assignee: "grace", due: "oct19", progress: 33, description: "Create a clear path from the invitation email to the first project. Keep the copy personal and explain what happens next.", tasks: ["Draft invitation copy", "Design the welcome checklist", "Test expired invitations"] },
  { id: "ACME-44", title: "Ship the project overview and launch checklist", status: "done", priority: "normal", assignee: "ada", due: "oct23", progress: 100, description: "Give clients one place to follow milestones, review deliverables, and approve the work that is ready for launch.", tasks: ["Review milestone summaries", "Verify shared project links", "Publish the launch checklist"] },
];
const STATUS = [{ id: "todo", label: "To do", icon: <Circle /> }, { id: "in_progress", label: "In progress", icon: <CircleDot /> }, { id: "done", label: "Done", icon: <Check /> }];
const PRIORITY = [{ id: "normal", label: "Normal", icon: <Flag /> }, { id: "high", label: "High priority", icon: <Flag /> }, { id: "urgent", label: "Urgent", icon: <Flag /> }];
const PEOPLE = [{ id: "ada", label: "Ada Lovelace", avatar: { name: "Ada Lovelace" } }, { id: "grace", label: "Grace Hopper", avatar: { name: "Grace Hopper" } }, { id: "ana", label: "Ana Costa", avatar: { name: "Ana Costa" } }];
const DATES = [{ id: "oct16", label: "Oct 16", icon: <CalendarDays /> }, { id: "oct19", label: "Oct 19", icon: <CalendarDays /> }, { id: "oct23", label: "Oct 23", icon: <CalendarDays /> }];
type LeaveGuard = (action: () => void) => Promise<void>;

function FixtureTitle({ value, onCommit, create, readOnly, guardRef }: { value: string; onCommit: (title: string) => void; create: boolean; readOnly: boolean; guardRef: MutableRefObject<LeaveGuard | null> }) {
  const [draft, setDraft] = useState(value);
  const { register, requestLeave } = useRecordPendingEdits();
  useEffect(() => { guardRef.current = requestLeave; return () => { guardRef.current = null; }; }, [guardRef, requestLeave]);
  useEffect(() => {
    if (readOnly || create || draft === value) return;
    return register("fixture-title", async () => onCommit(draft));
  }, [create, draft, onCommit, readOnly, register, value]);
  return <EditableTitle mode={create ? "input" : "clickToEdit"} value={draft} onChange={(next) => { setDraft(next); if (create) onCommit(next); }} onBlur={() => { if (!readOnly) onCommit(draft); }} disabled={readOnly} autoFocus={create} placeholder="Name your feature…" aria-label={create ? "Record title" : "Edit record title"} className="w-full max-w-xl field-sizing-content line-clamp-none" />;
}

function FixtureComment({ name, date, children, internal }: { name: string; date: string; children: string; internal?: boolean }) {
  return <article className="flex gap-3">
    <Avatar name={name} size="md" />
    <div className="min-w-0 flex-1 space-y-1">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"><span className="font-medium text-foreground">{name}</span><time className="text-foreground-tertiary">{date}</time>{internal ? <Badge variant="outline" size="sm">Internal</Badge> : null}</div>
      <p className="text-body leading-relaxed text-foreground-secondary">{children}</p>
    </div>
  </article>;
}

function FixtureComposer({ onSend, readOnly }: { onSend: (comment: string, internal: boolean) => void; readOnly: boolean }) {
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const [internal, setInternal] = useState(false);
  const send = () => { if (draft.trim() && !readOnly) { onSend(draft.trim(), internal); setDraft(""); } };
  return <div className="overflow-hidden rounded-card border border-border bg-background-raised focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/35">
    <Textarea aria-label="Comment" placeholder={readOnly ? "Comments are shared with your project team" : "Write a comment…"} value={draft} readOnly={readOnly} rows={focused ? 3 : 1} onFocus={() => setFocused(true)} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); } }} className="min-h-control-compact resize-none border-0 bg-transparent px-3 py-2.5 shadow-none focus-visible:ring-0" />
    {focused && !readOnly ? <div className="flex flex-wrap items-center gap-1 border-t border-border-subtle px-2 py-1.5">
      <Button variant="ghost" size="xs" aria-pressed={internal} onPress={() => setInternal(!internal)}><LockKeyhole />{internal ? "Internal note" : "Shared comment"}</Button>
      <Button variant="ghost" size="icon-sm" aria-label="Attach file" onPress={() => setDraft((value) => `${value}${value ? "\n" : ""}Attachment: portal-review.pdf`)}><Paperclip /></Button>
      <Button size="sm" className="ml-auto" disabled={!draft.trim()} onPress={send}><Send />Send</Button>
    </div> : null}
  </div>;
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

  return <div className="w-full space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h3 className="text-sm font-medium text-foreground">Onboarding · Client portal</h3><p className="mt-1 text-body text-foreground-tertiary">Three features for a calmer first visit.</p></div>
      <Button size="sm" onPress={() => setOpen(true)}>{openerLabel}</Button>
    </div>
    <div className="overflow-hidden rounded-card border border-border-subtle bg-background-raised">
      {RECORDS.map((item, i) => <Button key={item.id} variant="ghost" onPress={() => selectRecord(i)} className="h-auto w-full justify-start gap-3 rounded-none border-b border-border-subtle px-4 py-3 text-left whitespace-normal last:border-b-0">
        <span className="text-foreground-tertiary">{item.status === "done" ? <Check /> : <CircleDot />}</span>
        <span className="min-w-0 flex-1"><span className="block text-2xs font-normal text-foreground-tertiary tabular-nums">{item.id}</span><span className="line-clamp-2 text-body font-medium">{titles[item.id] ?? item.title}</span></span>
        <Avatar name={PEOPLE.find((person) => person.id === item.assignee)!.label} size="sm" />
      </Button>)}
    </div>
    {feedback ? <p role="status" className="text-xs text-foreground-secondary">{feedback}</p> : null}
    <RecordDrawer isOpen={open} onOpenChange={setOpen} recordType={`showcase-${size}`} size={size} mode={create ? "create" : "view"} aria-label={create ? "New feature" : title}
      breadcrumb={<Breadcrumbs items={[{ label: "Acme", onAction: () => setFeedback("Client: Acme") }, { label: "Client portal", onAction: () => setFeedback("Project: Client portal") }, { label: "Onboarding" }]} />}
      title={<FixtureTitle key={`${mode}-${record.id}`} value={title} create={create} readOnly={readOnly} guardRef={guard} onCommit={(value) => { if (create) setNewTitle(value); else setTitles((previous) => ({ ...previous, [record.id]: value })); }} />}
      titleAccessory={<><span className="tabular-nums">{create ? "New feature" : record.id}</span><Badge tone={create ? "neutral" : property("status") === "done" ? "success" : "primary"} size="sm">{create ? "Draft" : STATUS.find((status) => status.id === property("status"))!.label}</Badge>{readOnly ? <Badge variant="outline" size="sm">Client view</Badge> : null}{withComments && !create ? <Button variant="ghost" size="xs" onPress={jumpComments} aria-label="Jump to comments"><MessageSquare />{comments.filter((item) => item.kind === "comment").length}</Button> : null}</>}
      actions={[
        { id: "template", label: "Save as template", icon: <Copy />, onAction: () => setFeedback("Template saved in this preview"), isHidden: readOnly || create },
        { id: "full", label: "Open full page", icon: <ExternalLink />, onAction: () => setFeedback(`Full page: ${record.id}`), isHidden: create },
        { id: "copy", label: "Copy link", icon: <Link2 />, onAction: () => setFeedback(`Link: /projects/acme/features/${record.id}`), isHidden: create },
        { id: "copy-id", label: "Copy ID", icon: <Copy />, onAction: () => setFeedback(`Record ID: ${record.id}`), isHidden: create },
        { id: "delete", label: "Delete", icon: <Trash2 />, tone: "danger", onAction: () => setConfirmDelete(true), isHidden: readOnly || create },
      ]}
      navigation={create ? undefined : { index, total: RECORDS.length, onPrevious: () => setIndex((value) => Math.max(0, value - 1)), onNext: () => setIndex((value) => Math.min(RECORDS.length - 1, value + 1)) }}
      propertyBar={<>
        <PropertySelect label="Status" options={STATUS} value={property("status")} onChange={(value) => change("status", value)} isDisabled={readOnly} disabledReason={disabledReason} />
        <PropertySelect label="Priority" options={PRIORITY} value={property("priority")} onChange={(value) => change("priority", value)} isDisabled={readOnly} disabledReason={disabledReason} />
        <PropertySelect label="Assignee" options={PEOPLE} value={property("assignee")} onChange={(value) => change("assignee", value)} isDisabled={readOnly} disabledReason={disabledReason} />
        <PropertySelect label="Due date" options={DATES} value={property("due")} onChange={(value) => change("due", value)} isDisabled={readOnly} disabledReason={disabledReason} />
        {!create ? <RecordPropertyBarEnd><ProgressPill value={record.progress} label="Progress" detail={`${record.progress === 100 ? 3 : record.progress === 67 ? 2 : 1} of 3 tasks complete`} /></RecordPropertyBarEnd> : null}
      </>}
      comments={withComments ? <RecordCommentStream key={record.id} items={comments} composer={<FixtureComposer readOnly={readOnly} onSend={(body, internal) => setPosted((previous) => ({ ...previous, [recordKey]: [...(previous[recordKey] ?? []), { body, internal }] }))} /> } /> : undefined}
      rail={withRail ? <>
        <RecordSection placement="rail" title="Details"><PropertyGrid>
          <PropertyField label="Client"><PropertyValue icon={<Avatar name="Acme" shape="company" size="xs" />}>Acme</PropertyValue></PropertyField>
          <PropertyField label="Project"><PropertyValue>Client portal</PropertyValue></PropertyField>
          <PropertyField label="Module"><PropertyValue>Onboarding</PropertyValue></PropertyField>
          <PropertyField label="Owner"><PropertyValue icon={<Avatar name="Ana Costa" size="xs" />}>Ana Costa</PropertyValue></PropertyField>
        </PropertyGrid></RecordSection>
        <RecordSection placement="rail" title="Tracking"><PropertyGrid columns={2}>
          <PropertyField label="Estimate"><PropertyValue>5 SP</PropertyValue></PropertyField><PropertyField label="Logged"><PropertyValue>3.5 hours</PropertyValue></PropertyField>
          <PropertyField label="Created" span={2}><PropertyValue>Oct 9 · by Ana Costa</PropertyValue></PropertyField>
        </PropertyGrid></RecordSection>
        <RecordSection placement="rail" title="Links" actions={!readOnly ? <Button variant="ghost" size="icon-sm" aria-label="Add link" onPress={() => setFeedback("Link added in this preview")}><Plus /></Button> : undefined}><PropertyGrid>
          <Link href="https://www.figma.com" className="text-xs">Welcome flow design</Link>
          <Link href="https://github.com" className="text-xs">Permission review</Link>
        </PropertyGrid></RecordSection>
      </> : undefined}
      footer={create ? <RecordFooter primary={{ label: "Create feature", isDisabled: !newTitle.trim(), disabledReason: !newTitle.trim() ? "Give your feature a title to continue." : undefined, onPress: () => { setFeedback(`Created ${newTitle.trim()}`); setOpen(false); setNewTitle(""); } }} cancel={{ onPress: () => setOpen(false) }} /> : undefined}
    >
      <section className="space-y-2"><h3 className="text-sm font-medium text-foreground">Description</h3><p className="text-body leading-relaxed text-foreground-secondary">{create ? "Describe the outcome and what a successful first visit should feel like." : record.description}</p>{!create ? <p className="text-body leading-relaxed text-foreground-secondary">Keep permissions clear, make invitations easy to recover, and check every step on a narrow screen.</p> : null}</section>
      <RecordSection title="Tasks" count={tasks.length} actions={!readOnly ? <Button variant="ghost" size="sm" aria-label="Add task" onPress={addTask}><Plus /><span className="hidden @md:inline">Add task</span></Button> : undefined}>
        {tasks.length ? <ListView aria-label="Feature tasks" selectionMode="none" items={tasks.map((task, i) => ({ id: `task-${i}`, title: task, done: !create && i < 2 }))}>
          {(task) => <ListRow id={task.id} title={task.title} leading={task.done ? <Check className="text-success" /> : <Circle className="text-foreground-tertiary" />} trailing={<Avatar name={task.done ? "Ada Lovelace" : "Grace Hopper"} size="xs" />} />}
        </ListView> : <p className="text-body text-foreground-tertiary">Break this feature into a few clear next steps.</p>}
      </RecordSection>
      <RecordSection title="Bugs" count={bugs[recordKey] ? 1 : 0} actions={!readOnly ? <Button variant="ghost" size="sm" aria-label="Add bug" onPress={addBug}><Plus /><span className="hidden @md:inline">Add bug</span></Button> : undefined}>
        {bugs[recordKey] ? <p className="flex items-center gap-2 text-body text-foreground-secondary"><Bug />Portal access needs review</p> : <EmptyState icon={Bug} density="compact" title="No bugs reported" description="A clear path to launch. Track anything that needs a fix here." actionLabel={readOnly ? undefined : "Add bug"} onAction={addBug} />}
      </RecordSection>
    </RecordDrawer>
    <AlertDialog isOpen={confirmDelete} onOpenChange={setConfirmDelete} danger title={`Delete ${record.id}?`} description="This feature and its tasks will be removed from the project. This preview does not change project data." confirmLabel="Delete feature" onConfirm={() => { setFeedback(`Deletion of ${record.id} confirmed in this preview`); setOpen(false); }} />
  </div>;
}

export const { meta, examples } = defineExamples({
  component: "RecordDrawer", category: "overlays", status: "beta",
  description: "A non-modal record peek with editable title, property chips, comments, child sections and a responsive property rail.",
  whenToUse: ["Inspect and edit a work item while keeping the list or board usable.", "Create a record with the same property and section anatomy."],
  whenNotToUse: ["Unrelated modal forms: use Sheet.", "Long documents without record properties: use a document page."],
  keyboard: ["J / K or ↓ / ↑ — next / previous record, after saving edits.", "Enter or ⌘Enter — expand; Escape — collapse, then close.", "Tab — properties and actions; editing fields keep their own keys."],
  tokens: ["record-drawer-width", "record-drawer-width-md", "record-drawer-width-sm", "background-canvas", "border-subtle", "foreground-secondary"],
  related: ["Peek", "EditableTitle", "PropertySelect", "Disclosure", "ProgressPill"],
  subcomponents: ["RecordPropertyBarEnd", "RecordSection", "RecordDecisionBar", "RecordFooter", "RecordCommentStream", "usePendingEdits", "useRecordPendingEdits"],
  controls: {
    size: { type: "select", options: ["record", "md", "sm"], default: "record" },
    mode: { type: "select", options: ["view", "create"], default: "view" },
    withRail: { type: "boolean", default: true }, withComments: { type: "boolean", default: true }, readOnly: { type: "boolean", default: false },
  },
  playground: ({ size, mode, withRail, withComments, readOnly }) => <RecordDrawerShowcase size={size as RecordDrawerProps["size"]} mode={mode as RecordDrawerProps["mode"]} withRail={withRail} withComments={withComments} readOnly={readOnly} />,
  playgroundCode: ({ size, mode, withRail, withComments, readOnly }) => `<RecordDrawer
  isOpen={open} onOpenChange={setOpen} recordType="feature" size="${size}" mode="${readOnly ? "view" : mode}"
  aria-label={title}
  breadcrumb={<Breadcrumbs items={[{ label: "Acme", onAction: openClient }, { label: "Client portal", onAction: openProject }, { label: "Onboarding" }]} />}
  title={<EditableTitle ${mode === "create" && !readOnly ? 'mode="input" ' : ""}${readOnly ? "disabled " : ""}value={title} onChange={setTitle} className="max-w-xl line-clamp-none" />}
  titleAccessory={<><span>ACME-42</span><Badge tone="primary">In progress</Badge></>}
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
  { name: "A complete feature", description: "Comments first, editable property chips, tasks and a quiet property rail. The page stays usable behind it.", render: () => <RecordDrawerShowcase />, code: '<RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title={<EditableTitle value={title} onChange={setTitle} />} titleAccessory={<Badge tone="primary">In progress</Badge>} propertyBar={properties} comments={comments} rail={rail}>\n  <RecordSection title="Tasks" count={3}>{tasks}</RecordSection>\n</RecordDrawer>' },
  { name: "Create a feature", description: "The title receives focus. A clear footer explains when creation becomes available.", render: () => <RecordDrawerShowcase mode="create" />, code: '<RecordDrawer isOpen={open} onOpenChange={setOpen} mode="create" recordType="feature" title={<EditableTitle mode="input" value={title} onChange={setTitle} />} footer={<RecordFooter primary={{ label: "Create feature", onPress: create, isDisabled: !title.trim(), disabledReason: "Give the feature a title." }} cancel={{ onPress: close }} />}>{description}</RecordDrawer>' },
  { name: "Compact peek", description: "Rail groups stack beneath the main column; the title keeps two lines instead of truncating early.", render: () => <RecordDrawerShowcase size="sm" />, code: '<RecordDrawer size="sm" isOpen={open} onOpenChange={setOpen} recordType="feature" title={title} rail={rail}>{description}</RecordDrawer>' },
  { name: "Shared with a client", description: "Shared discussion and project context, with internal comments and team actions omitted.", render: () => <RecordDrawerShowcase readOnly />, code: '<RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title={<EditableTitle disabled value={title} onChange={setTitle} />} comments={sharedComments} propertyBar={readOnlyProperties} rail={rail}>{description}</RecordDrawer>' },
]);
