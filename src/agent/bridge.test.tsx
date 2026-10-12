// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentBridge, kit, useAgentBridge, useAgentTarget } from "./bridge";
import type { AgentCommand, AgentResult, AgentTargetHandlers } from "./types";
import type { KitManifest } from "../manifest/types";

const manifest: KitManifest = { kitVersion: "0.1.0", schemaVersion: 1, components: [{ name: "Tabs", slug: "tabs", status: "stable", category: "navigation", import: "@revido-llc/kit", description: "Tabs", whenToUse: ["Sections"], whenNotToUse: ["Views"], props: { type: "object" }, slots: [], events: [], candidates: [], unsupported: [], readiness: "agent-actionable", actions: [{ name: "tabs.select", kind: "view", risk: "low", reversible: true, describe: "Select a tab", args: { type: "object", properties: { id: { type: "string" } }, required: ["id"], additionalProperties: false } }] }] };
const cmd = (extra: Partial<AgentCommand> = {}): AgentCommand => ({ id: "c", idempotencyKey: "once", target: { view: "tabs", instance: "demo" }, action: "tabs.select", args: { id: "activity" }, actor: { kind: "agent", id: "rev", name: "Rev" }, ...extra });
let run: (input: AgentCommand) => Promise<AgentResult>;
function Target({ handlers }: { handlers: AgentTargetHandlers }) { useAgentTarget("Tabs", "demo", handlers); return <div>Live tabs</div>; }
function Client() { const bridge = useAgentBridge()!; useLayoutEffect(() => { run = bridge.run; }, [bridge]); return null; }
afterEach(() => { cleanup(); vi.unstubAllGlobals(); delete (navigator as Navigator & { modelContext?: unknown }).modelContext; });

describe("AgentBridge", () => {
  it("delivers valid commands and deduplicates replay without changing results", async () => {
    const select = vi.fn();
    render(<AgentBridge manifest={manifest}><Client /><Target handlers={{ actions: { "tabs.select": select } }} /></AgentBridge>);
    expect(await run(cmd())).toEqual({ status: "applied" });
    expect(await kit.agent.run(cmd({ id: "retry" }))).toEqual({ status: "applied" });
    expect(select).toHaveBeenCalledTimes(1);
    expect(await run(cmd({ args: { id: "details" } }))).toMatchObject({ status: "rejected", reason: "idempotency_conflict" });
  });
  it("rejects stale commands and returns the current version without invoking a handler", async () => {
    const select = vi.fn();
    render(<AgentBridge manifest={manifest}><Client /><Target handlers={{ version: 2, actions: { "tabs.select": select } }} /></AgentBridge>);
    expect(await run(cmd({ baseVersion: 1 }))).toEqual({ status: "rejected", reason: "stale", version: 2 });
    expect(select).not.toHaveBeenCalled();
  });
  it("fails cleanly when a target disappears during application preflight", async () => {
    let finish!: () => void;
    const wait = new Promise<void>((resolve) => { finish = resolve; });
    const select = vi.fn();
    const onCommand = vi.fn(() => wait);
    const element = (visible: boolean) => <AgentBridge manifest={manifest} onCommand={onCommand}><Client />{visible && <Target handlers={{ actions: { "tabs.select": select } }} />}</AgentBridge>;
    const page = render(element(true));
    const result = run(cmd());
    await act(async () => { await Promise.resolve(); });
    expect(onCommand).toHaveBeenCalledTimes(1);
    page.rerender(element(false));
    finish();
    expect(await result).toMatchObject({ status: "failed", reason: "target_unmounted" });
    expect(select).not.toHaveBeenCalled();
  });
  it("aborts and returns failed if a target unmounts while its handler runs", async () => {
    let signal: AbortSignal | undefined;
    const pending = new Promise<void>(() => {});
    const handlers: AgentTargetHandlers = { actions: { "tabs.select": (_args, context) => { signal = context.signal; return pending; } } };
    const page = render(<AgentBridge manifest={manifest}><Client /><Target handlers={handlers} /></AgentBridge>);
    const result = run(cmd());
    await act(async () => { await Promise.resolve(); });
    page.unmount();
    expect(await result).toMatchObject({ status: "failed", reason: "target_unmounted" });
    expect(signal?.aborted).toBe(true);
  });
  it("uses refreshed handlers and rechecks the version after awaited preflight", async () => {
    let version = 1;
    let finish!: () => void;
    const preflight = new Promise<void>((resolve) => { finish = resolve; });
    const onCommand = vi.fn(() => preflight);
    const first = vi.fn(); const latest = vi.fn();
    const content = (handler: typeof first) => <AgentBridge manifest={manifest} onCommand={onCommand}><Client /><Target handlers={{ version: () => version, actions: { "tabs.select": handler } }} /></AgentBridge>;
    const page = render(content(first));
    const result = run(cmd({ baseVersion: 1 }));
    await act(async () => { await Promise.resolve(); });
    expect(onCommand).toHaveBeenCalledTimes(1);
    page.rerender(content(latest)); version = 2; finish();
    expect(await result).toEqual({ status: "rejected", reason: "stale", version: 2 });
    expect(first).not.toHaveBeenCalled(); expect(latest).not.toHaveBeenCalled();
  });
  it("lets the app reject a command and defaults to no global bridge after unmount", async () => {
    const select = vi.fn();
    const page = render(<AgentBridge manifest={manifest} onCommand={() => ({ status: "rejected", reason: "permission" })}><Client /><Target handlers={{ actions: { "tabs.select": select } }} /></AgentBridge>);
    expect(await run(cmd())).toEqual({ status: "rejected", reason: "permission" });
    expect(select).not.toHaveBeenCalled();
    page.unmount(); expect(await kit.agent.run(cmd())).toMatchObject({ status: "failed", reason: "bridge_unmounted" });
  });
  it("registers schemas with WebMCP when available and unregisters on unmount", async () => {
    const registerTool = vi.fn(); const unregisterTool = vi.fn();
    Object.defineProperty(navigator, "modelContext", { value: { registerTool, unregisterTool }, configurable: true });
    const page = render(<AgentBridge manifest={manifest}><Target handlers={{ actions: { "tabs.select": vi.fn() } }} /></AgentBridge>);
    expect(registerTool).toHaveBeenCalledTimes(1);
    const tool = registerTool.mock.calls[0]![0];
    expect(tool.inputSchema.properties.args).toEqual(manifest.components[0]!.actions[0]!.args);
    expect(await tool.execute(cmd())).toMatchObject({ status: "applied" });
    page.unmount(); expect(unregisterTool).toHaveBeenCalledWith(tool.name);
    delete (navigator as Navigator & { modelContext?: unknown }).modelContext;
  });
  it("preserves the destructive approval floor even when app preflight reports applied", async () => {
    const destructive: KitManifest = { ...manifest, components: manifest.components.map((component) => ({ ...component, actions: component.actions.map((action) => ({ ...action, risk: "destructive" })) })) };
    const select = vi.fn();
    render(<AgentBridge manifest={destructive} policy={{ actions: { "tabs.select": "apply" } }} onCommand={() => ({ status: "applied" })}><Client /><Target handlers={{ actions: { "tabs.select": select } }} /></AgentBridge>);
    expect(await run(cmd())).toMatchObject({ status: "rejected", reason: "approval_required" });
    expect(select).not.toHaveBeenCalled();
  });
  it("invalidates a command if the same mounted adapter switches target during preflight", async () => {
    let finish!: () => void;
    const preflight = new Promise<void>((resolve) => { finish = resolve; });
    const gate = vi.fn(() => preflight);
    const first = vi.fn(); const second = vi.fn();
    const content = (instance: string, handler: typeof first) => <AgentBridge manifest={manifest} onCommand={gate}><Client /><Target handlers={{ target: { view: "tabs", instance }, version: 1, actions: { "tabs.select": handler } }} /></AgentBridge>;
    const page = render(content("a", first));
    const result = run(cmd({ target: { view: "tabs", instance: "a" }, baseVersion: 1 }));
    await act(async () => { await Promise.resolve(); });
    expect(gate).toHaveBeenCalledTimes(1);
    page.rerender(content("b", second)); finish();
    expect(await result).toMatchObject({ status: "failed" });
    expect(first).not.toHaveBeenCalled(); expect(second).not.toHaveBeenCalled();
  });
  it("keeps a target mounted when only the manifest object is refreshed", async () => {
    let finish!: () => void;
    let signal: AbortSignal | undefined;
    const pending = new Promise<void>((resolve) => { finish = resolve; });
    const handlers: AgentTargetHandlers = { actions: { "tabs.select": (_args, context) => { signal = context.signal; return pending; } } };
    const content = (source: KitManifest) => <AgentBridge manifest={source}><Client /><Target handlers={handlers} /></AgentBridge>;
    const page = render(content(manifest));
    const result = run(cmd());
    await act(async () => { await Promise.resolve(); });
    page.rerender(content({ ...manifest })); finish();
    expect(await result).toMatchObject({ status: "applied" });
    expect(signal?.aborted).toBe(false);
  });
  it("uses the same record identity regardless of JSON key order in WebMCP", async () => {
    const registerTool = vi.fn(); const unregisterTool = vi.fn();
    Object.defineProperty(navigator, "modelContext", { value: { registerTool, unregisterTool }, configurable: true });
    const dataManifest: KitManifest = { ...manifest, components: manifest.components.map((component) => ({ ...component, actions: component.actions.map((action) => ({ ...action, kind: "data" })) })) };
    render(<AgentBridge manifest={dataManifest} policy={{ defaults: { data: "apply" } }}><Target handlers={{ target: { record: { type: "task", id: "1" }, field: "x" }, actions: { "tabs.select": vi.fn() } }} /></AgentBridge>);
    const tool = registerTool.mock.calls[0]![0];
    expect(await tool.execute(cmd({ target: { field: "x", record: { id: "1", type: "task" } } }))).toMatchObject({ status: "applied" });
    expect(await tool.execute({ ...cmd(), target: "invalid" })).toMatchObject({ status: "rejected" });
  });
});
