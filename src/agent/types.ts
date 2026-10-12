import type { ManifestAction, ManifestComponent } from "../manifest/types";

/** Portable command envelope. Applications authorize and persist its effects. */
export interface AgentCommand {
  id: string;
  idempotencyKey: string;
  target: { record: { type: string; id: string }; field?: string } | { view: string; instance?: string };
  action: string;
  args: unknown;
  actor: { kind: "agent" | "user"; id: string; name: string };
  baseVersion?: number;
  kitVersion?: string;
  schemaVersion?: number;
}

/** Explicit outcome; proposals have not persisted any application data. */
export interface AgentResult {
  status: "applied" | "proposed" | "rejected" | "failed";
  reason?: string;
  version?: number;
  proposalId?: string;
}

export type AgentDecision = "apply" | "propose" | "requireApproval" | "deny";
/** Project-level trust settings. Destructive actions always retain the approval floor. */
export interface AgentPolicy {
  actions?: Record<string, AgentDecision>;
  defaults?: Partial<Record<"data" | "view", AgentDecision>>;
}

export interface AgentValidationError { path: string; code: string; message: string; expected?: string }
export type AgentValidation = { ok: true; command: AgentCommand; action: ManifestAction; component: ManifestComponent } | { ok: false; errors: AgentValidationError[]; version?: number };

/** Handler context is local delivery state, never an authorization grant. */
export interface AgentActionContext { command: AgentCommand; decision: AgentDecision; signal: AbortSignal }
export type AgentActionHandler = (args: unknown, context: AgentActionContext) => AgentResult | void | Promise<AgentResult | void>;
export interface AgentTargetHandlers {
  target?: AgentCommand["target"];
  version?: number | (() => number);
  actions: Record<string, AgentActionHandler>;
}
