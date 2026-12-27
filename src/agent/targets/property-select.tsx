"use client";

import { propertySelectActions } from "../../components/property/property-select.actions";
import { PropertySelect, type PropertySelectProps } from "../../components/property/property-select";
import { useKitMessages } from "../../providers/kit-messages";
import { useAgentTarget } from "../bridge";
import { useAgentProposals, type AgentProposalTargetProps } from "../use-agent-proposals";
import { useCurrentProps } from "./use-current-props";

function selectFailure(control: PropertySelectProps, value: string | string[] | null): string | undefined {
  if (control.isDisabled) return "disabled";
  if ((control.selectionMode === "multiple") !== Array.isArray(value)) return "invalid-selection-mode";
  const options = control.options.flatMap((option) => "options" in option ? option.options : [option]);
  const ids = Array.isArray(value) ? value : value === null ? [] : [value];
  if ((value === null && !control.allowNone) || new Set(ids).size !== ids.length || ids.some((id) => !options.some((option) => String(option.id) === id && !option.isDisabled))) return "invalid-option";
}

/** Optional agent adapter for PropertySelect. Validates available, enabled options before proposing or applying a change. */
export function AgentPropertySelect(props: PropertySelectProps & AgentProposalTargetProps) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, ...control } = props;
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const controlRef = useCurrentProps(control);
  useAgentTarget(propertySelectActions, instanceId, { target, version, actions: {
    "propertySelect.set": async ({ value }, context) => {
      const failure = selectFailure(control, value);
      if (failure) return { status: "rejected", reason: failure };
      const options = control.options.flatMap((option) => "options" in option ? option.options : [option]);
      const ids = Array.isArray(value) ? value : value === null ? [] : [value];
      const label = ids.map((id) => options.find((option) => String(option.id) === id)!.label).join(", ") || control.noneLabel || t("None");
      return proposals.handle(context, async () => {
        const current = controlRef.current;
        const failure = selectFailure(current, value);
        if (failure) return { status: "rejected", reason: failure };
        await (current.onChange as (value: string | string[] | null) => void)(value);
      }, t("set {label} to {value}", { label: control.label.toLowerCase(), value: label }), label);
    },
  } });
  return <div data-slot="agent-property-select" className="flex min-w-0 flex-col gap-1"><PropertySelect {...control} />{proposals.propertyProposal}</div>;
}
