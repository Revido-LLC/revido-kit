// @vitest-environment jsdom
import { Editor } from "@tiptap/core";
import { waitFor } from "@testing-library/react";
import { TextSelection } from "@tiptap/pm/state";
import { afterEach, describe, expect, it } from "vitest";
import { EditorStarterKit } from "./starter-kit";
import { createSuggestion, suggestionKeyDown, type SuggestionBridge } from "./suggestions";

const editors: Editor[] = [];
afterEach(() => editors.splice(0).forEach((editor) => editor.destroy()));
function slash(text: string) {
  const bridge: SuggestionBridge = {
    current: null,
    publish(state) { this.current = state; },
  };
  const editor = new Editor({
    extensions: [EditorStarterKit, createSuggestion({
      kind: "slash", char: "/", bridge,
      items: (query) => [{ id: "heading", label: "Heading" }].filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
      select: () => {},
    })],
  });
  editors.push(editor);
  editor.view.dispatch(editor.state.tr.insertText(text));
  return { bridge, editor };
}
describe("createSuggestion", () => {
  it.each(["/", "/hea", "A /hea", "A\t/hea"])("opens a slash command after a block boundary or whitespace: %s", async (text) => {
    const { bridge } = slash(text);
    await waitFor(() => expect(bridge.current?.items.map((item) => item.label)).toEqual(["Heading"]));
  });
  it.each(["and/or", "word/hea", "https://example.com/hea", "/.", "(/hea"])("does not open a slash menu in prose, URLs or punctuation: %s", async (text) => {
    const { bridge } = slash(text);
    await Promise.resolve();
    await Promise.resolve();
    expect(Boolean(bridge.current)).toBe(false);
  });
  it("closes when a slash query has no matches", async () => {
    const { bridge, editor } = slash("/hea");
    await waitFor(() => expect(Boolean(bridge.current)).toBe(true));
    editor.commands.insertContent("xyz");
    await waitFor(() => expect(Boolean(bridge.current)).toBe(false));
  });
  it("does not mistake a text-node boundary for a block boundary", async () => {
    const { bridge, editor } = slash("and");
    editor.commands.setMark("bold");
    editor.commands.insertContent("/hea");
    await Promise.resolve();
    await Promise.resolve();
    expect(Boolean(bridge.current)).toBe(false);
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1)));
  });
});
describe("suggestionKeyDown", () => {
  it("starts Tab at the first @ group and Shift+Tab at the last when nothing is highlighted", () => {
    const { bridge, editor } = slash("/");
    const state = { editor, kind: "reference" as const, trigger: "@", items: [
      { id: "user:u1", label: "Ana", sourceId: "user" },
      { id: "doc:d1", label: "Spec", sourceId: "doc" },
    ], index: -1, rect: null, choose: () => {}, dismiss: () => {} };
    bridge.publish(state);
    suggestionKeyDown(bridge, new KeyboardEvent("keydown", { key: "Tab" }));
    expect(bridge.current?.index).toBe(0);
    bridge.publish(state);
    suggestionKeyDown(bridge, new KeyboardEvent("keydown", { key: "Tab", shiftKey: true }));
    expect(bridge.current?.index).toBe(1);
  });
  it("uses Tab and Shift+Tab to move between reference groups", () => {
    const { bridge, editor } = slash("/");
    bridge.publish({ editor, kind: "reference", items: [
      { id: "user:u1", label: "Ana", sourceId: "user" },
      { id: "user:u2", label: "Ben", sourceId: "user" },
      { id: "issue:i1", label: "Issue", sourceId: "issue" },
    ], index: 0, rect: null, choose: () => {}, dismiss: () => {} });
    expect(suggestionKeyDown(bridge, new KeyboardEvent("keydown", { key: "Tab" }))).toBe(true);
    expect(bridge.current?.index).toBe(2);
    suggestionKeyDown(bridge, new KeyboardEvent("keydown", { key: "Tab", shiftKey: true }));
    expect(bridge.current?.index).toBe(0);
    suggestionKeyDown(bridge, new KeyboardEvent("keydown", { key: "ArrowDown" }));
    expect(bridge.current?.index).toBe(1);
  });
});
