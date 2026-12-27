"use client";

import { commentsActions } from "../../components/record-drawer/record-comments-layout.actions";
import { RecordCommentStream, type RecordCommentStreamProps } from "../../components/record-drawer/record-comments-layout";
import { useKitMessages } from "../../providers/kit-messages";
import { useAgentTarget } from "../bridge";
import type { AgentCommand } from "../types";
import { useAgentProposals, type AgentProposalTargetProps } from "../use-agent-proposals";
import { useCurrentProps } from "./use-current-props";

/** Optional agent adapter for record comments. The app authorizes the audience and persists the plain-text body. */
export function AgentRecordCommentStream(props: RecordCommentStreamProps & AgentProposalTargetProps & { onAdd: (body: string, command: AgentCommand) => Promise<void> | void }) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, onAdd, ...stream } = props;
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const onAddRef = useCurrentProps(onAdd);
  useAgentTarget(commentsActions, instanceId, { target, version, actions: {
    "comments.add": async ({ body }, context) => {
      if (!body.trim()) return { status: "rejected", reason: "empty-comment" };
      return proposals.handle(context, async () => { await onAddRef.current(body, context.command); }, t("add a comment: {body}", { body }));
    },
  } });
  return <div data-slot="agent-record-comments" className="flex flex-col gap-3">{proposals.recordProposal}<RecordCommentStream {...stream} /></div>;
}
