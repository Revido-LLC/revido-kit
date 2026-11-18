"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useContext, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AlertDialog } from "../alert-dialog/alert-dialog";
import { Button, type ButtonProps } from "../button/button";
import { Callout } from "../callout/callout";
import { Checklist, ChecklistProgress, type ChecklistItem } from "../callout/checklist";
import { getChecklistSummary } from "../callout/checklist-summary";
import { toast } from "../toast/toast";
import { Tooltip } from "../tooltip/tooltip";
import { RecordEditsContext } from "./use-pending-edits";

export interface RecordCta {
  label: string;
  onPress: () => Promise<void> | void;
  isDisabled?: boolean;
  disabledReason?: string;
  isHidden?: boolean;
  tone?: "default" | "danger";
  confirm?: { title: string; description: string; confirmLabel: string; hold?: boolean };
}

/** Shared record CTA states. Consumers provide record-specific confirmation copy. */
export function RecordCtaButton({ cta, variant = "primary", reasonId: externalReasonId }: { cta: RecordCta; variant?: ButtonProps["variant"]; reasonId?: string }) {
  const t = useKitMessages();
  const edits = useContext(RecordEditsContext);
  const ref = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);
  const confirmationFailed = useRef(false);
  const generatedId = useId();
  const reasonId = externalReasonId ?? generatedId;
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState(false);
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => {
    const measured = ref.current?.getBoundingClientRect().width;
    if (measured) setWidth(measured);
  }, [cta.label]);

  async function run(): Promise<boolean> {
    if (busy.current || cta.isDisabled) return false;
    busy.current = true;
    confirmationFailed.current = false;
    const endSubmission = edits?.beginSubmission();
    setPending(true); setError(false);
    try {
      await cta.onPress();
      toast.success(t("{label} completed", { label: cta.label }));
      requestAnimationFrame(() => { if (ref.current?.isConnected) ref.current.focus(); });
      return true;
    } catch {
      confirmationFailed.current = true;
      setError(true);
      toast.error(t("Couldn't save."), { action: { label: t("Retry"), onClick: () => { if (!cta.isDisabled) { if (cta.confirm) setConfirming(true); else void run(); } } } });
      return false;
    } finally {
      busy.current = false; setPending(false); endSubmission?.();
    }
  }
  const press = () => {
    if (cta.isDisabled || busy.current) return;
    if (cta.confirm) setConfirming(true); else void run();
  };

  if (cta.isHidden) return null;
  return <div data-slot="record-cta" className="flex min-w-0 flex-col gap-1">
    <Tooltip content={cta.disabledReason ?? cta.label}>
      <Button ref={ref} variant={cta.tone === "danger" ? "danger" : variant} loading={pending} aria-disabled={cta.isDisabled || undefined} aria-describedby={cta.disabledReason ? reasonId : undefined} onPress={press} className="min-w-(--record-cta-width) aria-disabled:pointer-events-auto" style={width ? { "--record-cta-width": `${width}px` } as CSSProperties : undefined}>{cta.label}</Button>
    </Tooltip>
    {cta.disabledReason && !externalReasonId ? <span id={reasonId} className="sr-only">{cta.disabledReason}</span> : null}
    {error ? <div role="alert" className="flex flex-wrap items-center gap-1 text-xs text-destructive">{t("Couldn't save.")} <Button variant="link" size="xs" onPress={press}>{t("Retry")}</Button></div> : null}
    {cta.confirm ? <AlertDialog isOpen={confirming} onOpenChange={(open) => { if (open || !confirmationFailed.current) setConfirming(open); }} onCancel={() => { confirmationFailed.current = false; setConfirming(false); }} title={cta.confirm.title} description={cta.confirm.description} confirmLabel={cta.confirm.confirmLabel} confirmMode={cta.confirm.hold ? "hold" : "click"} danger={cta.tone === "danger"} onConfirm={async () => { if (await run()) setConfirming(false); }}>
      {error ? <p role="alert" className="text-xs text-destructive">{t("Couldn't save. Try again.")}</p> : null}
    </AlertDialog> : null}
  </div>;
}

/** The current viewer's decision: one primary, one secondary and a concise reason. */
export function RecordDecisionBar({ message, tone = "info", primary, secondary, checklist }: {
  /** Main message shown by record decision bar; provide it when communicating the current state. */
  message: ReactNode;
  /** Semantic colour treatment for the record decision bar; choose it to convey status or action intent. */
  tone?: "info" | "warning";
  /** Primary action shown by record decision bar; provide it when users can complete the main next step. */
  primary?: RecordCta;
  /** Secondary action in record decision bar; provide it when an alternative next step is available. */
  secondary?: RecordCta;
  /** Requirement items shown by record decision bar; provide them when a decision depends on completion. */
  checklist?: readonly ChecklistItem[] }) {
  const ready = checklist && getChecklistSummary(checklist).done === getChecklistSummary(checklist).total;
  return <Callout data-slot="record-decision-bar" tone={ready ? "success" : tone} density="compact" className="shrink-0" title={message} collapsible={Boolean(checklist?.some((item) => item.state !== "done"))} summary={checklist ? ({ isExpanded, setExpanded }) => <><ChecklistProgress {...getChecklistSummary(checklist)} />{!ready && !isExpanded ? <Checklist variant="compact" items={checklist} onShowAll={() => setExpanded(true)} /> : null}</> : undefined} actions={primary || secondary ? <>
      {secondary ? <RecordCtaButton cta={secondary} variant="secondary" /> : null}
      {primary ? <RecordCtaButton cta={primary} /> : null}
    </> : undefined}>
    {checklist && !ready ? <Checklist items={checklist} grouped /> : null}
  </Callout>;
}
