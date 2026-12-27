"use client";

import { useKitMessages } from "../providers/kit-messages";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "../components/button/button";
import { RecordDecisionBar } from "../components/record-drawer/record-actions";
import type { KitMessageKey } from "../lib/messages";
import type { AgentCommand } from "./types";

/** A human decision that applications may persist to their own audit log. */
export interface AgentProposalEvent {
  proposalId: string;
  commandId: string;
  decision: "accepted" | "rejected";
  actor: AgentCommand["actor"];
  timestamp: string;
}

export interface AgentProposal {
  id: string;
  commandId: string;
  actor: AgentCommand["actor"];
  description: string;
  value?: ReactNode;
}

export interface ProposalProps {
  proposal: AgentProposal;
  /** Decisions always belong to a person, even when application policy allows automatic changes. */
  reviewer: AgentCommand["actor"];
  /** Await authorization/persistence here; a failure keeps the suggestion available for retry. */
  onDecision: (event: AgentProposalEvent) => Promise<void> | void;
}

const decisionFailureReasons: Record<string, KitMessageKey> = {
  target_changed: "This suggestion belongs to a different record or field.",
  target_unmounted: "This suggestion's target is no longer mounted.",
  stale: "This record changed. Review a new suggestion.",
  disabled: "This control is disabled.",
  "invalid-option": "The suggested option is no longer available.",
  "invalid-selection-mode": "The selection mode changed.",
  "out-of-bounds": "The suggested value is outside the current bounds.",
  "invalid-tab": "The suggested tab is no longer available.",
  "navigation-boundary": "There is no record in the suggested direction.",
  "drawer-closed": "This drawer is closed.",
};

function useProposalDecision({ proposal, reviewer, onDecision }: ProposalProps) {
  const t = useKitMessages();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const human = reviewer.kind === "user";
  async function decide(decision: AgentProposalEvent["decision"]) {
    if (!human || busy.current) return false;
    busy.current = true;
    setPending(true);
    setError(null);
    try {
      await onDecision({ proposalId: proposal.id, commandId: proposal.commandId, decision, actor: reviewer, timestamp: new Date().toISOString() });
      return true;
    } catch (failure) {
      setError(t(decisionFailureReasons[failure instanceof Error ? failure.message : ""] ?? "Try again."));
      return false;
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  return { pending, error, human, decide };
}

/** Ghost property value with explicit, auditable Accept/Reject decisions. The stored value stays unchanged until the app accepts. */
export function PropertyProposal(props: ProposalProps) {
  const t = useKitMessages();
  const { pending, error, human, decide } = useProposalDecision(props);
  return <div data-slot="property-proposal" className="flex flex-col gap-1">
    <div role="status" className="flex flex-wrap items-center justify-end gap-2 rounded-control border border-primary/20 bg-primary-subtle px-2 py-1 text-xs text-foreground-secondary">
      <span>{t("{actor} suggests", { actor: props.proposal.actor.name })} <span data-slot="agent-ghost-value" className="font-medium text-primary-text">{props.proposal.value ?? props.proposal.description}</span></span>
      <Button variant="ghost" size="xs" aria-label={t("Reject suggestion")} disabled={!human || pending} onPress={() => { void decide("rejected"); }}>{t("Reject")}</Button>
      <Button variant="secondary" size="xs" aria-label={t("Accept suggestion")} disabled={!human || pending} loading={pending} onPress={() => { void decide("accepted"); }}>{t("Accept")}</Button>
    </div>
    {error ? <p role="alert" className="m-0 text-xs text-destructive">{t("Couldn't save the decision. {error}", { error })}</p> : null}
  </div>;
}

/** Record-level suggestion rendered through the same decision bar used for human record workflows. */
export function RecordProposal(props: ProposalProps) {
  const t = useKitMessages();
  const { pending, error, human, decide } = useProposalDecision(props);
  const blocked = !human || pending;
  const complete = async (decision: AgentProposalEvent["decision"]) => { if (!await decide(decision)) throw new Error("Could not save the decision"); };
  return <div data-slot="record-proposal" className="flex flex-col gap-1">
    <RecordDecisionBar message={t("{actor} suggests {description}", { actor: props.proposal.actor.name, description: props.proposal.description })} secondary={{ label: t("Reject"), isDisabled: blocked, disabledReason: !human ? t("A person must review this suggestion") : undefined, onPress: () => complete("rejected") }} primary={{ label: t("Accept"), isDisabled: blocked, disabledReason: !human ? t("A person must review this suggestion") : undefined, onPress: () => complete("accepted") }} />
    {error ? <p role="alert" className="m-0 text-xs text-destructive">{t("Couldn't save the decision. {error}", { error })}</p> : null}
  </div>;
}
