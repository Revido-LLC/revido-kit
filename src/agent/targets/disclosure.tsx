"use client";

import { useState } from "react";
import { disclosureActions } from "../../components/disclosure/disclosure.actions";
import { Disclosure, type DisclosureProps } from "../../components/disclosure/disclosure";
import { useKitMessages } from "../../providers/kit-messages";
import { useAgentTarget } from "../bridge";
import { useAgentProposals, type AgentViewTargetProps } from "../use-agent-proposals";
import { useCurrentProps } from "./use-current-props";

/** Optional agent adapter for collapsible sections. Explicit expanded values are safe to retry. */
export function AgentDisclosure(props: DisclosureProps & AgentViewTargetProps) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, ...disclosure } = props;
  const [localExpanded, setLocalExpanded] = useState(disclosure.defaultExpanded ?? true);
  const expanded = disclosure.isExpanded ?? localExpanded;
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const disclosureRef = useCurrentProps(disclosure);
  const change = (next: boolean) => {
    const current = disclosureRef.current;
    if (current.isExpanded === undefined) setLocalExpanded(next);
    current.onExpandedChange?.(next);
  };
  useAgentTarget(disclosureActions, instanceId, { target, version, actions: {
    "disclosure.toggle": (args, context) => {
      const next = args.expanded ?? !expanded;
      return proposals.handle(context, () => { change(next); }, next ? t("expand this section") : t("collapse this section"));
    },
  } });
  return <div data-slot="agent-disclosure" className="flex min-w-0 flex-col gap-3">{proposals.recordProposal}<Disclosure {...disclosure} isExpanded={expanded} onExpandedChange={change} /></div>;
}
