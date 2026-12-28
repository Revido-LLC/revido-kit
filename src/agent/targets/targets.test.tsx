// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect, useState, type ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Tab, TabList, TabPanel } from "../../components/tabs/tabs";
import { Button } from "../../components/button/button";
import { useRecordPendingEdits } from "../../components/record-drawer/record-drawer";
import { manifest } from "../../manifest";
import { propertySelectActions } from "../../components/property/property-select.actions";
import { propertyNumberActions } from "../../components/property/property-number.actions";
import { commentsActions } from "../../components/record-drawer/record-comments-layout.actions";
import { recordDrawerActions } from "../../components/record-drawer/record-drawer.actions";
import { tabsActions } from "../../components/tabs/tabs.actions";
import { stepDotsActions } from "../../components/step-dots/step-dots.actions";
import { disclosureActions } from "../../components/disclosure/disclosure.actions";
import { Editor } from "../../editor/editor";
import { editorActions } from "../../editor/editor.actions";
import { AgentBridge, useAgentBridge } from "../bridge";
import { AgentDisclosure, AgentPropertyNumber, AgentPropertySelect, AgentRecordCommentStream, AgentRecordDrawer, AgentStepDots, AgentTabs } from ".";
import type { AgentProposalEvent } from "../proposal";
import type { AgentCommand, AgentResult } from "../types";

afterEach(cleanup);
beforeAll(() => {
  const rect = () => ({ x: 0, y: 0, top: 0, left: 0, right: 100, bottom: 20, width: 100, height: 20, toJSON: () => ({}) } as DOMRect);
  Range.prototype.getBoundingClientRect = rect;
  Range.prototype.getClientRects = () => [rect()] as unknown as DOMRectList;
  document.elementFromPoint ??= () => document.body;
  window.scrollBy = () => {};
});
const actor = { kind: "agent" as const, id: "rev", name: "Rev" };
const reviewer = { kind: "user" as const, id: "mira", name: "Mira" };
const record = { type: "task", id: "task-1" };
const declarations = [propertySelectActions, propertyNumberActions, commentsActions, recordDrawerActions, tabsActions, stepDotsActions, disclosureActions, editorActions];
const mappedComponents = manifest.components.map((component) => {
  const declaration = declarations.find((entry) => entry.component === component.name);
  return declaration ? { ...component, actions: Object.entries(declaration.actions).map(([name, action]) => ({ name, ...action })) } : component;
});
if (!mappedComponents.some((component) => component.name === "StepDots")) {
  mappedComponents.push({
    name: "StepDots",
    slug: "step-dots",
    status: "beta",
    category: "navigation",
    import: "@revido/kit",
    description: "Compact sequence step dots and lines.",
    whenToUse: ["Onboarding tours and carousels."],
    whenNotToUse: ["Numbered pages."],
    props: { type: "object", properties: {} },
    slots: ["step-dots"],
    events: [],
    actions: Object.entries(stepDotsActions.actions).map(([name, action]) => ({ name, ...action })),
    candidates: [],
    readiness: "agent-actionable",
    unsupported: [],
  });
}
const actionManifest = { ...manifest, components: mappedComponents };
let runner: (command: AgentCommand) => Promise<AgentResult>;
let sequence = 0;
function Runner() {
  const bridge = useAgentBridge()!;
  useEffect(() => { runner = bridge.run; }, [bridge]);
  return null;
}
function command(action: string, args: unknown, target: AgentCommand["target"], baseVersion?: number): AgentCommand {
  const id = `test-${++sequence}`;
  return { id, idempotencyKey: id, action, args, target, actor, ...(baseVersion === undefined ? {} : { baseVersion }) };
}
async function run(cmd: AgentCommand) { let result!: AgentResult; await act(async () => { result = await runner(cmd); }); return result; }

function Fixture({ onDecision = vi.fn(), apply = false }: { onDecision?: (event: AgentProposalEvent) => void; apply?: boolean }) {
  const [status, setStatus] = useState<string | null>("todo");
  const [hours, setHours] = useState<number | null>(2);
  const [version, setVersion] = useState(1);
  const [comments, setComments] = useState<string[]>([]);
  return <AgentBridge manifest={actionManifest} policy={apply ? { defaults: { data: "apply" } } : undefined}>
    <Runner />
    <Button onPress={() => { setHours(4); setVersion((value) => value + 1); }}>Person changes hours</Button>
    <AgentPropertySelect instanceId="status" target={{ record, field: "status" }} version={version} reviewer={reviewer} onProposalDecision={onDecision} label="Status" value={status} options={[{ id: "todo", label: "To do" }, { id: "done", label: "Done" }]} onChange={setStatus} />
    <AgentPropertyNumber instanceId="hours" target={{ record, field: "hours" }} version={version} reviewer={reviewer} onProposalDecision={onDecision} label="Hours" value={hours} min={0} max={10} onChange={(value) => { setHours(value); setVersion((previous) => previous + 1); }} />
    <AgentRecordCommentStream instanceId="comments" target={{ record }} reviewer={reviewer} onProposalDecision={onDecision} items={comments.map((body, index) => ({ id: String(index), kind: "comment" as const, createdAt: new Date(0).toISOString(), render: () => <p>{body}</p> }))} composer={<p>Comment composer</p>} onAdd={(body) => { setComments((items) => [...items, body]); }} />
    <AgentTabs instanceId="sections" allowedKeys={["overview", "activity"]} defaultSelectedKey="overview">
      <TabList aria-label="Record sections"><Tab id="overview">Overview</Tab><Tab id="activity">Activity</Tab></TabList><TabPanel id="overview">Overview content</TabPanel><TabPanel id="activity">Activity content</TabPanel>
    </AgentTabs>
    <AgentDisclosure instanceId="details" title="Details" defaultExpanded>Details content</AgentDisclosure>
  </AgentBridge>;
}

describe("Agent targets scripted run", () => {
  it("drives a mounted record drawer and editor through the common command bridge", async () => {
    const onDecision = vi.fn();
    function RecordFixture() {
      const [open, setOpen] = useState(false);
      return <AgentBridge manifest={actionManifest}><Runner /><AgentRecordDrawer instanceId="scripted-record" isOpen={open} onOpenChange={setOpen} title="Review scope" recordType="task"><Editor aria-label="Scripted document" defaultMarkdown="A person started this description." agent={{ instanceId: "scripted-editor", reviewer, target: { record, field: "description" }, onProposalDecision: onDecision }} /></AgentRecordDrawer></AgentBridge>;
    }
    render(<RecordFixture />);
    const drawer = { view: "RecordDrawer", instance: "scripted-record" };
    const doc = { record, field: "description" };
    expect(await run(command("recordDrawer.open", {}, drawer))).toMatchObject({ status: "applied" });
    const editor = await screen.findByRole("textbox", { name: "Scripted document" });
    expect(await run(command("editor.insert", { at: { type: "end" }, content: { markdown: "Agent note." } }, doc, 0))).toMatchObject({ status: "proposed" });
    expect(editor.querySelector('[data-agent-suggestion="insert"]')).toHaveTextContent("Agent note.");
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    await waitFor(() => expect(editor.querySelector('[data-agent-suggestion="insert"]')).toBeNull());
    expect(editor).toHaveTextContent("A person started this description.Agent note.");
    expect(onDecision).toHaveBeenCalledWith(expect.objectContaining({ commandId: expect.any(String), decision: "accepted", actor: reviewer, timestamp: expect.any(String) }));
    expect(await run(command("editor.insert", { at: { type: "end" }, content: { markdown: "Older write" } }, doc, 0))).toMatchObject({ status: "rejected", reason: "stale", version: 1 });
    expect(await run(command("editor.insert", { at: { type: "end" }, content: { markdown: "Invalid", extra: true } }, doc))).toMatchObject({ status: "rejected" });
    expect(await run(command("recordDrawer.close", {}, drawer))).toMatchObject({ status: "applied" });
    await waitFor(() => expect(screen.queryByRole("textbox", { name: "Scripted document" })).toBeNull());
    expect(await run(command("editor.insert", { at: { type: "end" }, content: { markdown: "Too late" } }, doc))).toMatchObject({ status: "failed", reason: "target_unmounted" });
  });

  it("applies navigation, proposes data, accepts and rejects human decisions, and rejects stale commands", async () => {
    const onDecision = vi.fn();
    render(<Fixture onDecision={onDecision} />);
    expect(await run(command("tabs.select", { key: "activity" }, { view: "Tabs", instance: "sections" }))).toMatchObject({ status: "applied" });
    expect(screen.getByRole("tab", { name: "Activity" })).toHaveAttribute("aria-selected", "true");
    expect(await run(command("disclosure.toggle", { expanded: false }, { view: "Disclosure", instance: "details" }))).toMatchObject({ status: "applied" });
    expect(screen.getByRole("button", { name: "Details" })).toHaveAttribute("aria-expanded", "false");
    expect(await run(command("propertySelect.set", { value: "done" }, { record, field: "status" }, 1))).toMatchObject({ status: "proposed", proposalId: expect.any(String) });
    expect(screen.getByRole("button", { name: "Status: To do" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Status: Done" })).toBeInTheDocument());
    expect(onDecision).toHaveBeenCalledWith(expect.objectContaining({ decision: "accepted", actor: reviewer, timestamp: expect.any(String) }));
    expect(await run(command("propertyNumber.set", { value: 5 }, { record, field: "hours" }, 1))).toMatchObject({ status: "proposed" });
    fireEvent.click(screen.getByRole("button", { name: "Reject suggestion" }));
    await waitFor(() => expect(onDecision).toHaveBeenCalledWith(expect.objectContaining({ decision: "rejected" })));
    expect(screen.getByRole("textbox", { name: "Hours" })).toHaveValue("2");
    expect(await run(command("propertyNumber.set", { value: 5 }, { record, field: "hours" }, 0))).toMatchObject({ status: "rejected", reason: "stale", version: 1 });
    expect(await run(command("propertySelect.set", { value: "unknown" }, { record, field: "status" }))).toMatchObject({ status: "rejected", reason: "invalid-option" });
  });

  it("validates local bounds and enabled tab keys before applying", async () => {
    render(<Fixture apply />);
    expect(await run(command("propertyNumber.set", { value: 12 }, { record, field: "hours" }))).toMatchObject({ status: "rejected", reason: "out-of-bounds" });
    expect(await run(command("tabs.select", { key: "missing" }, { view: "Tabs", instance: "sections" }))).toMatchObject({ status: "rejected", reason: "invalid-tab" });
    expect(await run(command("propertyNumber.set", { value: 6 }, { record, field: "hours" }))).toMatchObject({ status: "applied" });
    expect(screen.getByRole("textbox", { name: "Hours" })).toHaveValue("6");
    expect(await run(command("comments.add", { body: "Agent follow-up" }, { record }))).toMatchObject({ status: "applied" });
    expect(screen.getByText("Agent follow-up")).toBeInTheDocument();
    expect(await run(command("comments.add", { body: "   " }, { record }))).toMatchObject({ status: "rejected", reason: "empty-comment" });
  });

  it("preserves the person's newer value when an older proposal is accepted", async () => {
    render(<Fixture />);
    await run(command("propertyNumber.set", { value: 8 }, { record, field: "hours" }, 1));
    fireEvent.click(screen.getByRole("button", { name: "Person changes hours" }));
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save the decision");
    expect(screen.getByRole("textbox", { name: "Hours" })).toHaveValue("4");
    expect(screen.getByText("8", { selector: "[data-slot=agent-ghost-value]" })).toBeInTheDocument();
  });
});

describe("AgentRecordDrawer", () => {
  it("does not navigate after the drawer unmounts while saving a person's draft", async () => {
    let saved!: () => void;
    const onNext = vi.fn();
    const save = vi.fn(() => new Promise<void>((resolve) => { saved = resolve; }));
    function SavingEditor() {
      const { register } = useRecordPendingEdits();
      useEffect(() => register("slow-draft", save), [register]);
      return <p>Saving draft</p>;
    }
    const { rerender } = render(<AgentBridge manifest={actionManifest}><Runner /><AgentRecordDrawer instanceId="slow-peek" isOpen onOpenChange={vi.fn()} recordType="task" title="Saving task" navigation={{ index: 0, total: 2, onPrevious: vi.fn(), onNext }}><SavingEditor /></AgentRecordDrawer></AgentBridge>);
    let pending!: Promise<AgentResult>;
    act(() => { pending = runner(command("recordDrawer.navigate", { direction: "next" }, { view: "RecordDrawer", instance: "slow-peek" })); });
    await waitFor(() => expect(save).toHaveBeenCalledOnce());
    rerender(<AgentBridge manifest={actionManifest}><Runner /></AgentBridge>);
    let result!: AgentResult;
    await act(async () => { saved(); result = await pending; });
    expect(result).toMatchObject({ status: "failed", reason: "target_unmounted" });
    expect(onNext).not.toHaveBeenCalled();
  });

  function DirtyEditor() {
    const { register } = useRecordPendingEdits();
    useEffect(() => register("draft", async () => { throw new Error("offline"); }), [register]);
    return <p>Person&apos;s unsaved draft</p>;
  }
  function DrawerFixture({ dirty = false }: { dirty?: boolean }) {
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);
    return <AgentBridge manifest={actionManifest}><Runner /><AgentRecordDrawer instanceId="task-peek" isOpen={open} onOpenChange={setOpen} recordType="task" title={`Task ${index + 1}`} navigation={{ index, total: 2, onPrevious: () => setIndex((value) => value - 1), onNext: () => setIndex((value) => value + 1) }}>{dirty ? <DirtyEditor /> : <p>Task body</p>}</AgentRecordDrawer></AgentBridge>;
  }
  it("opens, navigates and closes the mounted live drawer", async () => {
    render(<DrawerFixture />);
    const target = { view: "RecordDrawer", instance: "task-peek" };
    expect(await run(command("recordDrawer.open", {}, target))).toMatchObject({ status: "applied" });
    expect(screen.getByRole("dialog", { name: "Task 1" })).toBeInTheDocument();
    expect(await run(command("recordDrawer.navigate", { direction: "next" }, target))).toMatchObject({ status: "applied" });
    expect(screen.getByRole("dialog", { name: "Task 2" })).toBeInTheDocument();
    expect(await run(command("recordDrawer.close", {}, target))).toMatchObject({ status: "applied" });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Task 2" })).toBeNull());
  });
  it("rejects agent navigation when the pending-edit guard cannot save", async () => {
    render(<DrawerFixture dirty />);
    const target = { view: "RecordDrawer", instance: "task-peek" };
    await run(command("recordDrawer.open", {}, target));
    expect(await run(command("recordDrawer.navigate", { direction: "next" }, target))).toMatchObject({ status: "rejected", reason: "pending-edits" });
    expect(screen.getByRole("alertdialog", { name: "Discard changes?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Keep editing" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Task 1" })).toHaveTextContent("Person's unsaved draft"));
  });
});

describe("Agent targets delayed acceptance", () => {
  function Harness({ children }: { children: ReactNode }) { return <AgentBridge manifest={actionManifest}><Runner />{children}</AgentBridge>; }
  const options = [{ id: "todo", label: "To do" }, { id: "done", label: "Done" }];

  it.each(["removed option", "disabled option", "disabled control", "multiple selection mode"])("rechecks PropertySelect after %s changes without a version change", async (change) => {
    const onChange = vi.fn();
    const target = { record, field: "status" };
    const { rerender } = render(<Harness><AgentPropertySelect instanceId="status" target={target} version={1} reviewer={reviewer} label="Status" value="todo" options={options} onChange={onChange} /></Harness>);
    expect(await run(command("propertySelect.set", { value: "done" }, target, 1))).toMatchObject({ status: "proposed" });
    const currentOptions = change === "removed option" ? options.slice(0, 1) : change === "disabled option" ? options.map((option) => ({ ...option, isDisabled: option.id === "done" })) : options;
    rerender(<Harness>{change === "multiple selection mode" ? <AgentPropertySelect instanceId="status" target={target} version={1} reviewer={reviewer} label="Status" selectionMode="multiple" value={["todo"]} options={currentOptions} onChange={onChange} /> : <AgentPropertySelect instanceId="status" target={target} version={1} reviewer={reviewer} label="Status" value="todo" options={currentOptions} isDisabled={change === "disabled control"} onChange={onChange} />}</Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(change === "disabled control" ? "This control is disabled" : change === "multiple selection mode" ? "The selection mode changed" : "The suggested option is no longer available");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Rev suggests Done");
  });

  it("invokes PropertySelect's current app callback when the target and value remain valid", async () => {
    const oldChange = vi.fn();
    const newChange = vi.fn();
    const target = { record, field: "status" };
    const { rerender } = render(<Harness><AgentPropertySelect instanceId="status" target={target} version={1} reviewer={reviewer} label="Status" value="todo" options={options} onChange={oldChange} /></Harness>);
    await run(command("propertySelect.set", { value: "done" }, target, 1));
    rerender(<Harness><AgentPropertySelect instanceId="status" target={target} version={1} reviewer={reviewer} label="Status" value="todo" options={options} onChange={newChange} /></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    await waitFor(() => expect(newChange).toHaveBeenCalledWith("done"));
    expect(oldChange).not.toHaveBeenCalled();
  });

  it.each(["lower maximum", "higher minimum", "disabled control"])("rechecks PropertyNumber after %s changes without a version change", async (change) => {
    const onChange = vi.fn();
    const target = { record, field: "hours" };
    const { rerender } = render(<Harness><AgentPropertyNumber instanceId="hours" target={target} version={1} reviewer={reviewer} label="Hours" value={2} min={0} max={10} onChange={onChange} /></Harness>);
    await run(command("propertyNumber.set", { value: 7 }, target, 1));
    rerender(<Harness><AgentPropertyNumber instanceId="hours" target={target} version={1} reviewer={reviewer} label="Hours" value={2} min={change === "higher minimum" ? 8 : 0} max={change === "lower maximum" ? 5 : 10} isDisabled={change === "disabled control"} onChange={onChange} /></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(change === "disabled control" ? "This control is disabled" : "The suggested value is outside the current bounds");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Rev suggests 7");
  });

  it("invokes PropertyNumber's current callback for a still-valid proposal", async () => {
    const oldChange = vi.fn();
    const newChange = vi.fn();
    const target = { record, field: "hours" };
    const { rerender } = render(<Harness><AgentPropertyNumber instanceId="hours" target={target} version={1} reviewer={reviewer} label="Hours" value={2} min={0} max={10} onChange={oldChange} /></Harness>);
    await run(command("propertyNumber.set", { value: 7 }, target, 1));
    rerender(<Harness><AgentPropertyNumber instanceId="hours" target={target} version={1} reviewer={reviewer} label="Hours" value={2} min={0} max={10} onChange={newChange} /></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    await waitFor(() => expect(newChange).toHaveBeenCalledWith(7));
    expect(oldChange).not.toHaveBeenCalled();
  });

  it("refuses a PropertyNumber proposal after its record target changes", async () => {
    const oldChange = vi.fn();
    const newChange = vi.fn();
    const onDecision = vi.fn();
    const target = { record, field: "hours" };
    const { rerender } = render(<Harness><AgentPropertyNumber instanceId="hours" target={target} version={1} reviewer={reviewer} label="Hours" value={2} onChange={oldChange} onProposalDecision={onDecision} /></Harness>);
    await run(command("propertyNumber.set", { value: 7 }, target, 1));
    rerender(<Harness><AgentPropertyNumber instanceId="hours" target={{ record: { ...record, id: "task-2" }, field: "hours" }} version={1} reviewer={reviewer} label="Hours" value={2} onChange={newChange} onProposalDecision={onDecision} /></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("This suggestion belongs to a different record or field");
    expect(oldChange).not.toHaveBeenCalled();
    expect(newChange).not.toHaveBeenCalled();
    expect(onDecision).not.toHaveBeenCalled();
  });

  it("uses the current comment callback on the original record target", async () => {
    const oldAdd = vi.fn();
    const newAdd = vi.fn();
    const target = { record };
    const props = { instanceId: "comments", target, version: 1, reviewer, items: [], composer: <p>Compose</p> };
    const { rerender } = render(<Harness><AgentRecordCommentStream {...props} onAdd={oldAdd} /></Harness>);
    const cmd = command("comments.add", { body: "Client-visible update" }, target, 1);
    await run(cmd);
    rerender(<Harness><AgentRecordCommentStream {...props} onAdd={newAdd} /></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(newAdd).toHaveBeenCalledWith("Client-visible update", cmd));
    expect(oldAdd).not.toHaveBeenCalled();
  });

  it("does not add or audit a pending comment against a different record", async () => {
    const onAdd = vi.fn();
    const onDecision = vi.fn();
    const target = { record };
    const props = { instanceId: "comments", version: 1, reviewer, items: [], composer: <p>Compose</p>, onAdd, onProposalDecision: onDecision };
    const { rerender } = render(<Harness><AgentRecordCommentStream {...props} target={target} /></Harness>);
    await run(command("comments.add", { body: "Original-record update" }, target, 1));
    rerender(<Harness><AgentRecordCommentStream {...props} target={{ record: { ...record, id: "task-2" } }} /></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(screen.getAllByRole("alert").some((alert) => alert.textContent?.includes("This suggestion belongs to a different record or field"))).toBe(true));
    expect(onAdd).not.toHaveBeenCalled();
    expect(onDecision).not.toHaveBeenCalled();
  });

  it("does not audit a successful delayed write through a different record's callback", async () => {
    let saved!: () => void;
    const oldChange = vi.fn(() => new Promise<void>((resolve) => { saved = resolve; }));
    const newChange = vi.fn();
    const onDecision = vi.fn();
    const target = { record, field: "hours" };
    const { rerender } = render(<Harness><AgentPropertyNumber instanceId="hours" target={target} version={1} reviewer={reviewer} label="Hours" value={2} onChange={oldChange} onProposalDecision={onDecision} /></Harness>);
    await run(command("propertyNumber.set", { value: 7 }, target, 1));
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    await waitFor(() => expect(oldChange).toHaveBeenCalledWith(7));
    rerender(<Harness><AgentPropertyNumber instanceId="hours" target={{ record: { ...record, id: "task-2" }, field: "hours" }} version={1} reviewer={reviewer} label="Hours" value={2} onChange={newChange} onProposalDecision={onDecision} /></Harness>);
    await act(async () => { saved(); });
    expect(await screen.findByRole("alert")).toHaveTextContent("This suggestion belongs to a different record or field");
    expect(screen.getByRole("status")).toHaveTextContent("Rev suggests 7");
    expect(newChange).not.toHaveBeenCalled();
    expect(onDecision).not.toHaveBeenCalled();
  });
});

describe("Agent view targets delayed acceptance", () => {
  const policy = { actions: { "tabs.select": "propose" as const, "disclosure.toggle": "propose" as const, "recordDrawer.open": "propose" as const, "recordDrawer.close": "propose" as const, "recordDrawer.navigate": "propose" as const } };
  function Harness({ children }: { children: ReactNode }) { return <AgentBridge manifest={actionManifest} policy={policy}><Runner />{children}</AgentBridge>; }
  const tabContent = <><TabList aria-label="Proposed sections"><Tab id="overview">Overview</Tab><Tab id="activity">Activity</Tab></TabList><TabPanel id="overview">Overview content</TabPanel><TabPanel id="activity">Activity content</TabPanel></>;

  it.each(["removed key", "disabled key", "disabled control"])("revalidates Tabs after %s changes before a person accepts", async (change) => {
    const onSelectionChange = vi.fn();
    const { rerender } = render(<Harness><AgentTabs instanceId="sections" version={1} reviewer={reviewer} allowedKeys={["overview", "activity"]} selectedKey="overview" onSelectionChange={onSelectionChange}>{tabContent}</AgentTabs></Harness>);
    await run(command("tabs.select", { key: "activity" }, { view: "Tabs", instance: "sections" }, 1));
    rerender(<Harness><AgentTabs instanceId="sections" version={1} reviewer={reviewer} allowedKeys={change === "removed key" ? ["overview"] : ["overview", "activity"]} disabledKeys={change === "disabled key" ? ["activity"] : []} isDisabled={change === "disabled control"} selectedKey="overview" onSelectionChange={onSelectionChange}>{tabContent}</AgentTabs></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(screen.getAllByRole("alert").some((alert) => alert.textContent?.includes(change === "disabled control" ? "This control is disabled" : "The suggested tab is no longer available"))).toBe(true));
    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
  });

  it("uses the latest tab callback when accepting a still-enabled key", async () => {
    const oldSelect = vi.fn();
    const newSelect = vi.fn();
    const props = { instanceId: "sections", version: 1, reviewer, allowedKeys: ["overview", "activity"], selectedKey: "overview" };
    const { rerender } = render(<Harness><AgentTabs {...props} onSelectionChange={oldSelect}>{tabContent}</AgentTabs></Harness>);
    await run(command("tabs.select", { key: "activity" }, { view: "Tabs", instance: "sections" }, 1));
    rerender(<Harness><AgentTabs {...props} onSelectionChange={newSelect}>{tabContent}</AgentTabs></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(newSelect).toHaveBeenCalledWith("activity"));
    expect(oldSelect).not.toHaveBeenCalled();
  });

  it("uses the latest disclosure callback after a proposal waits for review", async () => {
    const oldExpand = vi.fn();
    const newExpand = vi.fn();
    const props = { instanceId: "details", version: 1, reviewer, title: "Details", isExpanded: true };
    const { rerender } = render(<Harness><AgentDisclosure {...props} onExpandedChange={oldExpand}>Details content</AgentDisclosure></Harness>);
    await run(command("disclosure.toggle", { expanded: false }, { view: "Disclosure", instance: "details" }, 1));
    rerender(<Harness><AgentDisclosure {...props} onExpandedChange={newExpand}>Details content</AgentDisclosure></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(newExpand).toHaveBeenCalledWith(false));
    expect(oldExpand).not.toHaveBeenCalled();
  });

  it.each(["missing navigation", "last record"])("rechecks the drawer's %s constraint before accepting next", async (change) => {
    const onNext = vi.fn();
    const navigation = { index: 0, total: 2, onNext, onPrevious: vi.fn() };
    const props = { instanceId: "peek", version: 1, reviewer, title: "Scope", isOpen: true, onOpenChange: vi.fn(), recordType: "task" };
    const { rerender } = render(<Harness><AgentRecordDrawer {...props} navigation={navigation}>Scope body</AgentRecordDrawer></Harness>);
    await run(command("recordDrawer.navigate", { direction: "next" }, { view: "RecordDrawer", instance: "peek" }, 1));
    rerender(<Harness><AgentRecordDrawer {...props} navigation={change === "missing navigation" ? undefined : { ...navigation, index: 1 }}>Scope body</AgentRecordDrawer></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(screen.getAllByRole("alert").some((alert) => alert.textContent?.includes("There is no record in the suggested direction"))).toBe(true));
    expect(onNext).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Scope" })).toBeInTheDocument();
  });

  it("uses the drawer's latest navigation callback", async () => {
    const oldNext = vi.fn();
    const newNext = vi.fn();
    const navigation = { index: 0, total: 2, onPrevious: vi.fn() };
    const props = { instanceId: "peek", version: 1, reviewer, title: "Scope", isOpen: true, onOpenChange: vi.fn(), recordType: "task" };
    const { rerender } = render(<Harness><AgentRecordDrawer {...props} navigation={{ ...navigation, onNext: oldNext }}>Scope body</AgentRecordDrawer></Harness>);
    await run(command("recordDrawer.navigate", { direction: "next" }, { view: "RecordDrawer", instance: "peek" }, 1));
    rerender(<Harness><AgentRecordDrawer {...props} navigation={{ ...navigation, onNext: newNext }}>Scope body</AgentRecordDrawer></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(newNext).toHaveBeenCalledOnce());
    expect(oldNext).not.toHaveBeenCalled();
  });

  it("keeps unrelated record submissions guarded when accepting drawer navigation", async () => {
    const onNext = vi.fn();
    function ActiveSubmission() {
      const { beginSubmission } = useRecordPendingEdits();
      useEffect(() => beginSubmission(), [beginSubmission]);
      return <p>Another record action is pending</p>;
    }
    render(<Harness><AgentRecordDrawer instanceId="peek" version={1} reviewer={reviewer} title="Scope" isOpen onOpenChange={vi.fn()} recordType="task" navigation={{ index: 0, total: 2, onPrevious: vi.fn(), onNext }}><ActiveSubmission /></AgentRecordDrawer></Harness>);
    await run(command("recordDrawer.navigate", { direction: "next" }, { view: "RecordDrawer", instance: "peek" }, 1));
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    expect(await screen.findByRole("alertdialog", { name: "Action in progress" })).toBeInTheDocument();
    expect(onNext).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Keep editing" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Scope" })).toHaveTextContent("Another record action is pending"));
    expect(screen.getByText("Rev suggests navigate to the next record")).toBeInTheDocument();
  });

  it.each(["open", "close"])("uses the drawer's latest %s callback", async (action) => {
    const oldOpen = vi.fn();
    const newOpen = vi.fn();
    const props = { instanceId: "peek", version: 1, reviewer, title: "Scope", isOpen: action === "close", recordType: "task" };
    const { rerender } = render(<Harness><AgentRecordDrawer {...props} onOpenChange={oldOpen}>Scope body</AgentRecordDrawer></Harness>);
    await run(command(`recordDrawer.${action}`, {}, { view: "RecordDrawer", instance: "peek" }, 1));
    rerender(<Harness><AgentRecordDrawer {...props} onOpenChange={newOpen}>Scope body</AgentRecordDrawer></Harness>);
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(newOpen).toHaveBeenCalledWith(action === "open"));
    expect(oldOpen).not.toHaveBeenCalled();
  });

  it("activates valid steps on AgentStepDots and rejects out-of-bounds or disabled commands", async () => {
    const onStepChange = vi.fn();
    const target = { view: "StepDots", instance: "tour" };
    const { rerender } = render(
      <Harness>
        <AgentStepDots instanceId="tour" target={target} count={4} step={1} onStepChange={onStepChange} />
      </Harness>,
    );

    expect(await run(command("stepDots.goTo", { step: 3 }, target))).toMatchObject({ status: "applied" });
    expect(onStepChange).toHaveBeenCalledWith(3);

    expect(await run(command("stepDots.goTo", { step: 0 }, target))).toMatchObject({ status: "rejected", reason: expect.stringContaining("args.step") });
    expect(await run(command("stepDots.goTo", { step: 1.5 }, target))).toMatchObject({ status: "rejected", reason: expect.stringContaining("args.step") });
    expect(await run(command("stepDots.goTo", { step: 5 }, target))).toMatchObject({ status: "rejected", reason: "out-of-bounds" });

    rerender(
      <Harness>
        <AgentStepDots instanceId="tour" target={target} count={4} step={3} isDisabled onStepChange={onStepChange} />
      </Harness>,
    );
    expect(await run(command("stepDots.goTo", { step: 2 }, target))).toMatchObject({ status: "rejected", reason: "disabled" });
  });
});
