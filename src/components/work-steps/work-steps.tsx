"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { AlertCircle, Check, ChevronRight } from "lucide-react";
import { useEffect, useId, useState, type HTMLAttributes, type Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { Spinner } from "../spinner/spinner";

export interface WorkStep {
  /** A short sentence: "Read 10 projects". */
  label: string;
  /** Whether this step is active, completed, or failed. */
  status: "running" | "done" | "error";
}

export interface WorkStepsProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the root element. */
  ref?: Ref<HTMLDivElement>;
  /** Steps in the order they happened. They only append or settle in place. */
  steps: readonly WorkStep[];
  /** `running`: a live status line with the current step and timer, with the list always shown. `finished`: one summary line that expands to the list. */
  state: "running" | "finished";
  /** `running` only: when the work started, as epoch milliseconds or an ISO string. Drives the elapsed timer; omit to hide it. */
  startedAt?: number | string;
  /** `finished` only: total duration in milliseconds, shown in the summary. */
  durationMs?: number;
  /** `finished` only: start with the list expanded. @default false */
  defaultOpen?: boolean;
  /** Accessible name of the live status. Pass a translation for non-English UIs. @default "Assistant is responding" */
  "aria-label"?: string;
  /** Shown while running before the first step. Pass a translation for non-English UIs. @default "Thinking" */
  thinkingLabel?: string;
  /** Shown while running once every step has settled. Pass a translation for non-English UIs. @default "Writing the answer" */
  writingLabel?: string;
  /** Text of the finished summary. `duration` is null when `durationMs` was not given. Pass a translation for non-English UIs. @default ({ duration, count }) => duration ? `Worked for ${duration} · ${count} ${count === 1 ? "step" : "steps"}` : `${count} ${count === 1 ? "step" : "steps"}` */
  summaryLabel?: (summary: { duration: string | null; count: number }) => string;
  /** Text appended to the summary when steps failed. Pass a translation for non-English UIs. @default (failed) => `${failed} not completed` */
  notCompletedLabel?: (failed: number) => string;
}

/** "4s", "1m 05s". Negative and NaN input give "0s". */
export function formatWorkDuration(ms: number): string {
  const seconds = Number.isFinite(ms) ? Math.max(0, Math.round(ms / 1000)) : 0;
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
}

function StepIcon({ status }: { status: WorkStep["status"] }) {
  if (status === "running") return <Spinner size="sm" label="" />;
  if (status === "error") return <AlertCircle aria-hidden className="size-(--size-step-3-5) text-warning" strokeWidth={1.5} />;
  return <Check aria-hidden className="size-(--size-step-3-5) text-success" strokeWidth={1.5} />;
}

function StepList({ steps, id }: { steps: readonly WorkStep[]; id: string }) {
  return <ol id={id} data-slot="work-steps-list" className="m-0 flex flex-col gap-1 border-s border-border-subtle ps-3">
    {steps.map((step, index) => (
      <li key={index} data-status={step.status} className={cn("flex items-center gap-2 text-xs", step.status === "running" ? "text-foreground" : "text-foreground-tertiary")}>
        <span className="flex size-(--size-step-3-5) shrink-0 items-center justify-center"><StepIcon status={step.status} /></span>
        <span className="min-w-0 truncate" title={step.label}>{step.label}</span>
      </li>
    ))}
  </ol>;
}

/**
 * Ordered work steps for an assistant reply. Use while work is running to show
 * the current action and elapsed time, then as an expandable finished summary.
 * For an unreported wait use TypingIndicator; for long record history use Timeline.
 */
export function WorkSteps({
  steps,
  state,
  startedAt,
  durationMs,
  defaultOpen = false,
  "aria-label": ariaLabelOverride,
  thinkingLabel: thinkingLabelOverride,
  writingLabel: writingLabelOverride,
  summaryLabel: summaryLabelOverride,
  notCompletedLabel: notCompletedLabelOverride,
  className,
  ref,
  ...props
}: WorkStepsProps) {
  const t = useKitMessages();
  const summaryLabel: NonNullable<WorkStepsProps["summaryLabel"]> = summaryLabelOverride ?? (({ duration, count }) => {
    const total = count === 1 ? t("1 step") : t("{count} steps", { count });
    return duration ? t("Worked for {duration} · {steps}", { duration, steps: total }) : total;
  });
  const notCompletedLabel = notCompletedLabelOverride ?? ((count: number) => t("{count} not completed", { count }));
  const ariaLabel = ariaLabelOverride ?? t("Assistant is responding");
  const thinkingLabel = thinkingLabelOverride ?? t("Thinking");
  const writingLabel = writingLabelOverride ?? t("Writing the answer");
  const listId = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [now, setNow] = useState(() => Date.now());
  const start = typeof startedAt === "string" ? Date.parse(startedAt) : startedAt;
  const validStart = start !== undefined && Number.isFinite(start);

  useEffect(() => {
    if (state !== "running" || !validStart) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [state, start, validStart]);

  const stepList = <StepList steps={steps} id={listId} />;
  if (state === "running") {
    const current = [...steps].reverse().find((step) => step.status === "running")?.label ?? (steps.length > 0 ? writingLabel : thinkingLabel);
    const elapsed = validStart ? formatWorkDuration(now - start) : null;
    return <div ref={ref} role="status" aria-label={ariaLabel} data-slot="work-steps" data-state="running" className={cn("flex flex-col gap-2", className)} {...props}>
      <p className="m-0 flex items-center gap-2 text-xs text-foreground-tertiary">
        <Spinner size="sm" label="" />
        <span className="text-foreground">{current}…</span>
        {elapsed != null ? <span className="tabular-nums">{elapsed}</span> : null}
      </p>
      {steps.length > 0 ? stepList : null}
    </div>;
  }

  if (steps.length === 0) return null;
  const duration = durationMs !== undefined && Number.isFinite(durationMs) ? formatWorkDuration(durationMs) : null;
  const failed = steps.filter((step) => step.status === "error").length;
  return <div ref={ref} data-slot="work-steps" data-state="finished" className={cn("flex flex-col gap-1.5", className)} {...props}>
    <Button variant="ghost" size="xs" aria-expanded={open} aria-controls={open ? listId : undefined} onPress={() => setOpen((value) => !value)} className="ps-0 w-fit gap-1 text-foreground-tertiary">
      <ChevronRight aria-hidden className={cn("size-(--size-step-3-5) transition-transform duration-(--duration-fast) motion-reduce:transition-none", open ? "rotate-90" : "rtl:rotate-180")} strokeWidth={1.5} />
      {summaryLabel({ duration, count: steps.length })}
      {failed > 0 ? <> <span className="text-warning">({notCompletedLabel(failed)})</span></> : null}
    </Button>
    {open ? stepList : null}
  </div>;
}
