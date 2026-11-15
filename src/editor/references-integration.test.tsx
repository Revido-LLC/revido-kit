// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Editor } from "./editor";
import { EditorProvider } from "./reference-provider";
import type { ReferenceSource } from "./types";
import type { RichDoc } from "./codec/schema";

beforeAll(() => {
  const rect = () => new DOMRect(16, 16, 104, 16);
  Range.prototype.getBoundingClientRect = rect;
  Range.prototype.getClientRects = () => [rect()] as unknown as DOMRectList;
  document.elementFromPoint ??= () => document.body;
  window.scrollBy = () => {};
});
afterEach(cleanup);
function instance() {
  return (screen.getByRole("textbox", { name: "Doc" }) as HTMLElement & { editor: TiptapEditor }).editor;
}
function type(text: string) {
  const editor = instance();
  act(() => { editor.view.focus(); editor.view.dispatch(editor.state.tr.insertText(text)); });
}
const sources: ReferenceSource[] = [
  { id: "user", label: "People", search: async () => [{ id: "1", label: "Ana", description: "Designer" }] },
  { id: "doc", label: "Docs", search: async () => [{ id: "1", label: "Spec" }] },
  { id: "issue", label: "Issues", search: async () => [{ id: "1", label: "Bug" }] },
  { id: "project", label: "Projects", search: async () => [{ id: "1", label: "Portal" }] },
];
describe("Editor reference sources", () => {
  it("groups shared @ searches and walks rows/groups with arrows, Tab and Shift+Tab", async () => {
    const onChange = vi.fn();
    render(<Editor aria-label="Doc" sources={sources} onChange={onChange} />);
    type("@");
    const list = await screen.findByRole("listbox", { name: "References" });
    await screen.findByRole("option", { name: "Portal" });
    for (const source of sources) expect(within(list).getByRole("group", { name: source.label })).toBeInTheDocument();
    expect(await screen.findByRole("option", { name: "Ana, Designer" })).toHaveAccessibleDescription("Designer");
    await screen.findByRole("option", { name: "Portal" });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), { key: "ArrowDown" });
    expect(screen.getByRole("option", { name: "Ana, Designer" })).toHaveClass("bg-background-hover");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), { key: "Tab" });
    expect(screen.getByRole("option", { name: "Spec" })).toHaveClass("bg-background-hover");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), { key: "Tab", shiftKey: true });
    expect(screen.getByRole("option", { name: "Ana, Designer" })).toHaveClass("bg-background-hover");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), { key: "Tab" });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ markdown: "[[id:1|Spec]]" }));
    const reference = (instance().getJSON() as RichDoc).content?.[0]?.content?.[0];
    expect(reference).toMatchObject({ type: "reference", attrs: { type: "doc", id: "1", label: "Spec" } });
    expect(reference?.attrs).not.toHaveProperty("description");
  });
  it.each([["#", "issue", "Bug"], ["[[", "doc", "Spec"]])("a dedicated %s trigger searches only its configured source", async (trigger, sourceId, label) => {
    const search = sources.map((source) => ({ ...source, search: vi.fn(source.search), trigger: source.id === sourceId ? trigger : undefined }));
    render(<Editor aria-label="Doc" sources={search} />);
    type(`${trigger}a`);
    await screen.findByRole("option", { name: label });
    expect(search.find((source) => source.id === sourceId)?.search).toHaveBeenCalledWith("a", { signal: expect.any(AbortSignal) });
    for (const source of search.filter((source) => source.id !== sourceId)) expect(source.search).not.toHaveBeenCalled();
  });
  it("a source with trigger false is never searched but still renders the chips saved with its id", async () => {
    const hidden = { id: "legacy", label: "Legacy", trigger: false as const, search: vi.fn(async () => []), renderChip: () => "Legacy chip" };
    const search = sources.map((source) => ({ ...source, search: vi.fn(source.search) }));
    const value: RichDoc = { type: "doc", content: [{ type: "paragraph", content: [{ type: "reference", attrs: { type: "legacy", id: "u1", label: "Ana" } }] }] };
    render(<Editor aria-label="Doc" sources={[...search, hidden]} value={value} />);
    expect(await screen.findByText("Legacy chip")).toBeInTheDocument();
    type("@a");
    await screen.findAllByRole("option");
    expect(hidden.search).not.toHaveBeenCalled();
  });
  it("shares project defaults and updates the active registry without resetting text or selection", async () => {
    const user = vi.fn(sources[0]!.search);
    const projectDoc = vi.fn(async () => [{ id: "d2", label: "Project spec" }]);
    const view = render(<EditorProvider sources={[{ ...sources[0]!, search: user }, sources[1]!]}>
      <Editor aria-label="Doc" sources={[{ ...sources[1]!, search: projectDoc }]} />
    </EditorProvider>);
    type("@");
    await screen.findByRole("option", { name: "Project spec" });
    expect(user).toHaveBeenCalled();
    const editor = instance();
    const pos = editor.state.selection.from;
    view.rerender(<EditorProvider sources={[sources[3]!]}><Editor aria-label="Doc" /></EditorProvider>);
    await screen.findByRole("option", { name: "Portal" });
    expect(screen.queryByRole("option", { name: "Project spec" })).toBeNull();
    expect(instance()).toBe(editor);
    expect(editor.state.selection.from).toBe(pos);
    expect(editor.getText()).toBe("@");
  });
  it("renders composer chips with source callbacks, safe hrefs and modifier-click navigation", async () => {
    render(<Editor aria-label="Doc" variant="composer" defaultMarkdown="@[Ana](user:1)" sources={[{ ...sources[0]!, renderChip: (attrs) => <strong>{attrs.label} · Designer</strong>, href: () => "#person-1" }]} />);
    const chip = await screen.findByRole("link", { name: "Ana · Designer" });
    expect(chip).toHaveAttribute("href", "#person-1");
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    fireEvent(chip, click);
    expect(click.defaultPrevented).toBe(true);
    const modifiedClick = new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true });
    fireEvent(chip, modifiedClick);
    expect(modifiedClick.defaultPrevented).toBe(false);
  });
  it("aborts in-flight search on a new query and on dismissal and keeps stale results out", async () => {
    const requests: { signal: AbortSignal; finish: (items: { id: string; label: string }[]) => void }[] = [];
    const search = vi.fn((_query: string, ctx: { signal: AbortSignal }) => new Promise<{ id: string; label: string }[]>((finish) => requests.push({ signal: ctx.signal, finish })));
    const onSubmit = vi.fn();
    render(<Editor aria-label="Doc" variant="composer" onSubmit={onSubmit} sources={[{ id: "user", label: "People", search }]} />);
    type("@a");
    await waitFor(() => expect(requests.length).toBe(1));
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
    type("n");
    expect(requests[0]?.signal.aborted).toBe(true);
    await waitFor(() => expect(requests.length).toBe(2));
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), { key: "Escape" });
    expect(requests[1]?.signal.aborted).toBe(true);
    await act(async () => { requests.forEach((request) => request.finish([{ id: "stale", label: "Stale" }])); });
    expect(screen.queryByRole("listbox", { name: "References" })).toBeNull();
    expect(screen.queryByText("Stale")).toBeNull();
  });
  it("closes unmatched slash commands and reference queries", async () => {
    render(<Editor aria-label="Doc" sources={[{ id: "user", label: "People", search: async () => [] }]} />);
    type("/not-a-command");
    await act(async () => {});
    expect(screen.queryByRole("listbox", { name: "Insert block" })).toBeNull();
    type(" @missing");
    await waitFor(() => expect(screen.queryByRole("listbox", { name: "References" })).toBeNull());
  });
  it("switches between active slash and reference menus without clearing the next menu", async () => {
    render(<Editor aria-label="Doc" sources={[sources[0]!]} />);
    type("/hea");
    await screen.findByRole("option", { name: "Heading 1" });
    type(" @a");
    await screen.findByRole("option", { name: "Ana, Designer" });
    expect(screen.queryByRole("listbox", { name: "Insert block" })).toBeNull();
    type(" /hea");
    await screen.findByRole("option", { name: "Heading 1" });
    expect(screen.queryByRole("listbox", { name: "References" })).toBeNull();
  });
});
