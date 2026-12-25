// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { Fragment, Slice } from "@tiptap/pm/model";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Editor } from "./editor";
import type { EditorProps, ReferenceSource, ReferenceTriggerMenu } from "./types";
import { suggestionLayout } from "./suggestion-menu";

beforeAll(() => {
  const rect = () => new DOMRect(120, 600, 1, 24);
  Range.prototype.getBoundingClientRect = rect;
  Range.prototype.getClientRects = () => [rect()] as unknown as DOMRectList;
  document.elementFromPoint ??= () => document.body;
  window.scrollBy = () => {};
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); Reflect.deleteProperty(HTMLElement.prototype, "scrollTo"); vi.useRealTimers(); });
const filters = [
  { id: "people", label: "People", sourceIds: ["person"], typeWords: ["person", "people"] },
  { id: "clients", label: "Clients", sourceIds: ["client"], typeWords: ["client", "clients"] },
  { id: "projects", label: "Projects", sourceIds: ["project"], typeWords: ["project", "projects"] },
  { id: "deals", label: "Deals", sourceIds: ["deal"], typeWords: ["deal", "deals"] },
  { id: "proposals", label: "Proposals", sourceIds: ["proposal"], typeWords: ["proposal", "proposals"] },
  { id: "work", label: "Work", sourceIds: ["task", "feature"], typeWords: ["work", "task", "tasks", "feature", "features"] },
  { id: "meetings", label: "Meetings", sourceIds: ["meeting"], typeWords: ["meeting", "meetings"] },
  { id: "docs", label: "Docs", sourceIds: ["doc"], typeWords: ["doc", "docs"] },
];
const menus: Record<string, ReferenceTriggerMenu> = {
  "@": { label: "People and records", filters },
  "$": { label: "Agents", loadingLabel: "Loading agents…", errorLabel: "Couldn't load agents. Try again." },
  "/": { label: "Skills", loadingLabel: "Loading skills…", errorLabel: "Couldn't load skills. Try again." },
};
const sources: ReferenceSource[] = [
  { id: "person", label: "People", search: async (query) => "ana".includes(query.toLowerCase()) ? [{ id: "ana", label: "Ana" }] : [] },
  { id: "deal", label: "Deals", search: async (query) => "acme retainer".includes(query.toLowerCase()) ? [{ id: "retainer", label: "Acme retainer" }] : [] },
  { id: "doc", label: "Docs", search: async (query) => "deal room".includes(query.toLowerCase()) ? [{ id: "room", label: "Deal Room" }] : [] },
  { id: "agent", label: "Agents", trigger: "$", search: async (query) => "developer advocate".includes(query.toLowerCase()) ? [{ id: "dev", label: "Developer advocate" }] : [] },
  { id: "skill", label: "Skills", trigger: "/", search: async (query) => "fibonacci sizing".includes(query.toLowerCase()) ? [{ id: "fib", label: "Fibonacci sizing" }] : [] },
];
function textbox() { return screen.getByRole("textbox", { name: "Message" }); }
function editor() { return (textbox() as HTMLElement & { editor: TiptapEditor }).editor; }
function type(value: string) { act(() => { const e = editor(); e.view.focus(); e.view.dispatch(e.state.tr.insertText(value)); }); }
function key(value: string, more: Record<string, unknown> = {}) { fireEvent.keyDown(textbox(), { key: value, ...more }); }
function setup(extra: Partial<EditorProps> = {}) {
  const onSubmit = vi.fn();
  render(<Editor {...{ "aria-label": "Message", variant: "composer", slashCommands: false, sources, triggerMenus: menus, onSubmit, ...extra }} />);
  return onSubmit;
}

describe("composer triggers", () => {
  it.each([["@", "People and records"], ["$", "Agents"], ["/", "Skills"]])("opens %s with its own heading and no initial highlight", async (trigger, label) => {
    const submit = setup(); type(trigger);
    await screen.findByRole("listbox", { name: label });
    await screen.findAllByRole("option");
    expect(textbox()).not.toHaveAttribute("aria-activedescendant");
    key("Enter");
    expect(submit).not.toHaveBeenCalled();
    expect(screen.getByText("Pick an option, or press Escape to send as text")).toBeInTheDocument();
    key("ArrowDown");
    expect(textbox()).toHaveAttribute("aria-activedescendant");
    const active = document.getElementById(textbox().getAttribute("aria-activedescendant")!);
    expect(active).toHaveClass("bg-background-hover");
    expect(active?.querySelector('[data-slot="option-selection"]')).toBeNull();
  });
  it("keeps @ filters fixed, changes them by click and Ctrl+Shift+arrows, and clears the highlight", async () => {
    setup(); type("@acme");
    await screen.findByRole("option", { name: "Acme retainer" });
    expect(screen.getByRole("group", { name: "Filter by type" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^(All|People|Clients|Projects|Deals|Proposals|Work|Meetings|Docs)$/ })).toHaveLength(9);
    key("ArrowDown");
    fireEvent.click(screen.getByRole("button", { name: "Deals" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Deals" })).toHaveAttribute("aria-pressed", "true"));
    expect(textbox()).not.toHaveAttribute("aria-activedescendant");
    expect(editor().getText()).toBe("@acme");
    key("Enter");
    expect(screen.getByText("Pick an option, or press Escape to send as text")).toBeInTheDocument();
    key("ArrowRight", { ctrlKey: true, shiftKey: true });
    await waitFor(() => expect(screen.getByRole("button", { name: "Proposals" })).toHaveAttribute("aria-pressed", "true"));
  });
  it("hides a partially visible filter word and offers a keyboard-accessible More control", async () => {
    const nativeRect = HTMLElement.prototype.getBoundingClientRect;
    const clientWidth = Object.getOwnPropertyDescriptor(Element.prototype, "clientWidth")!.get!;
    const scrollWidth = Object.getOwnPropertyDescriptor(Element.prototype, "scrollWidth")!.get!;
    vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (this: Element) {
      return this.classList.contains("overflow-x-auto") ? 320 : clientWidth.call(this);
    });
    vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(function (this: Element) {
      return this.classList.contains("overflow-x-auto") ? 600 : scrollWidth.call(this);
    });
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.classList.contains("overflow-x-auto")) return new DOMRect(0, 0, 320, 32);
      const index = ["all", "people", "clients", "projects", "deals", "proposals", "work", "meetings", "docs"].indexOf(this.dataset.filterId ?? "");
      return index < 0 ? nativeRect.call(this) : new DOMRect(index * 65, 0, 60, 30);
    });
    const scrollTo = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollTo", { configurable: true, value: scrollTo });
    setup(); type("@");
    await screen.findByRole("option", { name: "Ana" });
    const deals = screen.getByRole("button", { name: "Deals", hidden: true });
    await waitFor(() => expect(deals).toHaveClass("invisible"));
    const more = screen.getByRole("button", { name: "More filters" });
    more.focus(); expect(more).toHaveFocus();
    fireEvent.click(more);
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }));
  });
  it("scrolls a type-word filter clear of the More control, so the selection is never hidden", async () => {
    const ids = ["all", "people", "clients", "projects", "deals", "proposals", "work", "meetings", "docs"];
    const isRow = (element: Element) => element.classList.contains("overflow-x-auto") && !!element.querySelector("[data-filter-id]");
    const index = (element: Element) => ids.indexOf((element as HTMLElement).dataset.filterId ?? "");
    const mock = (proto: object, name: string, value: (element: HTMLElement) => number | undefined) => {
      const native = Object.getOwnPropertyDescriptor(proto, name)!.get!;
      vi.spyOn(proto as Record<string, number>, name, "get").mockImplementation(function (this: HTMLElement) { return value(this) ?? native.call(this); });
    };
    mock(Element.prototype, "clientWidth", (element) => isRow(element) ? 320 : undefined);
    mock(Element.prototype, "scrollWidth", (element) => isRow(element) ? 650 : undefined);
    mock(HTMLElement.prototype, "offsetLeft", (element) => index(element) < 0 ? undefined : index(element) * 65);
    const nativeRect = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (isRow(this)) return new DOMRect(0, 0, 320, 32);
      return index(this) < 0 ? nativeRect.call(this) : new DOMRect(index(this) * 65 - this.parentElement!.scrollLeft, 0, 60, 30);
    });
    // Deals ends at 320, exactly the row's edge: in view, but under the 56px More control.
    setup(); type("@deal acme");
    await screen.findByRole("option", { name: "Acme retainer" });
    const deals = screen.getByRole("button", { name: "Deals", hidden: true });
    expect(deals).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "More filters" })).toBeInTheDocument();
    await waitFor(() => expect(deals).not.toHaveClass("invisible"));
    expect(deals.parentElement!.scrollLeft).toBe(56);
  });
  it("uses the type word and falls back to All for Deal Room", async () => {
    setup(); type("@deal acme");
    await screen.findByRole("option", { name: "Acme retainer" });
    expect(screen.getByRole("button", { name: "Deals" })).toHaveAttribute("aria-pressed", "true");
    expect(textbox()).not.toHaveAttribute("aria-activedescendant");
    key("ArrowDown"); key("Enter");
    expect(editor().getJSON().content?.[0]?.content?.[0]).toMatchObject({ type: "reference", attrs: { type: "deal", id: "retainer" } });
  });
  it("falls back from a type word to All when a name begins with that word", async () => {
    setup(); type("@deal room");
    await screen.findByRole("option", { name: "Deal Room" });
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
    expect(textbox()).not.toHaveAttribute("aria-activedescendant");
  });
  it("Backspace over the type-word space restores All", async () => {
    setup(); type("@deal ");
    await waitFor(() => expect(screen.getByRole("button", { name: "Deals" })).toHaveAttribute("aria-pressed", "true"));
    act(() => { const e = editor(); e.view.dispatch(e.state.tr.delete(e.state.selection.from - 1, e.state.selection.from)); });
    await waitFor(() => expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true"));
    expect(editor().getText()).toBe("@deal");
  });
  it("closes a typed no-match, then Enter submits the unchanged text", async () => {
    const submit = setup(); type("@zzq");
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "People and records" })).toBeNull());
    expect(screen.getByRole("status")).toHaveTextContent("No matches");
    key("Enter"); expect(submit).toHaveBeenCalledOnce(); expect(editor().getText()).toBe("@zzq");
  });
  it.each(["budget $20", "/dash/admin", "and/or", "rod@revido.io", "/2026"])("sends ordinary text %s on Enter", async (value) => {
    const submit = setup(); type(value);
    await new Promise((resolve) => setTimeout(resolve, 180));
    expect(screen.queryByRole("listbox")).toBeNull();
    key("Enter"); expect(submit).toHaveBeenCalledOnce();
    expect(editor().getText()).toBe(value);
  });
  it.each(["/admin", "/dash"])("keeps a matching skill menu open for path-like text %s until Escape", async (value) => {
    const submit = setup({ sources: [{ id: "skill", label: "Skills", trigger: "/", search: async () => [{ id: "admin", label: "Admin skill", description: "Used for admin paths" }] }] });
    type(value);
    await screen.findByRole("option", { name: "Admin skill, Used for admin paths" });
    key("Enter"); expect(submit).not.toHaveBeenCalled();
    expect(screen.getByText("Pick an option, or press Escape to send as text")).toBeInTheDocument();
    key("Escape"); key("Enter"); expect(submit).toHaveBeenCalledOnce();
    expect(editor().getText()).toBe(value);
  });
  it("keeps a bare $ after prose open until Escape", async () => {
    const submit = setup(); type("costs in $");
    await screen.findByRole("option", { name: "Developer advocate" });
    key("Enter"); expect(submit).not.toHaveBeenCalled();
    key("Escape"); key("Enter"); expect(submit).toHaveBeenCalledOnce();
  });
  it("blocks Enter inside debounce, then sends after a settled no-match", async () => {
    const submit = setup(); type("@sa");
    key("Enter"); expect(submit).not.toHaveBeenCalled();
    expect(screen.getByText("Pick an option, or press Escape to send as text")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "People and records" })).toBeNull());
    key("Enter"); expect(submit).toHaveBeenCalledOnce();
  });
  it.each([["$dev", "Agents", "agent", "dev"], ["/fib", "Skills", "skill", "fib"]])("picks %s only after an arrow key", async (value, label, kind, id) => {
    const submit = setup(); type(value);
    await screen.findByRole("listbox", { name: label });
    await screen.findAllByRole("option");
    key("Enter"); expect(submit).not.toHaveBeenCalled();
    key("ArrowDown"); key("Enter");
    expect(editor().getJSON().content?.[0]?.content?.[0]).toMatchObject({ type: "reference", attrs: { type: kind, id } });
  });
  it("keeps a chosen filter's no-match open with T40 and blocks Enter", async () => {
    const submit = setup(); type("@ana"); await screen.findByRole("option", { name: "Ana" });
    fireEvent.click(screen.getByRole("button", { name: "Deals" }));
    await screen.findByText('No deals match "ana"');
    key("Enter"); expect(submit).not.toHaveBeenCalled();
    key("Escape"); key("Enter"); expect(submit).toHaveBeenCalledOnce();
  });
  it("blocks Enter during the 150 ms search and offers Retry after a failed source", async () => {
    const submit = setup({ sources: [{ id: "agent", label: "Agents", trigger: "$", search: async () => { throw new Error("offline"); } }] });
    type("$dev"); key("Enter"); expect(submit).not.toHaveBeenCalled();
    expect(screen.getByText("Loading agents…")).toBeInTheDocument();
    await screen.findByRole("option", { name: "Couldn't load agents. Try again." });
    key("Enter"); expect(submit).not.toHaveBeenCalled();
    key("ArrowDown"); key("Enter"); expect(submit).not.toHaveBeenCalled();
  });
  it.each([["@an", "a", "People and records"], ["$de", "v", "Agents"], ["/fib", "o", "Skills"]])("leaves pasted %s as text even when typing continues", async (pasted, suffix, label) => {
    setup();
    act(() => { const e = editor(); e.view.dispatch(e.state.tr.insertText(pasted).setMeta("paste", true)); });
    expect(screen.queryByRole("listbox", { name: label })).toBeNull();
    type(suffix); await new Promise((resolve) => setTimeout(resolve, 180));
    expect(screen.queryByRole("listbox", { name: label })).toBeNull();
  });
  it("keeps a trigger pasted in the second paragraph inert after further typing", async () => {
    setup();
    act(() => {
      const e = editor();
      const paragraph = e.state.schema.nodes.paragraph!;
      const slice = new Slice(Fragment.fromArray([paragraph.create(null, e.state.schema.text("First line")), paragraph.create(null, e.state.schema.text("/fib"))]), 0, 0);
      e.view.dispatch(e.state.tr.replaceSelection(slice).setMeta("paste", true));
      e.commands.focus("end");
    });
    type("o");
    await new Promise((resolve) => setTimeout(resolve, 180));
    expect(screen.queryByRole("listbox", { name: "Skills" })).toBeNull();
  });
  it("does not open a trigger menu during IME composition", () => {
    setup();
    act(() => {
      const e = editor();
      Object.defineProperty(e.view, "composing", { configurable: true, value: true });
      e.view.dispatch(e.state.tr.insertText("$dev"));
      expect(screen.queryByRole("listbox", { name: "Agents" })).toBeNull();
      Object.defineProperty(e.view, "composing", { configurable: true, value: false });
    });
  });
  it("offers an admin empty action after a bare trigger, while a non-admin empty catalogue closes", async () => {
    const action = vi.fn();
    setup({ sources: [{ id: "agent", label: "Agents", trigger: "$", search: async () => [] }], triggerMenus: { ...menus, "$": { ...menus["$"]!, emptyAction: { label: "No agents available in Rev yet · Set up agents", href: "/dash/admin/rev/agents", onAction: action } } } });
    type("$");
    const emptyLink = await screen.findByRole("option", { name: "No agents available in Rev yet · Set up agents, opens in a new tab" });
    expect(emptyLink.tagName).toBe("A");
    expect(emptyLink).toHaveAttribute("href", "/dash/admin/rev/agents");
    expect(emptyLink).toHaveAttribute("target", "_blank");
    expect(emptyLink).toHaveTextContent("↗");
    key("Enter"); expect(action).not.toHaveBeenCalled();
    key("ArrowDown"); key("Enter"); expect(action).toHaveBeenCalledOnce();
    fireEvent.click(emptyLink); expect(action).toHaveBeenCalledTimes(2);
    cleanup();
    setup({ sources: [{ id: "agent", label: "Agents", trigger: "$", search: async () => [] }] });
    type("$");
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "Agents" })).toBeNull());
  });
  it("keeps built-in slash commands by default and disables them on demand", async () => {
    setup(); type("/hea"); await waitFor(() => expect(screen.queryByRole("listbox", { name: "Insert block" })).toBeNull());
    cleanup();
    render(<Editor aria-label="Message" variant="composer" />);
    type("/hea"); await screen.findByRole("listbox", { name: "Insert block" });
  });
});

describe("visible viewport placement", () => {
  it("honours explicit sides and keeps less than one row of room without a height floor", () => {
    const caret = { left: 30, top: 20, bottom: 44 };
    const viewport = { left: 0, top: 0, width: 100, height: 60 };
    expect(suggestionLayout(caret, viewport, "top")).toMatchObject({ side: "top", height: 8, width: 84 });
    expect(suggestionLayout(caret, viewport, "bottom")).toMatchObject({ side: "bottom", height: 4, width: 84 });
    expect(suggestionLayout(caret, viewport, "auto").side).toBe("top");
  });
  it("uses the content height when it is smaller than the available maximum", () => {
    const caret = { left: 30, top: 600, bottom: 624 };
    const viewport = { left: 0, top: 0, width: 800, height: 900 };
    const layout = suggestionLayout(caret, viewport, "auto", 54);
    expect(layout).toMatchObject({ side: "top", height: 54, top: 542 });
    expect(suggestionLayout(caret, viewport, "auto", 400).height).toBe(320);
  });
  it("clears the composer shell above and keeps the caret anchor below", () => {
    const caret = { left: 30, top: 310, bottom: 334 };
    const viewport = { left: 0, top: 0, width: 375, height: 500 };
    const anchor = { top: 286 };
    const above = suggestionLayout(caret, viewport, "top", Infinity, anchor);
    expect(above).toMatchObject({ height: 274, top: 8 });
    expect(above.top + above.height).toBe(anchor.top - 4);
    const below = suggestionLayout(caret, viewport, "bottom", Infinity, anchor);
    expect(below.top).toBe(caret.bottom + 4);
  });
  it("reserves the viewport inset and four-pixel gap when room limits height", () => {
    const caret = { left: 30, top: 100, bottom: 124 };
    const viewport = { left: 0, top: 0, width: 375, height: 140 };
    const above = suggestionLayout(caret, viewport, "top");
    const below = suggestionLayout(caret, viewport, "bottom");
    expect(above.top).toBe(8);
    expect(caret.top - (above.top + above.height)).toBe(4);
    expect(below.top).toBe(caret.bottom + 4);
    expect(viewport.height - (below.top + below.height)).toBe(8);
  });
  it.each([
    [800, 867, 735, 759, "top", 320], [375, 812, 680, 704, "top", 320],
    [375, 420, 288, 312, "top", 276], [1440, 900, 331, 355, "bottom", 320],
    [812, 170, 38, 62, "bottom", 96],
  ] as const)("places a caret at %ix%i and y=%i", (width, height, caretTop, caretBottom, side, menuHeight) => {
    const layout = suggestionLayout({ left: width - 12, top: caretTop, bottom: caretBottom }, { left: 0, top: 0, width, height }, "auto");
    expect(layout.side).toBe(side);
    expect(layout.height).toBe(menuHeight);
    expect(layout.width).toBe(Math.min(320, width - 16));
    expect(layout.left).toBeLessThanOrEqual(width - layout.width - 8);
    expect(layout.top).toBeGreaterThanOrEqual(8);
    expect(layout.top + layout.height).toBeLessThanOrEqual(height - 8);
  });
});
