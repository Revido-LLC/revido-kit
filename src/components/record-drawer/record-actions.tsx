"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useContext, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertDialog } from "../alert-dialog/alert-dialog";
import { Button, type ButtonProps } from "../button/button";
import { Callout } from "../callout/callout";
import { Checklist, ChecklistProgress, type ChecklistItem } from "../callout/checklist";
import { getChecklistSummary } from "../callout/checklist-summary";
import { cn } from "../../lib/cn";
import { toast } from "../toast/toast";
import { Tooltip } from "../tooltip/tooltip";
import { RecordDockContext } from "./record-dock";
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
export function RecordCtaButton({ cta, variant = "primary", reasonId: externalReasonId, fill = false }: { cta: RecordCta; variant?: ButtonProps["variant"]; reasonId?: string; /** Takes the width it is given, at a height for the thumb. */ fill?: boolean }) {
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
      <Button ref={ref} variant={cta.tone === "danger" ? "danger" : variant} loading={pending} aria-disabled={cta.isDisabled || undefined} aria-describedby={cta.disabledReason ? reasonId : undefined} onPress={press} size={fill ? "lg" : "md"} className={cn("aria-disabled:pointer-events-auto", fill ? "w-full" : "min-w-(--record-cta-width)")} style={width ? { "--record-cta-width": `${width}px` } as CSSProperties : undefined}>{cta.label}</Button>
    </Tooltip>
    {cta.disabledReason && !externalReasonId ? <span id={reasonId} className="sr-only">{cta.disabledReason}</span> : null}
    {error ? <div role="alert" className="flex flex-wrap items-center gap-1 text-xs text-destructive">{t("Couldn't save.")} <Button variant="link" size="xs" onPress={press}>{t("Retry")}</Button></div> : null}
    {cta.confirm ? <AlertDialog isOpen={confirming} onOpenChange={(open) => { if (open || !confirmationFailed.current) setConfirming(open); }} onCancel={() => { confirmationFailed.current = false; setConfirming(false); }} title={cta.confirm.title} description={cta.confirm.description} confirmLabel={cta.confirm.confirmLabel} confirmMode={cta.confirm.hold ? "hold" : "click"} danger={cta.tone === "danger"} onConfirm={async () => { if (await run()) setConfirming(false); }}>
      {error ? <p role="alert" className="m-0 text-xs text-destructive">{t("Couldn't save. Try again.")}</p> : null}
    </AlertDialog> : null}
  </div>;
}

/** The current viewer's decision: one primary, one secondary and a concise reason. In the banner of a narrow RecordDrawer its buttons stay in reach at the bottom, while the message scrolls with the record. */
export function RecordDecisionBar({ message, tone = "info", primary, secondary, checklist }: {
  /** What has to be decided, or why. */
  message: ReactNode;
  /** Colour by meaning; `success` once every checklist item is done. */
  tone?: "info" | "warning";
  /** The main decision. */
  primary?: RecordCta;
  /** The alternative decision. */
  secondary?: RecordCta;
  /** What has to be done before deciding. */
  checklist?: readonly ChecklistItem[] }) {
  const dock = useContext(RecordDockContext);
  const messageId = useId();
  const visible = [secondary, primary].some((cta) => cta && !cta.isHidden);
  const actions = visible ? <>
    {secondary ? <RecordCtaButton cta={secondary} variant="outline" fill={Boolean(dock)} /> : null}
    {primary ? <RecordCtaButton cta={primary} fill={Boolean(dock)} /> : null}
  </> : undefined;
  const ready = checklist && getChecklistSummary(checklist).done === getChecklistSummary(checklist).total;
  const bar = <Callout data-slot="record-decision-bar" data-docked={dock ? "" : undefined} tone={ready ? "success" : tone} density="compact" className="shrink-0"
    // Docked, the buttons say what can be done; the message explains it and steps back.
    {...(dock && !checklist ? { description: <span id={messageId}>{message}</span> } : { title: <span id={messageId}>{message}</span> })}
    collapsible={Boolean(checklist?.some((item) => item.state !== "done"))} summary={checklist ? ({ isExpanded, setExpanded }) => <><ChecklistProgress {...getChecklistSummary(checklist)} />{!ready && !isExpanded ? <Checklist variant="compact" items={checklist} onShowAll={() => setExpanded(true)} /> : null}</> : undefined} actions={dock ? undefined : actions}>
    {checklist && !ready ? <Checklist items={checklist} grouped /> : null}
  </Callout>;
  return <>{bar}{dock && actions ? createPortal(<div role="group" aria-labelledby={messageId} data-slot="record-decision-actions" className="grid auto-cols-fr grid-flow-col gap-2">{actions}</div>, dock) : null}</>;
}
