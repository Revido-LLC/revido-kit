"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { recordDrawerActions } from "../../components/record-drawer/record-drawer.actions";
import { RecordDrawer, useRecordPendingEdits, type RecordDrawerProps } from "../../components/record-drawer/record-drawer";
import { RecordEditsContext } from "../../components/record-drawer/use-pending-edits";
import { useKitMessages } from "../../providers/kit-messages";
import { useAgentTarget } from "../bridge";
import type { AgentResult } from "../types";
import { useAgentProposals, type AgentViewTargetProps } from "../use-agent-proposals";
import { useCurrentProps } from "./use-current-props";

function navigationFailure(navigation: RecordDrawerProps["navigation"], direction: "previous" | "next"): string | undefined {
  if (!navigation || (direction === "previous" ? navigation.index <= 0 : navigation.index >= navigation.total - 1)) return "navigation-boundary";
}

type LeaveGuard = (action: () => void) => Promise<boolean>;
function DrawerGuard({ guardRef }: { guardRef: { current: LeaveGuard | null } }) {
  const { requestLeave } = useRecordPendingEdits();
  useEffect(() => {
    guardRef.current = async (action) => {
      let left = false;
      await requestLeave(() => { left = true; action(); });
      return left;
    };
    return () => { guardRef.current = null; };
  }, [requestLeave, guardRef]);
  return null;
}

function DrawerNavigationProposal({ children }: { children: ReactNode }) {
  const edits = useRecordPendingEdits();
  // Accepting local navigation is not another record save; otherwise its own CTA blocks requestLeave.
  // Keep the real guard so unrelated submissions and unsaved editors still prevent leaving.
  return <RecordEditsContext.Provider value={{ ...edits, beginSubmission: () => () => {} }}>{children}</RecordEditsContext.Provider>;
}

/** Optional agent adapter for record peeks. All agent close/navigation requests use the record's pending-edit guard. */
export function AgentRecordDrawer(props: RecordDrawerProps & AgentViewTargetProps) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, ...drawer } = props;
  const guardRef = useRef<LeaveGuard | null>(null);
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const drawerRef = useCurrentProps(drawer);
  async function leave(action: () => void | AgentResult, signal: AbortSignal): Promise<AgentResult> {
    if (!drawerRef.current.isOpen || !guardRef.current) return { status: "failed", reason: "drawer-closed" };
    const outcome: { result?: AgentResult } = {};
    const left = await guardRef.current(() => {
      // Saving may outlive the mounted peek; a late completion must never navigate another screen.
      if (signal.aborted) return;
      if (!drawerRef.current.isOpen) { outcome.result = { status: "failed", reason: "drawer-closed" }; return; }
      const result = action();
      if (result) outcome.result = result;
    });
    if (signal.aborted) return { status: "failed", reason: "target_unmounted" };
    if (outcome.result) return outcome.result;
    return left ? { status: "applied" } : { status: "rejected", reason: "pending-edits" };
  }
  useAgentTarget(recordDrawerActions, instanceId, { target, version, actions: {
    "recordDrawer.open": (_args, context) => proposals.handle(context, () => { drawerRef.current.onOpenChange(true); }, t("open this record")),
    "recordDrawer.close": (_args, context) => proposals.handle(context, () => leave(() => drawerRef.current.onOpenChange(false), context.signal), t("close this record")),
    "recordDrawer.navigate": ({ direction }, context) => {
      const failure = navigationFailure(drawerRef.current.navigation, direction);
      if (failure) return { status: "rejected", reason: failure };
      return proposals.handle(context, () => leave(() => {
        const navigation = drawerRef.current.navigation;
        const failure = navigationFailure(navigation, direction);
        if (failure || !navigation) return { status: "rejected", reason: failure ?? "navigation-boundary" };
        (direction === "previous" ? navigation.onPrevious : navigation.onNext)();
      }, context.signal), direction === "previous" ? t("navigate to the previous record") : t("navigate to the next record"));
    },
  } });
  return <>{!drawer.isOpen ? proposals.recordProposal : null}<RecordDrawer {...drawer} banner={<>{drawer.banner}<DrawerNavigationProposal>{proposals.recordProposal}</DrawerNavigationProposal></>}><DrawerGuard guardRef={guardRef} />{drawer.children}</RecordDrawer></>;
}
