// @vitest-environment jsdom
import { Editor } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TextSelection } from "@tiptap/pm/state";
import type { AgentCommand } from "../agent/types";
import { EditorAgentController, editorAgentDecorations } from "./agent-controller";
import { EditorStarterKit } from "./extensions/starter-kit";
import { BlockIds, withBlockIds } from "./extensions/block-ids";
import { CommentAnchor } from "./extensions/comment-anchors";

const editors: Editor[] = [];
afterEach(() => editors.splice(0).forEach((editor) => editor.destroy()));
function setup(text = "hello world") {
  const editor = new Editor({ extensions: [EditorStarterKit, BlockIds, CommentAnchor, editorAgentDecorations], content: withBlockIds({ type: "doc", content: [{ type: "paragraph", attrs: { blockId: "first" }, content: [{ type: "text", text }] }] }) });
  editors.push(editor);
  const controller = new EditorAgentController(editor);
  return { editor, controller };
}
function multiBlockSetup() {
  const editor = new Editor({ extensions: [EditorStarterKit, BlockIds, CommentAnchor, editorAgentDecorations], content: withBlockIds({ type: "doc", content: [
    { type: "paragraph", attrs: { blockId: "first" }, content: [{ type: "text", text: "first" }] },
    { type: "paragraph", attrs: { blockId: "second" }, content: [{ type: "text", text: "second" }] },
  ] }) });
  editors.push(editor);
  return { editor, controller: new EditorAgentController(editor) };
}
const command = (action: string, args: unknown, id = "cmd-1"): AgentCommand => ({ id, idempotencyKey: id, target: { view: "Editor", instance: "doc" }, action, args, actor: { kind: "agent", id: "rev", name: "Rev" } });
const context = (cmd: AgentCommand, decision: "apply" | "propose" = "apply") => ({ command: cmd, decision, signal: new AbortController().signal });
function run(controller: EditorAgentController, cmd: AgentCommand, decision: "apply" | "propose" = "apply") { return controller.run(cmd.args, context(cmd, decision)); }

describe("EditorAgentController", () => {
  it("applies validated anchored insertions without replacing the whole document", async () => {
    const { editor, controller } = setup();
    const result = await run(controller, command("editor.insert", { at: { type: "block", blockId: "first", quote: "hello" }, content: { markdown: "!" } }));
    expect(result.status).toBe("applied");
    expect(editor.state.doc.textContent).toBe("hello! world");
    expect(editor.getJSON().content?.[0]?.attrs?.blockId).toBe("first");
    controller.destroy();
  });
  it("rejects unsafe JSON and malformed Markdown payloads before touching content", async () => {
    const { editor, controller } = setup();
    expect((await run(controller, command("editor.appendSection", { content: { json: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "evil", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] }] } } }))).status).toBe("rejected");
    expect((await run(controller, command("editor.insert", { at: { type: "end" }, content: { markdown: 42 } }))).status).toBe("rejected");
    expect(editor.state.doc.textContent).toBe("hello world");
    controller.destroy();
  });
  it("turns an edit in a human-typed block into a proposal and retains every keystroke", async () => {
    const { editor, controller } = setup();
    editor.view.dispatch(editor.state.tr.insertText(" human", 12));
    const result = await run(controller, command("editor.replaceRange", { blockId: "first", quote: "world", content: { markdown: "team" } }));
    expect(result).toMatchObject({ status: "proposed", reason: "typing" });
    expect(editor.state.doc.textContent).toBe("hello world human");
    expect(editor.view.dom.querySelector('[data-agent-suggestion="delete"]')).toHaveTextContent("world");
    expect(editor.view.dom.querySelector('[data-agent-suggestion="insert"]')).toHaveTextContent("team");
    await controller.reject(result.proposalId!, { kind: "user", id: "ana", name: "Ana" });
    expect(editor.state.doc.textContent).toBe("hello world human");
    controller.destroy();
  });
  it("protects typing in later blocks when an insertion replaces a multi-block selection", async () => {
    const { editor, controller } = multiBlockSetup();
    editor.view.dispatch(editor.state.tr.insertText(" human", 14));
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1, 20)));
    const result = await run(controller, command("editor.insert", { at: { type: "selection" }, content: { markdown: "agent" } }));
    expect(result).toMatchObject({ status: "proposed", reason: "typing" });
    expect(editor.state.doc.textContent).toBe("firstsecond human");
    await controller.reject(result.proposalId!, { kind: "user", id: "ana", name: "Ana" });
    expect(editor.state.doc.textContent).toBe("firstsecond human");
    controller.destroy();
  });
  it("remembers later-block typing while a multi-block selection insertion streams", async () => {
    vi.useFakeTimers();
    const { editor, controller } = multiBlockSetup();
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1, 14)));
    await run(controller, command("editor.insert", { at: { type: "selection" }, content: { markdown: "agent" }, stream: { id: "span" } }));
    editor.view.dispatch(editor.state.tr.insertText(" human", 14));
    vi.advanceTimersByTime(10000);
    const result = await run(controller, command("editor.insert", { at: { type: "selection" }, content: { markdown: " output" }, stream: { id: "span", complete: true } }, "finish"));
    expect(result).toMatchObject({ status: "proposed", reason: "typing" });
    expect(editor.state.doc.textContent).toBe("firstsecond human");
    controller.destroy();
    vi.useRealTimers();
  });
  it("keeps streaming selection collision evidence when a later selected block splits", async () => {
    vi.useFakeTimers();
    const { editor, controller } = multiBlockSetup();
    editor.view.dispatch(editor.state.tr.setSelection(TextSelection.create(editor.state.doc, 1, 14)));
    await run(controller, command("editor.insert", { at: { type: "selection" }, content: { markdown: "agent" }, stream: { id: "span" } }));
    editor.commands.setTextSelection(11);
    editor.commands.splitBlock();
    editor.commands.insertContent("human ");
    vi.advanceTimersByTime(10000);
    const result = await run(controller, command("editor.insert", { at: { type: "selection" }, content: { markdown: " output" }, stream: { id: "span", complete: true } }, "finish"));
    expect(result).toMatchObject({ status: "proposed", reason: "typing" });
    expect(editor.state.doc.textContent).toContain("human");
    expect(editor.state.doc.childCount).toBe(3);
    controller.destroy();
    vi.useRealTimers();
  });
  it("maps pending ranges through later typing, then accepts precisely the proposed quote", async () => {
    const { editor, controller } = setup();
    const result = await run(controller, command("editor.replaceRange", { blockId: "first", quote: "world", content: { markdown: "team" } }), "propose");
    editor.view.dispatch(editor.state.tr.insertText("Say ", 1));
    expect((await controller.accept(result.proposalId!, { kind: "user", id: "ana", name: "Ana" })).status).toBe("applied");
    expect(editor.state.doc.textContent).toBe("Say hello team");
    controller.destroy();
  });
  it("keeps a proposal pending if newer keystrokes change the text it would delete", async () => {
    const { editor, controller } = setup();
    const result = await run(controller, command("editor.replaceRange", { blockId: "first", quote: "world", content: { markdown: "team" } }), "propose");
    editor.view.dispatch(editor.state.tr.insertText("new ", 9));
    expect(await controller.accept(result.proposalId!, { kind: "user", id: "ana", name: "Ana" })).toMatchObject({ status: "failed", reason: "changed-range" });
    expect(editor.state.doc.textContent).toBe("hello wonew rld");
    expect(controller.snapshot().proposals).toHaveLength(1);
    controller.destroy();
  });
  it("maps an insertion point consistently when a person types exactly there", async () => {
    const { editor, controller } = setup();
    const result = await run(controller, command("editor.insert", { at: { type: "block", blockId: "first", quote: "hello" }, content: { markdown: " agent" } }), "propose");
    editor.view.dispatch(editor.state.tr.insertText(" human", 6));
    expect((await controller.accept(result.proposalId!, { kind: "user", id: "ana", name: "Ana" })).status).toBe("applied");
    expect(editor.state.doc.textContent).toBe("hello human agent world");
    controller.destroy();
  });
  it("never selects an arbitrary repeated quote in the identified block", async () => {
    const { editor, controller } = setup("repeat repeat");
    const result = await run(controller, command("editor.replaceRange", { blockId: "first", quote: "repeat", content: { markdown: "one" } }));
    expect(result).toMatchObject({ status: "proposed", reason: "missing-anchor" });
    expect(controller.snapshot().proposals[0]?.note).toContain("ambiguous");
    expect(editor.state.doc.textContent).toBe("repeat repeat");
    controller.destroy();
  });
  it("appends a missing anchor proposal with a visible explanatory note", async () => {
    const { editor, controller } = setup();
    const result = await run(controller, command("editor.replaceRange", { blockId: "missing", quote: "old", content: { markdown: "new" } }));
    expect(result).toMatchObject({ status: "proposed", reason: "missing-anchor" });
    expect(controller.snapshot().proposals[0]?.note).toContain("anchor");
    expect(editor.state.doc.textContent).toBe("hello world");
    await controller.accept(result.proposalId!, { kind: "user", id: "ana", name: "Ana" });
    expect(editor.state.doc.textContent).toBe("hello worldnew");
    controller.destroy();
  });
  it("shows streaming presence, coalesces chunks, and protects typing before completion", async () => {
    const { editor, controller } = setup();
    expect((await run(controller, command("editor.insert", { at: { type: "block", blockId: "first", quote: "hello" }, content: { markdown: " big" }, stream: { id: "stream" } }))).status).toBe("proposed");
    expect(controller.snapshot().writing).toBe(true);
    editor.view.dispatch(editor.state.tr.insertText("!", 6));
    const result = await run(controller, command("editor.insert", { at: { type: "block", blockId: "first", quote: "hello" }, content: { markdown: " team" }, stream: { id: "stream", complete: true } }, "cmd-2"));
    expect(result).toMatchObject({ status: "proposed", reason: "typing" });
    expect(controller.snapshot().writing).toBe(false);
    expect(editor.state.doc.textContent).toBe("hello! world");
    expect(controller.snapshot().proposals[0]?.preview).toBe(" big team");
    controller.destroy();
  });
  it("retains stream collision evidence when the final chunk arrives after the typing interval", async () => {
    vi.useFakeTimers();
    const { editor, controller } = setup();
    await run(controller, command("editor.insert", { at: { type: "block", blockId: "first", quote: "hello" }, content: { markdown: " big" }, stream: { id: "stream" } }));
    editor.view.dispatch(editor.state.tr.insertText("!", 6));
    vi.advanceTimersByTime(10000);
    const result = await run(controller, command("editor.insert", { at: { type: "block", blockId: "first", quote: "hello" }, content: { markdown: " team" }, stream: { id: "stream", complete: true } }, "finish"));
    expect(result).toMatchObject({ status: "proposed", reason: "typing" });
    expect(editor.state.doc.textContent).toBe("hello! world");
    controller.destroy();
    vi.useRealTimers();
  });
  it("delivers range comments to the app only after human acceptance and records audit metadata", async () => {
    const { editor } = setup();
    const onComment = vi.fn();
    const onDecision = vi.fn();
    const controller = new EditorAgentController(editor, { onComment, onProposalDecision: onDecision });
    const result = await run(controller, command("editor.commentOnRange", { blockId: "first", quote: "world", comment: "Please review" }), "propose");
    expect(onComment).not.toHaveBeenCalled();
    await controller.accept(result.proposalId!, { kind: "user", id: "ana", name: "Ana" });
    expect(onComment).toHaveBeenCalledWith(expect.objectContaining({ text: "world", comment: "Please review", from: 7, to: 12 }));
    expect(onDecision).toHaveBeenCalledWith(expect.objectContaining({ decision: "accepted", actor: { kind: "user", id: "ana", name: "Ana" }, timestamp: expect.any(String) }));
    controller.destroy();
  });
  it("awaits comment callbacks and keeps a failed accepted comment available for retry", async () => {
    const { editor } = setup();
    const controller = new EditorAgentController(editor, { onComment: async () => { throw new Error("Comment save failed"); } });
    const result = await run(controller, command("editor.commentOnRange", { blockId: "first", quote: "world", comment: "Review" }), "propose");
    expect(await controller.accept(result.proposalId!, { kind: "user", id: "ana", name: "Ana" })).toMatchObject({ status: "failed", reason: "Comment save failed" });
    expect(controller.snapshot().proposals).toHaveLength(1);
    expect(editor.state.doc.textContent).toBe("hello world");
    controller.destroy();
  });
  it("fails explicitly after unmount or abort and clears every transient preview", async () => {
    const { editor, controller } = setup();
    await run(controller, command("editor.appendSection", { content: { markdown: "Pending" } }), "propose");
    controller.destroy();
    expect(await run(controller, command("editor.appendSection", { content: { markdown: "Late" } }))).toMatchObject({ status: "failed", reason: "unmounted" });
    expect(editor.view.dom.querySelector('[data-agent-suggestion]')).toBeNull();
    expect(editor.state.doc.textContent).toBe("hello world");
  });
});
