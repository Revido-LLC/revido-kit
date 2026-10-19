// @vitest-environment jsdom
import { Editor } from "@tiptap/core";
import { describe, expect, it } from "vitest";
import { BlockIds, withBlockIds } from "./block-ids";
import { EditorStarterKit } from "./starter-kit";

describe("BlockIds", () => {
  it("retains existing IDs and gives every nested block a unique identity without mutating caller JSON", () => {
    const doc = { type: "doc" as const, content: [{ type: "blockquote", attrs: { blockId: "quote" }, content: [{ type: "paragraph" }] }] };
    const next = withBlockIds(doc);
    expect(next.content[0]?.attrs?.blockId).toBe("quote");
    expect(next.content[0]?.content?.[0]?.attrs?.blockId).toEqual(expect.any(String));
    expect(doc.content[0]?.content?.[0]).toEqual({ type: "paragraph" });
  });
  it("keeps a typed block's identity and replaces copied IDs on a split", () => {
    const editor = new Editor({ extensions: [EditorStarterKit, BlockIds], content: withBlockIds({ type: "doc", content: [{ type: "paragraph", attrs: { blockId: "original" }, content: [{ type: "text", text: "hello" }] }] }) });
    editor.commands.setTextSelection(3);
    editor.commands.insertContent("x");
    expect(editor.getJSON().content?.[0]?.attrs?.blockId).toBe("original");
    editor.commands.splitBlock();
    const ids = editor.getJSON().content?.map((node) => node.attrs?.blockId);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    expect(ids?.[0]).toBe("original");
    editor.destroy();
  });
  it("reuses current IDs when an unchanged controlled value predates block IDs", () => {
    const previous = withBlockIds({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Same" }] }] });
    const current = withBlockIds({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Same" }] }] }, previous);
    expect(current).toEqual(previous);
  });
});
