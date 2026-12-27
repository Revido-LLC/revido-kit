"use client";

import { useState } from "react";
import { stepDotsActions } from "../../components/step-dots/step-dots.actions";
import { StepDots, type StepDotsProps } from "../../components/step-dots/step-dots";
import { useKitMessages } from "../../providers/kit-messages";
import { useAgentTarget } from "../bridge";
import { useAgentProposals, type AgentViewTargetProps } from "../use-agent-proposals";
import { useCurrentProps } from "./use-current-props";

/** Optional agent adapter for StepDots. Enforces bounded integer steps and disabled state. */
export function AgentStepDots(props: StepDotsProps & AgentViewTargetProps) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, ...dots } = props;
  const [localStep, setLocalStep] = useState(dots.defaultStep ?? 1);
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const dotsRef = useCurrentProps(dots);
  const change = (next: number) => {
    const current = dotsRef.current;
    if (current.step === undefined) setLocalStep(next);
    current.onStepChange?.(next);
  };
  useAgentTarget(stepDotsActions, instanceId, { target, version, actions: {
    "stepDots.goTo": ({ step: nextStep }, context) => {
      const current = dotsRef.current;
      const total = Number.isFinite(current.count) ? Math.floor(current.count) : 0;
      if (current.isDisabled || total <= 1) return { status: "rejected", reason: "disabled" };
      if (!Number.isInteger(nextStep) || nextStep < 1 || nextStep > total) return { status: "rejected", reason: "out-of-bounds" };
      return proposals.handle(context, () => {
        const latest = dotsRef.current;
        const latestTotal = Number.isFinite(latest.count) ? Math.floor(latest.count) : 0;
        if (latest.isDisabled || latestTotal <= 1) return { status: "rejected", reason: "disabled" };
        if (!Number.isInteger(nextStep) || nextStep < 1 || nextStep > latestTotal) return { status: "rejected", reason: "out-of-bounds" };
        change(nextStep);
      }, t("Step {current} of {total}", { current: nextStep, total }));
    },
  } });
  return <div data-slot="agent-step-dots" className="flex min-w-0 flex-col gap-3">{proposals.recordProposal}<StepDots {...dots} step={dots.step ?? localStep} onStepChange={change} /></div>;
}
