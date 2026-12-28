import type { AgentManifest } from "../manifest/types";
import { resolvePolicy } from "./policy";
import { validateCommand } from "./validate-command";
import type { AgentCommand, AgentPolicy, AgentResult, AgentTargetHandlers } from "./types";

export interface AgentRuntimeOptions {
  manifest: AgentManifest;
  policy?: AgentPolicy;
  onCommand?: (command: AgentCommand) => AgentResult | void | Promise<AgentResult | void>;
  onResult?: (command: AgentCommand, result: AgentResult) => void;
}
interface Target { component: string; instanceId: string; identity: string; read: () => AgentTargetHandlers; abort: AbortController; queue: Promise<unknown> }
const canonical = (input: unknown): string => Array.isArray(input) ? `[${input.map(canonical).join(",")}]` : input && typeof input === "object" ? `{${Object.keys(input).sort().map((key) => `${JSON.stringify(key)}:${canonical((input as Record<string, unknown>)[key])}`).join(",")}}` : JSON.stringify(input) ?? "null";
/** Stable local target identity; JSON object ordering never changes its meaning. */
export const targetIdentity = (target?: AgentCommand["target"]): string => canonical(target ?? null);
const versionOf = (target: Target) => { const version = target.read().version; return typeof version === "function" ? version() : version; };

/** In-memory delivery only: mounted lifetimes, idempotent replay and explicit failures. */
export class AgentRuntime {
  private targets = new Set<Target>();
  private cache = new Map<string, { fingerprint: string; result: Promise<AgentResult>; complete: boolean }>();
  private mounted = true;
  constructor(private currentOptions: AgentRuntimeOptions) {}
  private options(): AgentRuntimeOptions { return this.currentOptions; }
  setOptions(options: AgentRuntimeOptions): void { this.currentOptions = options; }

  activate(): void { this.mounted = true; }
  register(component: string, instanceId: string, read: () => AgentTargetHandlers): () => void {
    const target: Target = { component, instanceId, identity: targetIdentity(read().target), read, abort: new AbortController(), queue: Promise.resolve() };
    this.targets.add(target);
    return () => { this.targets.delete(target); target.abort.abort(); };
  }
  dispose(): void { this.mounted = false; for (const target of this.targets) target.abort.abort(); this.targets.clear(); this.cache.clear(); }

  run = async (input: AgentCommand): Promise<AgentResult> => {
    if (!this.mounted) return { status: "failed", reason: "bridge_unmounted" };
    const checked = validateCommand(this.options().manifest, input);
    if (!checked.ok) return { status: "rejected", reason: checked.errors.map((error) => `${error.path}: ${error.message}`).join(" ") };
    const command = checked.command;
    const key = canonical([command.actor.kind, command.actor.id, command.idempotencyKey]);
    const effect = Object.fromEntries(Object.entries(command).filter(([name]) => name !== "id"));
    const fingerprint = canonical(effect);
    const cached = this.cache.get(key);
    if (cached) return cached.fingerprint === fingerprint ? cached.result : { status: "rejected", reason: "idempotency_conflict" };
    // Insert the promise before execution so simultaneous retries share one delivery.
    const result = Promise.resolve().then(() => this.deliver(command, checked.component.name)).catch((error: unknown): AgentResult => ({ status: "failed", reason: error instanceof Error ? error.message : "command_failed" }));
    const entry = { fingerprint, result, complete: false };
    this.cache.set(key, entry);
    const outcome = await result;
    entry.complete = true;
    if (outcome.status === "failed" || outcome.status === "rejected") this.cache.delete(key);
    while (this.cache.size > 500) {
      const oldest = [...this.cache].find(([, value]) => value.complete);
      if (!oldest) break;
      this.cache.delete(oldest[0]);
    }
    try { this.options().onResult?.(command, outcome); } catch { /* Audit callback failures must not misreport an already delivered effect. */ }
    return outcome;
  };

  private async deliver(command: AgentCommand, component: string): Promise<AgentResult> {
    const matches = [...this.targets].filter((target) => {
      if (target.component !== component || !Object.hasOwn(target.read().actions, command.action)) return false;
      const identity = target.read().target;
      if (identity) return canonical(identity) === canonical(command.target);
      if (!("view" in command.target)) return false;
      if (command.target.instance) return command.target.instance === target.instanceId;
      return command.target.view.toLowerCase().replaceAll("-", "") === component.toLowerCase().replaceAll("-", "");
    });
    if (matches.length !== 1) return { status: "failed", reason: matches.length ? "ambiguous_target" : "target_unmounted" };
    const target = matches[0]!;
    const execute = async (): Promise<AgentResult> => {
      const validate = () => validateCommand(this.options().manifest, command, versionOf(target));
      const currentFailure = (): AgentResult | undefined => !this.targets.has(target) || target.abort.signal.aborted || !this.mounted ? { status: "failed", reason: "target_unmounted" } : targetIdentity(target.read().target) !== target.identity ? { status: "failed", reason: "target_changed" } : undefined;
      const rejected = (checked: ReturnType<typeof validateCommand>): AgentResult => !checked.ok ? { status: "rejected", reason: checked.errors.some((error) => error.code === "stale") ? "stale" : checked.errors.map((error) => error.message).join(" "), ...(checked.version !== undefined ? { version: checked.version } : {}) } : { status: "failed", reason: "invalid_validation" };
      const initialFailure = currentFailure(); if (initialFailure) return initialFailure;
      let checked = validate();
      if (!checked.ok) return rejected(checked);
      let decision = resolvePolicy(this.options().policy ?? {}, checked.action);
      if (decision === "deny") return { status: "rejected", reason: "policy_denied" };
      const appResult = await this.options().onCommand?.(command);
      const preflightFailure = currentFailure(); if (preflightFailure) return preflightFailure;
      // A user may type while app preflight awaits authorization. Recheck before delivery.
      checked = validate();
      if (!checked.ok) return rejected(checked);
      decision = resolvePolicy(this.options().policy ?? {}, checked.action);
      if (decision === "deny") return { status: "rejected", reason: "policy_denied" };
      if (appResult) return appResult.status === "applied" && decision !== "apply" ? { status: "rejected", reason: decision === "requireApproval" ? "approval_required" : "proposal_required" } : appResult;
      const handler = target.read().actions[command.action];
      if (!handler) return { status: "failed", reason: "action_unmounted" };
      const result = await handler(command.args, { command, decision, signal: target.abort.signal });
      const deliveryFailure = currentFailure(); if (deliveryFailure) return deliveryFailure;
      if (result?.status === "applied" && decision !== "apply") return { status: "failed", reason: "handler_ignored_approval" };
      return result ?? { status: decision === "apply" ? "applied" : "proposed", ...(versionOf(target) !== undefined ? { version: versionOf(target) } : {}) };
    };
    let onAbort!: () => void;
    const abort = new Promise<AgentResult>((resolve) => { onAbort = () => resolve({ status: "failed", reason: "target_unmounted" }); target.abort.signal.addEventListener("abort", onAbort, { once: true }); });
    const delivery = target.queue.then(execute);
    target.queue = delivery.catch(() => undefined);
    try { return await Promise.race([delivery, abort]); }
    finally { target.abort.signal.removeEventListener("abort", onAbort); }
  }
}
