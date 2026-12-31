// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RecordDecisionBar } from "./record-actions";
import { RecordDrawer, useRecordPendingEdits } from "./record-drawer";
import { RecordFooter } from "./record-footer";

afterEach(cleanup);
const press = (el: HTMLElement) => { fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 }); fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 }); fireEvent.click(el); };

describe("RecordFooter", () => {
  it("keeps the hint and actions in one responsive row with the primary described by the hint", () => {
    render(<RecordFooter leading={{ label: "Delete", onPress: vi.fn() }} hint="No changes to save." cancel={{ onPress: vi.fn() }} primary={{ label: "Save", onPress: vi.fn(), isDisabled: true, disabledReason: "No changes to save." }} />);
    const footer = screen.getByText("No changes to save.").closest('[data-slot="record-footer"]')!;
    const row = footer.querySelector('[data-slot="record-footer-row"]')!;
    const hint = screen.getByText("No changes to save.");
    const cancel = screen.getByRole("button", { name: "Cancel" });
    const primary = screen.getByRole("button", { name: "Save" });
    expect(row).toHaveClass("flex", "flex-wrap", "items-start", "justify-end");
    expect(row.children).toHaveLength(3);
    expect(row.children[0]).toContainElement(screen.getByRole("button", { name: "Delete" }));
    expect(row.children[1]).toBe(hint);
    expect(row.children[2]).toContainElement(cancel);
    expect(row.children[2]).toContainElement(primary);
    expect(row.children[0]).toHaveClass("order-2", "@sm:order-1");
    expect(hint).toHaveClass("order-1", "@sm:order-2");
    expect(hint).toHaveClass("basis-full");
    // Two short buttons stay side by side on a phone, as in a DialogFooter.
    expect(row.children[2]).toHaveClass("order-3", "flex-wrap", "justify-end");
    expect(row.children[2]).not.toHaveClass("flex-col");
    expect(hint).toHaveClass("min-w-0", "@sm:flex-1", "@sm:truncate");
    expect(hint).toHaveAttribute("title", "No changes to save.");
    expect(primary).toHaveAttribute("aria-describedby", hint.id);
    expect(primary).toHaveAccessibleDescription("No changes to save.");
  });

  it("pending: spinner, width kept, duplicate presses ignored", async () => {
    let resolve!: () => void;
    const onPress = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(<RecordFooter primary={{ label: "Create feature", onPress }} cancel={{ onPress: vi.fn() }} />);
    const btn = screen.getByRole("button", { name: "Create feature" });
    press(btn); press(btn);
    expect(onPress).toHaveBeenCalledOnce();
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn).toHaveTextContent("Create feature");
    expect(btn.className).toContain("min-w-(--record-cta-width)");
    await act(async () => resolve());
    expect(btn).not.toHaveAttribute("aria-busy");
  });

  it("failure: inline error + retry, nothing silently reverted", async () => {
    const onPress = vi.fn().mockRejectedValueOnce(new Error("Network")).mockResolvedValueOnce(undefined);
    render(<RecordFooter primary={{ label: "Save", onPress }} />);
    press(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save. Retry");
    press(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(onPress).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  });

  it("explains a disabled primary and never submits it", () => {
    const onPress = vi.fn();
    render(<RecordFooter primary={{ label: "Create", onPress, isDisabled: true, disabledReason: "Give the feature a title" }} />);
    const button = screen.getByRole("button", { name: "Create" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAccessibleDescription("Give the feature a title");
    expect(screen.getByText("Give the feature a title")).toBeVisible();
    press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("RecordDecisionBar", () => {
  it("composes a warning Callout with live checklist actions", () => {
    const add = vi.fn();
    render(<RecordDecisionBar message="Ready for QA review" tone="warning" checklist={[
      { id: "loom", label: "Video walkthrough", state: "done" },
      { id: "preview", label: "Preview link", state: "missing", onAction: add, actionLabel: "Add" },
    ]} />);
    const message = screen.getByRole("status");
    expect(message).toHaveAttribute("data-slot", "record-decision-bar");
    expect(message).toHaveClass("bg-background-raised", "rounded-card");
    expect(message.querySelector('[data-slot="icon-tile"]')).toHaveClass("bg-warning-subtle");
    expect(message.querySelector(".lucide-triangle-alert")).not.toBeNull();
    expect(message).toHaveTextContent("1/2");
    press(screen.getByRole("button", { name: "Add Preview link" }));
    expect(add).toHaveBeenCalledOnce();
  });
  it("keeps a destructive confirmation open after failure and retries without losing the consequence", async () => {
    const onPress = vi.fn().mockRejectedValueOnce(new Error("Network")).mockResolvedValueOnce(undefined);
    render(<RecordDecisionBar message="x" primary={{ label: "Delete", tone: "danger", onPress, confirm: { title: "Delete ACME-8?", description: "Its 3 tasks are deleted too.", confirmLabel: "Delete" } }} />);
    press(screen.getByRole("button", { name: "Delete" }));
    const dialog = screen.getByRole("alertdialog", { name: "Delete ACME-8?" });
    press(within(dialog).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(within(dialog).getByRole("alert")).toHaveTextContent("Couldn't save"));
    expect(screen.getByRole("alertdialog", { name: "Delete ACME-8?" })).toBeInTheDocument();
    expect(dialog).toHaveTextContent("Its 3 tasks are deleted too.");
    press(within(dialog).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(onPress).toHaveBeenCalledTimes(2);
  });
  it("destructive CTA asks first, naming the consequence", () => {
    const onPress = vi.fn();
    render(<RecordDecisionBar message="x" primary={{ label: "Delete", tone: "danger", onPress, confirm: { title: "Delete ACME-8?", description: "Its 3 tasks are deleted too.", confirmLabel: "Delete" } }} />);
    press(screen.getByRole("button", { name: "Delete" }));
    const confirm = screen.getByRole("alertdialog", { name: "Delete ACME-8?" });
    expect(confirm).toHaveTextContent("Its 3 tasks are deleted too.");
    expect(onPress).not.toHaveBeenCalled();
    press(within(confirm).getByRole("button", { name: "Cancel" }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("useRecordPendingEdits", () => {
  function Body({ save }: { save: () => Promise<void> }) {
    const { register } = useRecordPendingEdits();
    useEffect(() => register("title", save), [register, save]);
    return <p>Draft stays here</p>;
  }

  it("saves pending edits before swapping records; asks to discard if saving fails", async () => {
    const save = vi.fn().mockRejectedValue(new Error("x"));
    const nav = { index: 0, total: 2, onPrevious: vi.fn(), onNext: vi.fn() };
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t" navigation={nav}><Body save={save} /></RecordDrawer>);
    press(screen.getByRole("button", { name: "Next record" }));
    const confirm = await screen.findByRole("alertdialog", { name: "Discard changes?" });
    expect(nav.onNext).not.toHaveBeenCalled();
    expect(save).toHaveBeenCalledOnce();
    press(within(confirm).getByRole("button", { name: "Keep editing" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(screen.getByText("Draft stays here")).toBeInTheDocument();
    press(screen.getByRole("button", { name: "Next record" }));
    const retryConfirm = await screen.findByRole("alertdialog");
    press(within(retryConfirm).getByRole("button", { name: "Discard" }));
    await waitFor(() => expect(nav.onNext).toHaveBeenCalledOnce());
  });

  it("waits for a successful save once before leaving, including repeated navigation presses", async () => {
    let resolve!: () => void;
    const save = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const onNext = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t" navigation={{ index: 0, total: 2, onPrevious: vi.fn(), onNext }}><Body save={save} /></RecordDrawer>);
    const next = screen.getByRole("button", { name: "Next record" });
    press(next); press(next);
    expect(onNext).not.toHaveBeenCalled();
    expect(save).toHaveBeenCalledOnce();
    await act(async () => resolve());
    expect(onNext).toHaveBeenCalledOnce();
  });

  it("saves a newer draft registered while a previous save is still pending", async () => {
    let resolve!: () => void;
    const oldSave = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const newSave = vi.fn().mockResolvedValue(undefined);
    const onNext = vi.fn();
    const nav = { index: 0, total: 2, onPrevious: vi.fn(), onNext };
    const { rerender } = render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t" navigation={nav}><Body save={oldSave} /></RecordDrawer>);
    press(screen.getByRole("button", { name: "Next record" }));
    rerender(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t" navigation={nav}><Body save={newSave} /></RecordDrawer>);
    await act(async () => resolve());
    expect(newSave).toHaveBeenCalledOnce();
    expect(onNext).toHaveBeenCalledOnce();
  });

  it.each(["Close", "Back"])("guards %s against a failed save", async (label) => {
    const leave = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={leave} onBack={leave} recordType="task" title="t"><Body save={vi.fn().mockRejectedValue(new Error("x"))} /></RecordDrawer>);
    press(screen.getByRole("button", { name: label }));
    expect(await screen.findByRole("alertdialog", { name: "Discard changes?" })).toBeInTheDocument();
    expect(leave).not.toHaveBeenCalled();
  });

  it("asks before closing during a submission, while Escape dismisses only the confirmation", async () => {
    let resolve!: () => void;
    const onOpenChange = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={onOpenChange} recordType="task" title="t" footer={<RecordFooter primary={{ label: "Save", onPress: () => new Promise<void>((r) => (resolve = r)) }} />}>x</RecordDrawer>);
    press(screen.getByRole("button", { name: "Save" }));
    press(screen.getByRole("button", { name: "Close" }));
    const confirm = await screen.findByRole("alertdialog", { name: "Action in progress" });
    fireEvent.keyDown(confirm, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(onOpenChange).not.toHaveBeenCalled();
    await act(async () => resolve());
  });

  it("guards footer Cancel against dirty edits just like header Close", async () => {
    const cancel = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t" footer={<RecordFooter primary={{ label: "Save", onPress: vi.fn() }} cancel={{ onPress: cancel }} />}><Body save={vi.fn().mockRejectedValue(new Error("Offline"))} /></RecordDrawer>);
    press(screen.getByRole("button", { name: "Cancel" }));
    expect(await screen.findByRole("alertdialog", { name: "Discard changes?" })).toBeInTheDocument();
    expect(cancel).not.toHaveBeenCalled();
  });

  it("keeps unrelated dirty edits when leaving during a pending submission fails to save them", async () => {
    let resolve!: () => void;
    const leave = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={leave} recordType="task" title="t" footer={<RecordFooter primary={{ label: "Save", onPress: () => new Promise<void>((r) => (resolve = r)) }} cancel={{ onPress: () => leave(false) }} />}><Body save={vi.fn().mockRejectedValue(new Error("Offline"))} /></RecordDrawer>);
    press(screen.getByRole("button", { name: "Save" }));
    press(screen.getByRole("button", { name: "Close" }));
    const prompt = await screen.findByRole("alertdialog", { name: "Action in progress" });
    press(within(prompt).getByRole("button", { name: "Leave anyway" }));
    expect(await screen.findByRole("alertdialog", { name: "Discard changes?" })).toBeInTheDocument();
    expect(leave).not.toHaveBeenCalled();
    await act(async () => resolve());
  });
});


describe("RecordDecisionBar completed requirements", () => {
  it("keeps completed requirements in a success header alongside the transition action", () => {
    render(<RecordDecisionBar message="Ready for QA — all set" checklist={[{ id: "video", label: "Video walkthrough", state: "done" }]} primary={{ label: "Move to QA", onPress: vi.fn() }} />);
    expect(screen.getByRole("status")).toHaveAttribute("data-tone", "success");
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.getByRole("button", { name: "Move to QA" })).toBeVisible();
    expect(screen.getByText("1/1").closest('[data-slot="callout-header"]')).not.toBeNull();
  });
});
