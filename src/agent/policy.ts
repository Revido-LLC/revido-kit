import type { ManifestAction } from "../manifest/types";
import type { AgentDecision, AgentPolicy } from "./types";

/** Resolve project trust; denying is allowed, lowering destructive approval is not. */
export function resolvePolicy(policy: AgentPolicy, action: ManifestAction): AgentDecision {
  const decision = policy.actions?.[action.name] ?? policy.defaults?.[action.kind] ?? (action.kind === "data" ? "propose" : "apply");
  if (!["apply", "propose", "requireApproval", "deny"].includes(decision)) return "deny";
  if (decision === "deny") return "deny";
  return action.risk === "destructive" ? "requireApproval" : decision;
}
