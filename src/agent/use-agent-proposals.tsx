"use client";

import { useKitMessages } from "../providers/kit-messages";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { PropertyProposal, RecordProposal, type AgentProposal, type AgentProposalEvent } from "./proposal";
import type { AgentCommand, AgentResult } from "./types";

export interface AgentTargetProps {
  instanceId: string;
  target?: AgentCommand["target"];
  version?: number | (() => number);
}

export interface AgentProposalTargetProps extends AgentTargetProps {
  reviewer: AgentCommand["actor"];
  onProposalDecision?: (event: AgentProposalEvent) => Promise<void> | void;
}

/** Props of an adapter whose commands only change the view: nobody has to be named to review them. */
export type AgentViewTargetProps = AgentTargetProps & Partial<Pick<AgentProposalTargetProps, "reviewer" | "onProposalDecision">>;

type HandlerContext = { command: AgentCommand; decision: "apply" | "propose" | "requireApproval" | "deny"; signal: AbortSignal };
interface PendingProposal {
  proposal: AgentProposal;
  version?: number;
  apply: () => Promise<void | AgentResult> | void | AgentResult;
  applied?: boolean;
  identity: string;
  signal: AbortSignal;
}

function identityOf({ instanceId, target }: AgentTargetProps): string {
  const identity = !target ? null : "record" in target ? ["record", target.record.type, target.record.id, target.field ?? null] : ["view", target.view, target.instance ?? null];
  return JSON.stringify([instanceId, identity]);
}

/** Shared proposal lifecycle for optional adapters: retain drafts, prevent stale acceptance and emit human audit events. */
export function useAgentProposals(props: AgentViewTargetProps) {
  const t = useKitMessages();
  const [pending, setPending] = useState<PendingProposal | null>(null);
  const current = useRef(props);
  useLayoutEffect(() => { current.current = props; });
  const readVersion = () => typeof current.current.version === "function" ? current.current.version() : current.current.version;
  const pendingRef = useRef(pending);
  async function handle(context: HandlerContext, apply: PendingProposal["apply"], description: string, value?: ReactNode): Promise<AgentResult> {
    if (context.signal.aborted) return { status: "failed", reason: "target_unmounted" };
    if (context.decision === "deny") return { status: "rejected", reason: "denied" };
    if (context.decision === "apply") return await apply() ?? { status: "applied" };
    if (pendingRef.current) return { status: "rejected", reason: "pending-proposal" };
    const proposal = { id: `${context.command.id}:proposal`, commandId: context.command.id, actor: context.command.actor, description, value };
    const next = { proposal, version: readVersion(), apply, identity: identityOf(current.current), signal: context.signal };
    pendingRef.current = next;
    setPending(next);
    return { status: "proposed", proposalId: proposal.id };
  }
  async function decide(event: AgentProposalEvent) {
    const suggestion = pendingRef.current;
    if (!suggestion || suggestion.proposal.id !== event.proposalId) return;
    const assertOrigin = () => {
      // A record switch must never send an old proposal through the new record's write or audit callbacks.
      if (suggestion.identity !== identityOf(current.current)) throw new Error("target_changed");
      if (suggestion.signal.aborted) throw new Error("target_unmounted");
    };
    assertOrigin();
    // A failed audit callback may be retried, but cannot relabel an already-applied write as rejected.
    if (suggestion.applied && event.decision === "rejected") throw new Error("already-applied");
    if (event.decision === "accepted" && !suggestion.applied) {
      if (suggestion.version !== readVersion()) throw new Error("stale");
      const result = await suggestion.apply();
      if (result && result.status !== "applied") throw new Error(result.reason ?? "Could not apply suggestion");
      suggestion.applied = true;
    }
    // An application write may finish after navigation; its audit still belongs to the originating target.
    assertOrigin();
    await current.current.onProposalDecision?.(event);
    pendingRef.current = null;
    setPending(null);
  }
  // An absent person leaves the proposal visible but cannot become an approval.
  const reviewer = props.reviewer ?? { kind: "agent" as const, id: "unassigned", name: t("Awaiting reviewer") };
  return {
    handle,
    propertyProposal: pending ? <PropertyProposal proposal={pending.proposal} reviewer={reviewer} onDecision={decide} /> : null,
    recordProposal: pending ? <RecordProposal proposal={pending.proposal} reviewer={reviewer} onDecision={decide} /> : null,
  };
}

