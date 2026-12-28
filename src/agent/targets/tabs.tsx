"use client";

import { useState } from "react";
import { tabsActions } from "../../components/tabs/tabs.actions";
import { Tabs, type TabsProps } from "../../components/tabs/tabs";
import { useKitMessages } from "../../providers/kit-messages";
import { useAgentTarget } from "../bridge";
import { useAgentProposals, type AgentViewTargetProps } from "../use-agent-proposals";
import { useCurrentProps } from "./use-current-props";

function tabFailure(tabs: TabsProps & { allowedKeys: readonly (string | number)[] }, key: string | number): string | undefined {
  if (tabs.isDisabled) return "disabled";
  if (!tabs.allowedKeys.includes(key) || [...tabs.disabledKeys ?? []].includes(key)) return "invalid-tab";
}

/** Optional agent adapter for Tabs. allowedKeys lists selectable keys; disabledKeys remain unavailable to commands. */
export function AgentTabs(props: TabsProps & AgentViewTargetProps & { allowedKeys: readonly (string | number)[] }) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, allowedKeys, ...tabs } = props;
  const [localKey, setLocalKey] = useState(tabs.defaultSelectedKey);
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const tabsRef = useCurrentProps({ ...tabs, allowedKeys });
  const select = (key: string | number) => {
    const current = tabsRef.current;
    if (current.selectedKey === undefined) setLocalKey(key);
    current.onSelectionChange?.(key);
  };
  useAgentTarget(tabsActions, instanceId, { target, version, actions: {
    "tabs.select": async ({ key }, context) => {
      const failure = tabFailure(tabsRef.current, key);
      if (failure) return { status: "rejected", reason: failure };
      return proposals.handle(context, () => {
        const failure = tabFailure(tabsRef.current, key);
        if (failure) return { status: "rejected", reason: failure };
        select(key);
      }, t("select the {key} tab", { key }));
    },
  } });
  return <div data-slot="agent-tabs" className="flex min-w-0 flex-col gap-3">{proposals.recordProposal}<Tabs {...tabs} selectedKey={tabs.selectedKey ?? localKey} onSelectionChange={select} /></div>;
}
