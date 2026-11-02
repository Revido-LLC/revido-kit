// @vitest-environment jsdom
import { act, cleanup } from "@testing-library/react";
import { Editor } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EditorStarterKit } from "./starter-kit";
import { createReferences, ReferenceSearch, findReferenceMatch } from "./references";
import type { ReferenceSource } from "../types";

afterEach(() => { cleanup(); vi.useRealTimers(); });
const sources: ReferenceSource[] = [
  { id: "user", label: "People", search: async () => [{ id: "u1", label: "Ana" }] },
  { id: "doc", label: "Docs", search: async () => [{ id: "d1", label: "Spec" }] },
  { id: "issue", label: "Issues", trigger: "#", search: async () => [] },
  { id: "project", label: "Projects", search: async () => [] },
];
describe("ReferenceSearch", () => {
  it("debounces and searches all matching sources in parallel, publishing partial groups", async () => {
    vi.useFakeTimers();
    let resolveDoc!: (items: { id: string; label: string }[]) => void;
    const user = vi.fn(async () => [{ id: "u1", label: "Ana" }]);
    const doc = vi.fn(() => new Promise<{ id: string; label: string }[]>((resolve) => { resolveDoc = resolve; }));
    const search = new ReferenceSearch();
    const publish = vi.fn();
    search.start("a", [{ ...sources[0]!, search: user }, { ...sources[1]!, search: doc }], publish);
    expect(publish).toHaveBeenLastCalledWith(expect.arrayContaining([expect.objectContaining({ loading: true })]));
    expect(user).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(150);
    expect(user).toHaveBeenCalledWith("a", { signal: expect.any(AbortSignal) });
    expect(doc).toHaveBeenCalled();
    expect(publish).toHaveBeenLastCalledWith([
      expect.objectContaining({ id: "user", loading: false, items: [expect.objectContaining({ label: "Ana", sourceId: "user" })] }),
      expect.objectContaining({ id: "doc", loading: true, items: [] }),
    ]);
    resolveDoc([{ id: "d1", label: "Spec" }]);
    await vi.advanceTimersByTimeAsync(0);
    expect(publish).toHaveBeenLastCalledWith(expect.arrayContaining([expect.objectContaining({ id: "doc", loading: false })]));
    search.cancel();
  });
  it("aborts old searches and never publishes their late results", async () => {
    vi.useFakeTimers();
    let signal!: AbortSignal;
    let finish!: (items: { id: string; label: string }[]) => void;
    const search = new ReferenceSearch();
    const publish = vi.fn();
    search.start("old", [{ ...sources[0]!, search: (_, ctx) => { signal = ctx.signal; return new Promise((resolve) => { finish = resolve; }); } }], publish);
    await vi.advanceTimersByTimeAsync(150);
    search.start("new", [sources[1]!], publish);
    expect(signal.aborted).toBe(true);
    publish.mockClear();
    finish([{ id: "stale", label: "Old result" }]);
    await Promise.resolve();
    expect(publish).not.toHaveBeenCalled();
    search.cancel();
  });
  it("handles a failing source as empty without hiding successful source results", async () => {
    vi.useFakeTimers();
    const search = new ReferenceSearch();
    const publish = vi.fn();
    search.start("", [sources[0]!, { ...sources[1]!, search: async () => { throw new Error("Offline"); } }], publish);
    await vi.advanceTimersByTimeAsync(150);
    expect(publish).toHaveBeenLastCalledWith([
      expect.objectContaining({ id: "user", items: [expect.objectContaining({ label: "Ana" })] }),
      expect.objectContaining({ id: "doc", loading: false, items: [] }),
    ]);
    search.cancel();
  });
});
describe("findReferenceMatch", () => {
  it("shares @ among default sources and confines dedicated triggers to their sources", () => {
    const editor = new Editor({ extensions: [EditorStarterKit] });
    editor.commands.insertContent("@an");
    expect(findReferenceMatch(editor.state, sources)).toMatchObject({ trigger: "@", query: "an" });
    editor.commands.setContent("<p>#bug</p>");
    editor.commands.setTextSelection(5);
    expect(findReferenceMatch(editor.state, sources)).toMatchObject({ trigger: "#", query: "bug" });
    editor.commands.setContent("<p>and#bug</p>");
    editor.commands.setTextSelection(8);
    expect(findReferenceMatch(editor.state, sources)).toBeNull();
    editor.destroy();
  });
});
describe("createReferences", () => {
  it("stores one generic reference node and preserves legacy doc target metadata", () => {
    const editor = new Editor({ extensions: [EditorStarterKit, createReferences(() => sources)] });
    act(() => { editor.commands.insertContent({ type: "reference", attrs: { type: "doc", id: "d1", label: "Spec", target: "slug:spec", alias: "Spec" } }); });
    expect(editor.getJSON().content?.[0]?.content?.[0]).toMatchObject({ type: "reference", attrs: { type: "doc", id: "d1", label: "Spec", target: "slug:spec", alias: "Spec" } });
    expect(editor.getHTML()).toContain('data-type="reference"');
    editor.destroy();
  });
  it("refuses malformed reference HTML instead of creating invalid canonical attrs", () => {
    const editor = new Editor({ extensions: [EditorStarterKit, createReferences(() => sources)] });
    editor.commands.setContent('<p><span data-type="reference" data-reference-type="user">Missing identity</span> <span data-type="reference" data-reference-type="" data-id="u1" data-label="Ana">Ana</span></p>');
    expect(editor.getJSON().content?.[0]?.content?.some((node) => node.type === "reference")).toBe(false);
    expect(editor.getText()).toBe("Missing identity Ana");
    editor.destroy();
  });
});
