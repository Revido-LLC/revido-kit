// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { Editor } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReferenceMenu } from "./reference-menu";
import { EditorStarterKit } from "./extensions/starter-kit";
import type { SuggestionMenuState } from "./extensions/suggestions";

const editors: Editor[] = [];
afterEach(() => { cleanup(); editors.splice(0).forEach((editor) => editor.destroy()); });
function menu(groups: NonNullable<SuggestionMenuState["groups"]>) {
  const editor = new Editor({ extensions: [EditorStarterKit] });
  editors.push(editor);
  return { editor, kind: "reference" as const, groups, items: groups.flatMap((group) => group.items), index: 0,
    loading: groups.some((group) => group.loading), rect: () => new DOMRect(20, 20, 1, 16), choose: vi.fn(), dismiss: vi.fn() };
}
describe("ReferenceMenu", () => {
  it("shows grouped results, custom rows and loading skeletons, and leaves out an empty group", () => {
    const state = menu([
      { id: "user", label: "People", loading: false, items: [{ id: "user:u1", label: "Ana", render: <strong>Ana · Designer</strong> }] },
      { id: "doc", label: "Docs", loading: true, items: [] },
      { id: "issue", label: "Issues", loading: false, items: [] },
    ]);
    render(<ReferenceMenu state={{ ...state, trigger: "@" }} optionPrefix="reference" />);
    const list = screen.getByRole("listbox", { name: "References" });
    expect(within(list).getByRole("group", { name: "People" })).toBeInTheDocument();
    expect(within(list).getByRole("option", { name: "Ana" })).toBeInTheDocument();
    expect(screen.queryByText("Searching…")).toBeNull();
    expect(within(list).queryByRole("group", { name: "Issues" })).toBeNull();
    expect(screen.queryByText("No results", { exact: true })).toBeNull();
    expect(list).toHaveAttribute("aria-busy", "true");
  });
  it("keeps an explicit no-match state for a chosen filter", () => {
    const state = menu([
      { id: "user", label: "People", loading: false, items: [] },
      { id: "doc", label: "Docs", loading: false, items: [] },
    ]);
    render(<ReferenceMenu state={{ ...state, noMatch: true, query: "acme", filterId: "deals", filters: [{ id: "deals", label: "Deals", sourceIds: ["deal"] }] }} optionPrefix="reference" />);
    expect(screen.getByText('No deals match "acme"')).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "People" })).toBeNull();
  });
  it("removes a loading group when its source finishes empty", () => {
    const state = menu([{ id: "user", label: "People", loading: true, items: [] }]);
    const view = render(<ReferenceMenu state={state} optionPrefix="reference" />);
    expect(screen.getByText("Searching…")).toBeInTheDocument();
    view.rerender(<ReferenceMenu state={{ ...state, loading: false, groups: [{ id: "user", label: "People", loading: false, items: [] }] }} optionPrefix="reference" />);
    expect(screen.queryByRole("group", { name: "People" })).toBeNull();
    expect(screen.queryByText("Searching…")).toBeNull();
  });
  it("draws an item's own leading visual once, with its description beside the label", () => {
    const state = menu([{ id: "user", label: "People", loading: false, items: [
      { id: "user:u1", label: "Ana Silva", description: "ana@example.com", leading: { kind: "avatar", name: "Ana Silva" } },
    ] }]);
    render(<ReferenceMenu state={state} optionPrefix="reference" />);
    const option = screen.getByRole("option", { name: "Ana Silva, ana@example.com" });
    expect(within(option).getAllByText("ana@example.com")).toHaveLength(1);
    expect(option).toHaveAccessibleDescription("ana@example.com");
    expect(option.querySelector('[data-slot="avatar"]')).toBeInTheDocument();
  });
  it.each([["$", "Agents"], ["/", "Skills"]])("names a single-source %s list once", (trigger, label) => {
    const state = menu([{ id: label.toLowerCase(), label, loading: false, items: [{ id: "one", label: "Example" }] }]);
    render(<ReferenceMenu state={{ ...state, trigger, label }} optionPrefix="reference" />);
    expect(screen.getByRole("listbox", { name: label })).toBeInTheDocument();
    expect(screen.getAllByText(label)).toHaveLength(1);
    expect(screen.queryByRole("group", { name: label })).toBeNull();
  });
  it("keeps @ type headings even with only one result group", () => {
    const state = menu([{ id: "people", label: "People", loading: false, items: [{ id: "one", label: "Ana" }] }]);
    render(<ReferenceMenu state={{ ...state, trigger: "@", label: "People and records" }} optionPrefix="reference" />);
    expect(screen.getByRole("group", { name: "People" })).toBeInTheDocument();
  });
  it("shows a retry mark and keyboard focus treatment on a failed search row", () => {
    const state = menu([]);
    render(<ReferenceMenu state={{ ...state, trigger: "@", items: [{ id: "__error", label: "Couldn't search. Try again." }] }} optionPrefix="reference" />);
    const row = screen.getByRole("option", { name: "Couldn't search. Try again." });
    expect(row).toHaveTextContent("↻ Couldn't search. Try again.");
    expect(row).toHaveClass("focus-visible:ring-3");
  });
  it("hides the pinned tip in short mode so a result row has the available height", () => {
    const state = menu([{ id: "person", label: "People", loading: false, items: [{ id: "person:1", label: "Admin User" }] }]);
    render(<ReferenceMenu state={{ ...state, trigger: "@", label: "People and records", query: "", filters: [{ id: "people", label: "People", sourceIds: ["person"] }] }} optionPrefix="reference" placement="top" />);
    expect(screen.getByRole("option", { name: "Admin User" })).toBeInTheDocument();
    expect(screen.getByLabelText("People and records", { selector: '[data-slot="editor-suggestion-menu"]' })).toHaveAttribute("data-short", "true");
    expect(screen.queryByText(/Tip: type/)).toBeNull();
  });
});
