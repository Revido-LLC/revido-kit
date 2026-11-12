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
    loading: groups.some((group) => group.loading), rect: null, choose: vi.fn(), dismiss: vi.fn() };
}
describe("ReferenceMenu", () => {
  it("shows grouped results, custom rows and loading skeletons, and leaves out an empty group", () => {
    const state = menu([
      { id: "user", label: "People", loading: false, items: [{ id: "user:u1", label: "Ana", render: <strong>Ana · Designer</strong> }] },
      { id: "doc", label: "Docs", loading: true, items: [] },
      { id: "issue", label: "Issues", loading: false, items: [] },
    ]);
    render(<ReferenceMenu state={state} optionPrefix="reference" />);
    const list = screen.getByRole("listbox", { name: "References" });
    expect(within(list).getByRole("group", { name: "People" })).toBeInTheDocument();
    expect(within(list).getByRole("option", { name: "Ana · Designer" })).toBeInTheDocument();
    expect(within(list).getByRole("group", { name: "Docs" }).querySelector('[data-slot="skeleton"]')).toBeInTheDocument();
    expect(within(list).queryByRole("group", { name: "Issues" })).toBeNull();
    expect(screen.queryByText("No results", { exact: true })).toBeNull();
    expect(list).toHaveAttribute("aria-busy", "true");
  });
  it("shows No results only after every source has finished empty", () => {
    const state = menu([
      { id: "user", label: "People", loading: false, items: [] },
      { id: "doc", label: "Docs", loading: false, items: [] },
    ]);
    render(<ReferenceMenu state={state} optionPrefix="reference" />);
    expect(screen.getByRole("status")).toHaveTextContent("No results");
    expect(screen.queryByRole("group")).toBeNull();
  });
  it("removes a loading group when its source finishes empty", () => {
    const state = menu([{ id: "user", label: "People", loading: true, items: [] }]);
    const view = render(<ReferenceMenu state={state} optionPrefix="reference" />);
    expect(screen.getByText("Loading People")).toBeInTheDocument();
    view.rerender(<ReferenceMenu state={{ ...state, loading: false, groups: [{ id: "user", label: "People", loading: false, items: [] }] }} optionPrefix="reference" />);
    expect(screen.queryByRole("group", { name: "People" })).toBeNull();
    expect(screen.queryByText("Loading People")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("No results");
  });
  it("draws an item's own leading visual once, with its description beside the label", () => {
    const state = menu([{ id: "user", label: "People", loading: false, items: [
      { id: "user:u1", label: "Ana Silva", description: "ana@example.com", leading: { kind: "avatar", name: "Ana Silva" } },
    ] }]);
    render(<ReferenceMenu state={state} optionPrefix="reference" />);
    const option = screen.getByRole("option", { name: "Ana Silva" });
    expect(within(option).getAllByText("ana@example.com")).toHaveLength(1);
    expect(option).toHaveAccessibleDescription("ana@example.com");
    expect(option.querySelector('[data-slot="avatar"]')).toBeInTheDocument();
  });
});
