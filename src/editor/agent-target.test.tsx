// @vitest-environment jsdom
import { StrictMode, useEffect } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { AgentBridge, useAgentBridge } from "../agent/bridge";
import type { AgentCommand, AgentResult } from "../agent/types";
import type { KitManifest } from "../manifest/types";
import { Editor } from "./editor";
import { editorActions } from "./editor.actions";

const manifest = { kitVersion: "0.1.0", schemaVersion: 1, components: [{ name: "Editor", slug: "editor", actions: Object.entries(editorActions.actions).map(([name, action]) => ({ name, ...action })) }] } as KitManifest;
const reviewer: AgentCommand["actor"] = { kind: "user", id: "ana", name: "Ana" };
const target: AgentCommand["target"] = { record: { type: "document", id: "doc" }, field: "body" };
let run: (cmd: AgentCommand) => Promise<AgentResult>;
function Client() { const bridge = useAgentBridge()!; useEffect(() => { run = bridge.run; }, [bridge]); return null; }
const command = (action = "editor.appendSection", args: unknown = { content: { markdown: "Suggested" } }): AgentCommand => ({ id: "cmd", idempotencyKey: "cmd", target, action, args, actor: { kind: "agent", id: "rev", name: "Rev" } });
beforeAll(() => {
  const rect = () => ({ x: 0, y: 0, top: 0, bottom: 16, left: 0, right: 120, width: 120, height: 16, toJSON: () => ({}) } as DOMRect);
  Range.prototype.getBoundingClientRect = rect;
  Range.prototype.getClientRects = () => [rect()] as unknown as DOMRectList;
});
afterEach(cleanup);

describe("EditorAgentTarget", () => {
  it("renders transient suggestions and exposes human Accept and Reject with audit metadata", async () => {
    const onChange = vi.fn(); const onDecision = vi.fn();
    render(<AgentBridge manifest={manifest}><Client /><Editor aria-label="Doc" defaultMarkdown="Original" onChange={onChange} agent={{ instanceId: "description", target, reviewer, onProposalDecision: onDecision }} /></AgentBridge>);
    let result!: AgentResult;
    await act(async () => { result = await run(command()); });
    expect(result.status).toBe("proposed");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Doc" })).toHaveTextContent("OriginalSuggested");
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ markdown: "Original\n\nSuggested" })));
    expect(onDecision).toHaveBeenCalledWith(expect.objectContaining({ actor: reviewer, decision: "accepted", timestamp: expect.any(String) }));
    expect(screen.queryByRole("button", { name: "Accept suggestion" })).toBeNull();
  });
  it("shows writing presence for streams and removes the marker when the stream finishes", async () => {
    render(<AgentBridge manifest={manifest}><Client /><Editor aria-label="Doc" agent={{ instanceId: "description", target, reviewer }} /></AgentBridge>);
    await act(async () => { await run(command("editor.insert", { at: { type: "end" }, content: { markdown: "Hello" }, stream: { id: "stream" } })); });
    expect(screen.getByRole("status")).toHaveTextContent("Rev is writing…");
    await act(async () => { await run({ ...command("editor.insert", { at: { type: "end" }, content: { markdown: " world" }, stream: { id: "stream", complete: true } }), id: "finish", idempotencyKey: "finish" }); });
    expect(screen.queryByText("Rev is writing…")).toBeNull();
    expect(screen.getByText("Hello world")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reject suggestion" }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Doc" })).not.toHaveTextContent("Hello world"));
  });
  it("survives StrictMode effect replay and reports target unmount during preflight", async () => {
    let finish!: () => void;
    const gate = new Promise<void>((done) => { finish = done; });
    const page = render(<StrictMode><AgentBridge manifest={manifest} onCommand={() => gate}><Client /><Editor aria-label="Doc" agent={{ instanceId: "description", target, reviewer }} /></AgentBridge></StrictMode>);
    const pending = run(command());
    page.unmount(); finish();
    expect(await pending).toMatchObject({ status: "failed", reason: "target_unmounted" });
  });
});
