"use client";

import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { manifest as kitManifest } from "../manifest";
import type { KitManifest } from "../manifest/types";
import { AgentRuntime, targetIdentity, type AgentRuntimeOptions } from "./runtime";
import type { AgentCommand, AgentPolicy, AgentResult, AgentTargetHandlers } from "./types";
import { agentCommandSchema, validateCommand } from "./validate-command";

const Context = createContext<AgentRuntime | null>(null);
const bridges: AgentRuntime[] = [];
interface ModelContext {
  registerTool(tool: { name: string; description: string; inputSchema: unknown; execute(input: unknown): Promise<AgentResult> }): void;
  unregisterTool(name: string): void;
}
const modelContext = (): ModelContext | undefined => {
  if (typeof navigator === "undefined") return undefined;
  const context = (navigator as Navigator & { modelContext?: ModelContext }).modelContext;
  return typeof context?.registerTool === "function" && typeof context?.unregisterTool === "function" ? context : undefined;
};
const encodeName = (value: string) => Array.from(value).map((char) => char.codePointAt(0)!.toString(16)).join("_");
const ManifestContext = createContext<{ manifest: KitManifest; bridgeId: string } | null>(null);

export interface AgentBridgeProps {
  children: ReactNode;
  manifest?: KitManifest;
  policy?: AgentPolicy;
  /** App-owned preflight for permissions and persistence. A returned result stops local delivery. */
  onCommand?: AgentRuntimeOptions["onCommand"];
  onResult?: AgentRuntimeOptions["onResult"];
}

/** Optional local delivery provider. Register targets inside it; apps own authorization. */
export function AgentBridge({ children, manifest = kitManifest, policy, onCommand, onResult }: AgentBridgeProps) {
  const [runtime] = useState(() => new AgentRuntime({ manifest, policy, onCommand, onResult }));
  const bridgeId = `b_${encodeName(useId())}`;
  useLayoutEffect(() => { runtime.setOptions({ manifest, policy, onCommand, onResult }); }, [runtime, manifest, policy, onCommand, onResult]);
  useEffect(() => {
    runtime.activate(); bridges.push(runtime);
    return () => { const index = bridges.indexOf(runtime); if (index >= 0) bridges.splice(index, 1); runtime.dispose(); };
  }, [runtime]);
  return <Context.Provider value={runtime}><ManifestContext.Provider value={{ manifest, bridgeId }}>{children}</ManifestContext.Provider></Context.Provider>;
}

/** Access the nearest bridge without creating a global application dependency. */
export function useAgentBridge(): { run(command: AgentCommand): Promise<AgentResult> } | null {
  return useContext(Context);
}

/** Register one mounted component identity; handlers and readable versions stay current. */
export function useAgentTarget(component: string, instanceId: string, handlers: AgentTargetHandlers): void {
  const runtime = useContext(Context);
  const meta = useContext(ManifestContext);
  const latest = useRef(handlers);
  useLayoutEffect(() => { latest.current = handlers; }, [handlers]);
  const source = meta?.manifest;
  const bridgeId = meta?.bridgeId;
  const identity = targetIdentity(handlers.target);
  useEffect(() => {
    if (!runtime) return;
    return runtime.register(component, instanceId, () => latest.current);
  }, [runtime, component, instanceId, identity]);
  useEffect(() => {
    if (!runtime || !source) return;
    const web = modelContext();
    const registered: string[] = [];
    if (web) for (const action of source?.components.find((entry) => entry.name === component)?.actions ?? []) {
      if (!Object.hasOwn(latest.current.actions, action.name)) continue;
      const name = `kit_${bridgeId}_${encodeName(component)}_${encodeName(instanceId)}_${encodeName(action.name)}`;
      try {
        web.registerTool({ name, description: action.describe, inputSchema: { ...agentCommandSchema, properties: { ...agentCommandSchema.properties, action: { const: action.name }, args: action.args } }, execute: async (input) => {
          const checked = validateCommand(source, input);
          if (!checked.ok) return { status: "rejected", reason: checked.errors.map((error) => error.message).join(" ") };
          const command = checked.command;
          if (command.action !== action.name) return { status: "rejected", reason: "wrong_action" };
          const expected = latest.current.target;
          if (expected ? targetIdentity(command.target) !== targetIdentity(expected) : !("view" in command.target) || command.target.instance !== instanceId) return { status: "rejected", reason: "wrong_target" };
          return runtime.run(command);
        } });
        registered.push(name);
      } catch { /* Unsupported experimental browser registrations leave the JS bridge available. */ }
    }
    return () => { for (const name of registered) { try { web?.unregisterTool(name); } catch { /* A browser may tear down its model context first. */ } } };
  }, [runtime, component, instanceId, source, bridgeId, identity]);
}

/** Explicit JS entry point for a script in the page; no global object is installed. */
export const kit = { agent: { run: (command: AgentCommand): Promise<AgentResult> => bridges.at(-1)?.run(command) ?? Promise.resolve({ status: "failed", reason: "bridge_unmounted" }) } };
