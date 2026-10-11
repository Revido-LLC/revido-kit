// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EditableTitle } from "../editable-title/editable-title";
import { Breadcrumbs } from "../breadcrumbs/breadcrumbs";
import { Link } from "../link/link";
import { RecordDrawer, RecordPropertyBarEnd } from "./record-drawer";
import { RecordSection } from "./record-section";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};

describe("RecordDrawer", () => {
  it("moves every record action into the menu at phone width and gives breadcrumbs their own row", () => {
    let resize!: ResizeObserverCallback;
    vi.stubGlobal("ResizeObserver", class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(target: Element) { if (target.getAttribute("data-slot") === "record-header") resize = this.callback; }
      unobserve() {}
      disconnect() {}
    });
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t" breadcrumb={<Breadcrumbs items={[{ label: "Acme" }, { label: "Client portal" }, { label: "Onboarding" }]} />} actions={[{ id: "copy", label: "Copy", icon: <span />, onAction: vi.fn() }]} >x</RecordDrawer>);
    act(() => resize([{ contentRect: { width: 390 } } as ResizeObserverEntry], {} as ResizeObserver));
    expect(screen.queryByRole("button", { name: "Copy" })).toBeNull();
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumbs" });
    expect(crumbs.parentElement).toHaveClass("basis-full");
    press(screen.getByRole("button", { name: "More actions" }));
    expect(screen.getByRole("menuitem", { name: "Copy" })).toBeInTheDocument();
  });
  it("keeps Enter for breadcrumb actions and links instead of expanding", () => {
    const onAction = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" breadcrumb={<Breadcrumbs items={[{ label: "Acme", onAction }, { label: "Project" }]} />}><Link href="/design">Design</Link></RecordDrawer>);
    const crumb = screen.getByRole("button", { name: "Acme" });
    crumb.focus();
    fireEvent.keyDown(crumb, { key: "Enter" });
    fireEvent.keyUp(crumb, { key: "Enter" });
    expect(onAction).toHaveBeenCalledOnce();
    const link = screen.getByRole("link", { name: "Design" });
    link.focus();
    fireEvent.keyDown(link, { key: "Enter" });
    expect(screen.getByRole("button", { name: "Expand" })).toBeInTheDocument();
  });

  it("expands with modified Enter even from an editable field", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t"><input aria-label="Description" /></RecordDrawer>);
    const field = screen.getByLabelText("Description");
    field.focus();
    fireEvent.keyDown(field, { key: "Enter", metaKey: true });
    expect(screen.getByRole("button", { name: "Collapse" })).toBeInTheDocument();
  });
  it("is a non-modal peek: page stays reachable, focus moves in, Esc closes and restores focus", async () => {
    function Example() {
      const [open, setOpen] = useState(false);
      return <><button onClick={() => setOpen(true)}>Open card</button><button>Behind</button><RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title="Push notifications">body</RecordDrawer></>;
    }
    render(<Example />);
    const opener = screen.getByRole("button", { name: "Open card" });
    opener.focus();
    press(opener);
    const drawer = screen.getByRole("dialog", { name: "Push notifications" });
    expect(drawer).not.toHaveAttribute("aria-modal", "true");
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true));
    expect(screen.getByRole("button", { name: "Behind" })).not.toHaveAttribute("aria-hidden");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("always renders the title accessory (no silently dropped chips)", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="bug" title="Crash" titleAccessory={<span>Needs revise</span>}>x</RecordDrawer>);
    expect(screen.getByText("Needs revise")).toBeVisible();
  });

  it("shows two actions and moves the rest into ⋯ with Delete last in danger", () => {
    const a = (id: string, tone?: "danger") => ({ id, label: id, icon: <span />, onAction: vi.fn(), tone });
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" actions={[a("Delete", "danger"), a("Template"), a("Open full page"), a("Copy link")]} >x</RecordDrawer>);
    expect(screen.getByRole("button", { name: "Template" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open full page" })).toBeInTheDocument();
    press(screen.getByRole("button", { name: "More actions" }));
    const items = screen.getAllByRole("menuitem");
    expect(items.at(-1)).toHaveTextContent("Delete");
    expect(items.at(-1)).toHaveAttribute("data-tone", "danger");
  });

  it("navigates with j/k and the arrow buttons", async () => {
    const nav = { index: 1, total: 4, onPrevious: vi.fn(), onNext: vi.fn() };
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t" navigation={nav}>x</RecordDrawer>);
    expect(screen.getByText("2 of 4")).toBeInTheDocument();
    press(screen.getByRole("button", { name: "Next record" }));
    await waitFor(() => expect(nav.onNext).toHaveBeenCalledOnce());
    fireEvent.keyDown(document.body, { key: "j" });
    await waitFor(() => expect(nav.onNext).toHaveBeenCalledTimes(2));
    fireEvent.keyDown(document.body, { key: "k" });
    await waitFor(() => expect(nav.onPrevious).toHaveBeenCalledOnce());
  });

  it("stacks the rail under the main column on a narrow peek, with comments first", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" comments={<p>Comments</p>} rail={<p>Rail</p>} propertyBar={<RecordPropertyBarEnd>Progress</RecordPropertyBarEnd>}>Main</RecordDrawer>);
    const body = screen.getByText("Main").closest('[data-slot="record-body"]')!;
    expect(body.className).toMatch(/@container/);
    expect(screen.getByText("Rail").closest('[data-slot="record-rail"]')!.className).toMatch(/@\[44rem\]:/);
    expect(screen.getByText("Comments").compareDocumentPosition(screen.getByText("Main")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("expands with Enter and Escape collapses before closing", async () => {
    const onOpenChange = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={onOpenChange} recordType="feature" title="t">x</RecordDrawer>);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Enter" });
    expect(screen.getByRole("button", { name: "Collapse" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Expand" })).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it("focuses the title in create mode and doesn't navigate while typing", async () => {
    const nav = { index: 0, total: 2, onPrevious: vi.fn(), onNext: vi.fn() };
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} mode="create" recordType="task" aria-label="New task" title={<EditableTitle mode="input" value="" onChange={vi.fn()} aria-label="Title" />} navigation={nav}>x</RecordDrawer>);
    const title = screen.getByRole("textbox", { name: "Title" });
    await waitFor(() => expect(title).toHaveFocus());
    fireEvent.keyDown(title, { key: "j" });
    expect(nav.onNext).not.toHaveBeenCalled();
  });

  it("hides permission-restricted actions and explains blocked actions without activating them", () => {
    const onAction = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" actions={[
      { id: "delete", label: "Delete", icon: <span />, onAction, isHidden: true },
      { id: "approve", label: "Approve", icon: <span />, onAction, isDisabled: true, disabledReason: "Finish the tasks first" },
    ]}>x</RecordDrawer>);
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
    const blocked = screen.getByRole("button", { name: "Approve" });
    expect(blocked).toHaveAttribute("aria-disabled", "true");
    expect(blocked).toHaveAccessibleDescription("Finish the tasks first");
    press(blocked);
    expect(onAction).not.toHaveBeenCalled();
  });
});

describe("RecordSection", () => {
  it("uses compact rail groups and keeps independent actions from toggling", () => {
    render(<RecordSection title="Links" placement="rail" actions={<button>Add link</button>}><input aria-label="Link draft" /></RecordSection>);
    const header = screen.getByRole("button", { name: "Links" });
    press(screen.getByRole("button", { name: "Add link" }));
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(header.closest('[data-slot="disclosure"]')).toHaveAttribute("data-density", "compact");
    press(header);
    expect(screen.getByLabelText("Link draft")).toBeInTheDocument();
  });
});
