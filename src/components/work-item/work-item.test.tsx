// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { WorkItemList, WorkItemRow } from "./work-item";

afterEach(cleanup);
const item = { id: "feature-1", name: "Analytics widgets" };

describe("WorkItemRow", () => {
  it("keeps read-only summaries part of their enclosing card while editable records isolate it", () => {
    const card = vi.fn();
    const open = vi.fn();
    const { rerender } = render(<div onClick={card}><WorkItemRow item={item} /></div>);
    fireEvent.click(screen.getByText(item.name));
    expect(card).toHaveBeenCalledOnce();
    rerender(<div tabIndex={-1} onClick={card}><WorkItemRow item={item} onOpen={open} metadata={<span>8 SP</span>} /></div>);
    fireEvent.click(screen.getByText("8 SP"));
    expect(open).toHaveBeenCalledOnce();
    expect(card).toHaveBeenCalledOnce();
  });

  it("opens by pointer and Enter with sibling controls isolated", () => {
    const open = vi.fn();
    const action = vi.fn();
    const { container } = render(<WorkItemRow item={item} identifier="ACME-APP-13" onOpen={open} onNameChange={vi.fn()} metadata={<span>8 SP</span>} reviewer={<Button onPress={action}>Reviewer</Button>} actions={<Button onPress={action}>Priority</Button>} />);
    const target = screen.getByRole("button", { name: item.name });
    fireEvent.click(target);
    fireEvent.keyDown(target, { key: "Enter", code: "Enter" });
    fireEvent.keyUp(target, { key: "Enter", code: "Enter" });
    expect(open).toHaveBeenCalledTimes(2);
    expect(open).toHaveBeenLastCalledWith(item);
    fireEvent.click(screen.getByRole("button", { name: "Priority" }));
    fireEvent.click(screen.getByRole("button", { name: "Reviewer" }));
    expect(action).toHaveBeenCalledTimes(2);
    expect(open).toHaveBeenCalledTimes(2);
    expect(container.querySelectorAll("button button")).toHaveLength(0);
    expect(target).not.toContainElement(screen.getByRole("button", { name: "Priority" }));
    expect(screen.getByText("ACME-APP-13")).toHaveClass("tabular-nums", "text-foreground-tertiary");
    fireEvent.click(screen.getByText("8 SP"));
    expect(open).toHaveBeenCalledTimes(3);
  });

  it("renders semantic status leading and compact token sizing without dividers", () => {
    const { container } = render(<WorkItemRow item={item} compact leading={{ kind: "status", category: "in-review", color: "var(--info)", progress: 0.25 }} />);
    const row = container.querySelector('[data-slot="work-item-row"]');
    expect(row).toHaveAttribute("data-density", "compact");
    expect(container.querySelector('[data-slot="work-item-row-content"]')).toHaveClass("min-h-control", "rounded-control");
    expect(container.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-review");
    expect(container.querySelector('[data-slot="status-icon"]')).toHaveStyle({ "--status-progress": "0.25" });
    expect(row?.className).not.toMatch(/divide-|border-b/);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("reveals actions on hover, row focus and touch, or always on request", () => {
    const { container, rerender } = render(<WorkItemRow item={item} onOpen={vi.fn()} actions={<Button>Status</Button>} />);
    const controls = container.querySelector('[data-slot="work-item-controls"]');
    expect(controls).toHaveClass("hidden", "group-hover/work-item:flex", "group-focus-within/work-item:flex", "[@media(hover:none)]:flex");
    // Hidden chips must not reserve drawer width and squeeze the record title.
    expect(controls).not.toHaveClass("absolute", "opacity-0");
    rerender(<WorkItemRow item={item} actionsAlwaysVisible actions={<Button>Status</Button>} />);
    expect(container.querySelector('[data-slot="work-item-controls"]')).not.toHaveClass("hidden");
  });

  it("keeps leading controls outside the clipped title and gives hidden rename no layout width", () => {
    const open = vi.fn();
    const status = vi.fn();
    const { container } = render(<WorkItemRow item={item} identifier="ACME-APP-13" onOpen={open} onNameChange={vi.fn()} actionsAlwaysVisible leading={<Button aria-label="Status: Started" onPress={status}>Started</Button>} actions={<Button aria-label="Priority: High">High</Button>} metadata={<span>8 SP</span>} />);
    const target = screen.getByRole("button", { name: item.name });
    expect(target).not.toContainElement(screen.getByRole("button", { name: "Status: Started" }));
    expect(container.querySelectorAll("button button")).toHaveLength(0);
    expect(container.querySelector('[data-slot="work-item-title-region"]')).toHaveClass("flex-1", "min-w-0", "overflow-hidden", "relative");
    expect(target).toHaveClass("min-w-0", "overflow-hidden", "w-full");
    expect(container.querySelector('[data-slot="work-item-title"]')).toHaveClass("truncate", "min-w-0", "flex-1");
    expect(container.querySelector('[data-slot="work-item-leading"]')).toHaveClass("shrink-0", "overflow-hidden");
    expect(container.querySelector('[data-slot="work-item-metadata"]')).toHaveClass("min-w-0", "shrink-0", "overflow-hidden");
    const rename = screen.getByRole("button", { name: `Rename ${item.name}` });
    expect(rename).toHaveClass("hidden", "group-hover/work-item:inline-flex", "group-focus-within/work-item:inline-flex");
    expect(rename).not.toHaveClass("absolute", "opacity-0");
    expect(container.querySelector('[data-slot="work-item-controls"]')).not.toHaveClass("hidden", "absolute", "opacity-0");
    fireEvent.click(screen.getByRole("button", { name: "Status: Started" }));
    expect(status).toHaveBeenCalledOnce();
    expect(open).not.toHaveBeenCalled();
    expect(screen.getByText("ACME-APP-13")).toBeInTheDocument();
  });

  it("bounds controls without overlapping sibling regions and uses 36px default rows", () => {
    const { container } = render(<WorkItemRow item={item} identifier="ACME-APP-13" onOpen={vi.fn()} actions={<Button>Status</Button>} />);
    expect(container.querySelector('[data-slot="work-item-row-content"]')).toHaveClass("relative", "min-w-0", "min-h-row");
    expect(container.querySelector('[data-slot="work-item-controls"]')).toHaveClass("hidden", "max-w-full", "overflow-hidden");
    expect(container.querySelector('[data-slot="work-item-controls"]')).not.toHaveClass("absolute");
    expect(container.querySelector('[data-slot="work-item-identifier"]')).toHaveClass("max-w-(--size-step-12)", "sm:max-w-(--size-step-24)", "truncate");
    expect(screen.getByRole("button", { name: item.name })).toHaveClass("h-row");
  });

  it("awaits rename persistence once without replacing an in-flight draft", async () => {
    let resolve!: () => void;
    const rename = vi.fn(() => new Promise<void>((done) => { resolve = done; }));
    const { rerender } = render(<WorkItemRow item={item} onOpen={vi.fn()} onNameChange={rename} />);
    fireEvent.keyDown(screen.getByRole("button", { name: item.name }), { key: "F2" });
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "Local draft" } });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.blur(input);
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(rename).toHaveBeenCalledExactlyOnceWith(item.id, "Local draft");
    expect(input).toHaveAttribute("readonly");
    rerender(<WorkItemRow item={{ ...item, name: "Remote title" }} onOpen={vi.fn()} onNameChange={rename} />);
    expect(input).toHaveValue("Local draft");
    resolve();
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Local draft" })).toHaveFocus();
  });

  it("keeps rename reachable by keyboard when a summary has no open action", async () => {
    const rename = vi.fn().mockResolvedValue(undefined);
    const { container } = render(<WorkItemRow item={item} onNameChange={rename} />);
    const summary = container.querySelector<HTMLElement>('[data-slot="work-item-summary"]')!;
    expect(summary).toHaveAttribute("tabindex", "0");
    summary.focus();
    fireEvent.keyDown(summary, { key: "F2" });
    expect(screen.getByRole("textbox")).toHaveFocus();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Updated summary" } });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
    expect(rename).toHaveBeenCalledExactlyOnceWith(item.id, "Updated summary");
    expect(container.querySelector('[data-slot="work-item-summary"]')).toHaveFocus();
  });

  it("consumes rename Enter and Escape without activating an enclosing drawer or card", async () => {
    const parentKey = vi.fn();
    const rename = vi.fn().mockResolvedValue(undefined);
    render(<div onKeyDown={parentKey}><WorkItemRow item={item} onOpen={vi.fn()} onNameChange={rename} /></div>);
    fireEvent.keyDown(screen.getByRole("button", { name: item.name }), { key: "F2" });
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Changed" } });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
    fireEvent.keyDown(screen.getByRole("button", { name: "Changed" }), { key: "F2" });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
    expect(parentKey).not.toHaveBeenCalled();
    expect(rename).toHaveBeenCalledOnce();
  });

  it("renames with the pencil or F2, trimming and awaiting persistence", async () => {
    const open = vi.fn();
    const rename = vi.fn().mockResolvedValue(undefined);
    render(<WorkItemRow item={item} onOpen={open} onNameChange={rename} />);
    fireEvent.keyDown(screen.getByRole("button", { name: item.name }), { key: "F2" });
    const field = screen.getByRole("textbox", { name: `Rename ${item.name}` });
    expect(field).toHaveFocus();
    fireEvent.change(field, { target: { value: "  Reporting widgets  " } });
    fireEvent.keyDown(field, { key: "Enter" });
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
    expect(rename).toHaveBeenCalledOnce();
    expect(rename).toHaveBeenCalledWith(item.id, "Reporting widgets");
    expect(open).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Reporting widgets" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Rename Reporting widgets" }));
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("saves on blur once and ignores unchanged or empty titles", async () => {
    const rename = vi.fn().mockResolvedValue(undefined);
    render(<WorkItemRow item={item} onNameChange={rename} />);
    for (const name of [item.name, "   ", "  Renamed  "]) {
      fireEvent.click(screen.getByRole("button", { name: `Rename ${item.name}` }));
      const input = screen.getByRole("textbox");
      fireEvent.change(input, { target: { value: name } });
      fireEvent.blur(input);
      await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
    }
    expect(rename).toHaveBeenCalledOnce();
    expect(rename).toHaveBeenCalledWith(item.id, "Renamed");
  });

  it("cancels on Escape and keeps failed drafts available for retry", async () => {
    const rename = vi.fn().mockRejectedValueOnce(new Error("Save unavailable")).mockResolvedValue(undefined);
    const { rerender } = render(<WorkItemRow item={item} onNameChange={rename} />);
    fireEvent.click(screen.getByRole("button", { name: `Rename ${item.name}` }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Discard" } });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
    expect(rename).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: `Rename ${item.name}` }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Keep this draft" } });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Save unavailable"));
    expect(screen.getByRole("textbox")).toHaveValue("Keep this draft");
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
    rerender(<WorkItemRow item={{ ...item, name: "Updated remotely" }} onNameChange={rename} />);
    expect(screen.getByText("Updated remotely")).toBeInTheDocument();
  });
});

describe("WorkItemList", () => {
  it("keeps nested collections' roving tab stops and arrow navigation independent", () => {
    render(<WorkItemList aria-label="Parent work"><WorkItemRow item={item} onOpen={vi.fn()} /><WorkItemList aria-label="Child work"><WorkItemRow item={{ id: "child-1", name: "First child" }} onOpen={vi.fn()} /><WorkItemRow item={{ id: "child-2", name: "Second child" }} onOpen={vi.fn()} /></WorkItemList><WorkItemRow item={{ id: "parent-2", name: "Second parent" }} onOpen={vi.fn()} /></WorkItemList>);
    const parent = screen.getByRole("button", { name: item.name });
    const child = screen.getByRole("button", { name: "First child" });
    expect(parent).toHaveAttribute("tabindex", "0");
    expect(child).toHaveAttribute("tabindex", "0");
    parent.focus();
    fireEvent.keyDown(parent, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "Second parent" })).toHaveFocus();
    child.focus();
    fireEvent.keyDown(child, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: "Second child" })).toHaveFocus();
    expect(parent).toHaveAttribute("tabindex", "-1");
    expect(screen.getByRole("button", { name: "Second parent" })).toHaveAttribute("tabindex", "0");
  });

  it("keeps one tab stop after blur-save replaces a row's editor", async () => {
    const { container } = render(<WorkItemList aria-label="Features"><WorkItemRow item={item} onOpen={vi.fn()} /><WorkItemRow item={{ id: "2", name: "Second" }} onOpen={vi.fn()} onNameChange={vi.fn()} /></WorkItemList>);
    fireEvent.click(screen.getByRole("button", { name: "Rename Second" }));
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "Updated second" } });
    fireEvent.blur(input);
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument());
    await waitFor(() => expect(container.querySelectorAll('button[data-work-item-open][tabindex="0"]')).toHaveLength(1));
  });

  it("moves between open buttons with arrows/Home/End without stealing nested control keys", () => {
    render(<WorkItemList aria-label="Features" compact><WorkItemRow item={item} onOpen={vi.fn()} actions={<Button>Priority</Button>} /><WorkItemRow item={{ id: "2", name: "Second" }} onOpen={vi.fn()} /><WorkItemRow item={{ id: "3", name: "Third" }} onOpen={vi.fn()} /></WorkItemList>);
    const first = screen.getByRole("button", { name: item.name });
    const second = screen.getByRole("button", { name: "Second" });
    const third = screen.getByRole("button", { name: "Third" });
    expect(first).toHaveAttribute("tabindex", "0");
    expect(second).toHaveAttribute("tabindex", "-1");
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: "End" });
    expect(third).toHaveFocus();
    fireEvent.keyDown(third, { key: "ArrowUp" });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second, { key: "Home" });
    expect(first).toHaveFocus();
    const control = screen.getByRole("button", { name: "Priority" });
    control.focus();
    fireEvent.keyDown(control, { key: "ArrowDown" });
    expect(control).toHaveFocus();
    expect(first.closest('[data-slot="work-item-row"]')).toHaveAttribute("data-density", "compact");
  });
});
