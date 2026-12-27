"use client";

import { propertyNumberActions } from "../../components/property/property-number.actions";
import { PropertyNumber, type PropertyNumberProps } from "../../components/property/property-number";
import { useKitMessages } from "../../providers/kit-messages";
import { useAgentTarget } from "../bridge";
import { useAgentProposals, type AgentProposalTargetProps } from "../use-agent-proposals";
import { useCurrentProps } from "./use-current-props";

function numberFailure(control: PropertyNumberProps, value: number | null): string | undefined {
  if (control.isDisabled) return "disabled";
  if (value !== null && (!Number.isFinite(value) || (control.min !== undefined && value < control.min) || (control.max !== undefined && value > control.max))) return "out-of-bounds";
}

/** Optional agent adapter for bounded, localized numeric properties. The application owns persistence. */
export function AgentPropertyNumber(props: PropertyNumberProps & AgentProposalTargetProps) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, ...control } = props;
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const controlRef = useCurrentProps(control);
  useAgentTarget(propertyNumberActions, instanceId, { target, version, actions: {
    "propertyNumber.set": async ({ value }, context) => {
      const failure = numberFailure(control, value);
      if (failure) return { status: "rejected", reason: failure };
      return proposals.handle(context, async () => {
        const current = controlRef.current;
        const failure = numberFailure(current, value);
        if (failure) return { status: "rejected", reason: failure };
        await current.onChange(value);
      }, t("set {label} to {value}", { label: control.label.toLowerCase(), value: value ?? t("None") }), value ?? t("None"));
    },
  } });
  return <div data-slot="agent-property-number" className="flex min-w-0 flex-col gap-1"><PropertyNumber {...control} />{proposals.propertyProposal}</div>;
}
