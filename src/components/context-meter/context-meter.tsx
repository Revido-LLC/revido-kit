import { useKitMessages } from "../../providers/kit-messages";
import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip/tooltip";

export interface ContextMeterProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Ref to the progressbar root. */
  ref?: Ref<HTMLDivElement>;
  /** Percent of context used, from 0 to 100; null means unknown. */
  value: number | null;
  /** Optional short text beside the ring, such as "21k left". */
  label?: string;
  /** Show the compact text always, or only from the warning threshold (80%). @default "always" */
  showLabel?: "always" | "from-warning";
  /** Screen reader name for the progressbar. Pass a translation for non-English UIs. @default "Context used" */
  accessibleLabel?: string;
  /** Text supplied by the application for the tooltip. */
  tooltipText: string;
  /** Show a static track and estimating text while usage is being calculated. */
  loading?: boolean;
  /** Unknown-value text. Pass a translation for non-English UIs. @default "Estimating…" */
  estimatingLabel?: string;
}

const circumference = 2 * Math.PI * 7;

/**
 * Small context usage ring for a conversation toolbar. Use alongside the
 * model picker; larger progress summaries should use Meter.
 */
export function ContextMeter({ value, label, showLabel = "always", accessibleLabel: accessibleLabelOverride, tooltipText, loading = false, estimatingLabel: estimatingLabelOverride, className, ref, ...props }: ContextMeterProps) {
  const t = useKitMessages();
  const accessibleLabel = accessibleLabelOverride ?? t("Context used");
  const estimatingLabel = estimatingLabelOverride ?? t("Estimating…");
  const amount = loading || value == null ? null : Math.max(0, Math.min(100, value));
  const tone = amount != null && amount >= 95 ? "danger" : amount != null && amount >= 80 ? "warning" : "primary";
  return <Tooltip content={loading ? estimatingLabel : tooltipText}>
    <div {...props} ref={ref} data-slot="context-meter" role="progressbar" aria-label={accessibleLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={amount ?? undefined} aria-valuetext={loading ? estimatingLabel : undefined} tabIndex={0} className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-pill py-0.5", className)}>
      <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" className="shrink-0">
        <circle data-slot="context-meter-track" cx="9" cy="9" r="7" fill="none" strokeWidth="2" className="stroke-border-strong" />
        {amount != null && <path data-slot="context-meter-value" d="M 9 2 A 7 7 0 1 1 9 16 A 7 7 0 1 1 9 2" fill="none" strokeWidth="2" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - amount / 100)} className={tone === "danger" ? "stroke-destructive" : tone === "warning" ? "stroke-warning" : "stroke-primary"} />}
      </svg>
      {(loading || (label && (showLabel === "always" || (amount != null && amount >= 80)))) && <span data-slot="context-meter-label" className={cn("text-xs tabular-nums", loading ? "text-foreground-tertiary" : tone === "danger" ? "text-destructive" : tone === "warning" ? "text-warning" : "text-foreground-tertiary")}>{loading ? estimatingLabel : label}</span>}
    </div>
  </Tooltip>;
}
