"use client";

import { useKitMessages } from "../providers/kit-messages";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { PropertySelect, type PropertySelectProps } from "../components/property/property-select";
import { PropertyNumber, type PropertyNumberProps } from "../components/property/property-number";
import { RecordCommentStream, type RecordCommentStreamProps } from "../components/record-drawer/record-comments-layout";
import { RecordDrawer, useRecordPendingEdits, type RecordDrawerProps } from "../components/record-drawer/record-drawer";
import { RecordEditsContext } from "../components/record-drawer/use-pending-edits";
import { Tabs, type TabsProps } from "../components/tabs/tabs";
import { StepDots, type StepDotsProps } from "../components/step-dots/step-dots";
import { Disclosure, type DisclosureProps } from "../components/disclosure/disclosure";
import { useAgentTarget } from "./bridge";
import { useAgentProposals, type AgentTargetProps, type AgentProposalTargetProps } from "./use-agent-proposals";
export type { AgentTargetProps, AgentProposalTargetProps } from "./use-agent-proposals";
import type { AgentCommand, AgentResult } from "./types";

function useCurrentProps<T>(props: T) {
  const propsRef = useRef(props);
  useLayoutEffect(() => { propsRef.current = props; });
  return propsRef;
}

function selectFailure(control: PropertySelectProps, value: string | string[] | null): string | undefined {
  if (control.isDisabled) return "disabled";
  if ((control.selectionMode === "multiple") !== Array.isArray(value)) return "invalid-selection-mode";
  const options = control.options.flatMap((option) => "options" in option ? option.options : [option]);
  const ids = Array.isArray(value) ? value : value === null ? [] : [value];
  if ((value === null && !control.allowNone) || new Set(ids).size !== ids.length || ids.some((id) => !options.some((option) => String(option.id) === id && !option.isDisabled))) return "invalid-option";
}

function numberFailure(control: PropertyNumberProps, value: number | null): string | undefined {
  if (control.isDisabled) return "disabled";
  if (value !== null && (!Number.isFinite(value) || (control.min !== undefined && value < control.min) || (control.max !== undefined && value > control.max))) return "out-of-bounds";
}

function tabFailure(tabs: TabsProps & { allowedKeys: readonly (string | number)[] }, key: string | number): string | undefined {
  if (tabs.isDisabled) return "disabled";
  if (!tabs.allowedKeys.includes(key) || [...tabs.disabledKeys ?? []].includes(key)) return "invalid-tab";
}

function navigationFailure(navigation: RecordDrawerProps["navigation"], direction: "previous" | "next"): string | undefined {
  if (!navigation || (direction === "previous" ? navigation.index <= 0 : navigation.index >= navigation.total - 1)) return "navigation-boundary";
}

/** Optional agent adapter for PropertySelect. Validates available, enabled options before proposing or applying a change. */
export function AgentPropertySelect(props: PropertySelectProps & AgentProposalTargetProps) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, ...control } = props;
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const controlRef = useCurrentProps(control);
  useAgentTarget("PropertySelect", instanceId, { target, version, actions: {
    "propertySelect.set": async (args, context) => {
      const value = (args as { value: string | string[] | null }).value;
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
  return <div data-slot="agent-property-select" className="min-w-0 space-y-1"><PropertySelect {...control} />{proposals.propertyProposal}</div>;
}

/** Optional agent adapter for bounded, localized numeric properties. The application owns persistence. */
export function AgentPropertyNumber(props: PropertyNumberProps & AgentProposalTargetProps) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, ...control } = props;
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const controlRef = useCurrentProps(control);
  useAgentTarget("PropertyNumber", instanceId, { target, version, actions: {
    "propertyNumber.set": async (args, context) => {
      const value = (args as { value: number | null }).value;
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
  return <div data-slot="agent-property-number" className="min-w-0 space-y-1"><PropertyNumber {...control} />{proposals.propertyProposal}</div>;
}

/** Optional agent adapter for record comments. The app authorizes the audience and persists the plain-text body. */
export function AgentRecordCommentStream(props: RecordCommentStreamProps & AgentProposalTargetProps & { onAdd: (body: string, command: AgentCommand) => Promise<void> | void }) {
  const t = useKitMessages();
  const { instanceId, target, version, reviewer, onProposalDecision, onAdd, ...stream } = props;
  const proposals = useAgentProposals({ instanceId, target, version, reviewer, onProposalDecision });
  const onAddRef = useCurrentProps(onAdd);
  useAgentTarget("RecordCommentStream", instanceId, { target, version, actions: {
    "comments.add": async (args, context) => {
      const body = (args as { body: string }).body;
      if (!body.trim()) return { status: "rejected", reason: "empty-comment" };
      return proposals.handle(context, async () => { await onAddRef.current(body, context.command); }, t("add a comment: {body}", { body }));
    },
  } });
  return <div data-slot="agent-record-comments" className="space-y-3">{proposals.recordProposal}<RecordCommentStream {...stream} /></div>;
}

/** Optional agent adapter for Tabs. allowedKeys lists selectable keys; disabledKeys remain unavailable to commands. */
export function AgentTabs(props: TabsProps & AgentTargetProps & Partial<Pick<AgentProposalTargetProps, "reviewer" | "onProposalDecision">> & { allowedKeys: readonly (string | number)[] }) {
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
  useAgentTarget("Tabs", instanceId, { target, version, actions: {
    "tabs.select": async (args, context) => {
      const key = (args as { key: string | number }).key;
      const failure = tabFailure(tabsRef.current, key);
      if (failure) return { status: "rejected", reason: failure };
      return proposals.handle(context, () => {
        const failure = tabFailure(tabsRef.current, key);
        if (failure) return { status: "rejected", reason: failure };
        select(key);
      }, t("select the {key} tab", { key }));
    },
  } });
  return <div data-slot="agent-tabs" className="min-w-0 space-y-3">{proposals.recordProposal}<Tabs {...tabs} selectedKey={tabs.selectedKey ?? localKey} onSelectionChange={select} /></div>;
}

/** Optional agent adapter for collapsible sections. Explicit expanded values are safe to retry. */
export function AgentDisclosure(props: DisclosureProps & AgentTargetProps & Partial<Pick<AgentProposalTargetProps, "reviewer" | "onProposalDecision">>) {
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
  useAgentTarget("Disclosure", instanceId, { target, version, actions: {
    "disclosure.toggle": (args, context) => {
      const next = (args as { expanded?: boolean }).expanded ?? !expanded;
      return proposals.handle(context, () => { change(next); }, next ? t("expand this section") : t("collapse this section"));
    },
  } });
  return <div data-slot="agent-disclosure" className="min-w-0 space-y-3">{proposals.recordProposal}<Disclosure {...disclosure} isExpanded={expanded} onExpandedChange={change} /></div>;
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
export function AgentRecordDrawer(props: RecordDrawerProps & AgentTargetProps & Partial<Pick<AgentProposalTargetProps, "reviewer" | "onProposalDecision">>) {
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
  useAgentTarget("RecordDrawer", instanceId, { target, version, actions: {
    "recordDrawer.open": (_args, context) => proposals.handle(context, () => { drawerRef.current.onOpenChange(true); }, t("open this record")),
    "recordDrawer.close": (_args, context) => proposals.handle(context, () => leave(() => drawerRef.current.onOpenChange(false), context.signal), t("close this record")),
    "recordDrawer.navigate": (args, context) => {
      const direction = (args as { direction: "previous" | "next" }).direction;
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

/** Optional agent adapter for StepDots. Enforces bounded integer steps and disabled state. */
export function AgentStepDots(props: StepDotsProps & AgentTargetProps & Partial<Pick<AgentProposalTargetProps, "reviewer" | "onProposalDecision">>) {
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
  useAgentTarget("StepDots", instanceId, { target, version, actions: {
    "stepDots.goTo": (args, context) => {
      const nextStep = (args as { step: number }).step;
      const current = dotsRef.current;
      const total = Number.isFinite(current.count) ? Math.floor(current.count) : 0;
      if (current.isDisabled || total <= 1) return { status: "rejected", reason: "disabled" };
      if (typeof nextStep !== "number" || !Number.isInteger(nextStep) || nextStep < 1 || nextStep > total) return { status: "rejected", reason: "out-of-bounds" };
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
