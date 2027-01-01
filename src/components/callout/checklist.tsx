"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronDown, Circle, CircleAlert, CircleCheck, CircleDashed } from "lucide-react";
import { useId, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { SectionHeading } from "../section-heading/section-heading";
import { getChecklistSummary, type ChecklistSummary } from "./checklist-summary";

/** One readiness condition with an optional route or editing action. */
export interface ChecklistItem {
  id: string;
  label: string;
  state: "done" | "missing" | "blocked" | "optional";
  description?: string;
  /** Machine-facing instructions; deliberately never rendered as human copy. */
  agentHint?: string;
  onAction?: () => void;
  href?: string;
  actionLabel?: string;
}

/** A readiness list, or actionable missing-item chips for a compact header. */
export interface ChecklistProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** The requirements and their state. */
  items: readonly ChecklistItem[];
  /** Visual treatment for the checklist; choose the variant that matches its context and emphasis. */
  variant?: "list" | "compact";
  /** Group requirement items in checklist; enable it when statuses should be scanned by section. */
  grouped?: boolean;
  /** Render progress alongside the group title. Containers can also use getChecklistSummary. */
  summary?: (summary: ChecklistSummary) => ReactNode;
  /** Missing items shown as chips before "+N". @default 3 */
  maxVisible?: number;
  /** Called for "+N", instead of showing the rest in place. */
  onShowAll?: () => void;
}

const STATES = {
  done: { icon: CircleCheck, tone: "success", label: "Done" },
  missing: { icon: Circle, tone: "tertiary", label: "Missing" },
  blocked: { icon: CircleAlert, tone: "warning", label: "Blocked" },
  optional: { icon: CircleDashed, tone: "tertiary", label: "Optional" },
} as const;

/** Slim segmented progress for an existing header; use with getChecklistSummary(items). */
export function ChecklistProgress({ done, total }: ChecklistSummary) {
  const t = useKitMessages();
  if (total === 0) return null;
  return <span data-slot="checklist-progress" className="inline-flex shrink-0 items-center gap-2 text-xs text-foreground-secondary">
    <span className="tabular-nums">{done}/{total}</span>
    <span role="progressbar" aria-label={t("Requirements ready")} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="hidden w-(--size-step-16) items-center gap-0.5 @lg/callout:inline-flex">
      {Array.from({ length: total }, (_, index) => <span key={index} data-filled={index < done} className={cn("h-(--size-step-1) flex-1 rounded-pill", index < done ? "bg-success forced-on" : "bg-foreground/15 forced-track")} />)}
    </span>
  </span>;
}

function ChecklistRows({ items, label }: { items: readonly ChecklistItem[]; label: string }) {
  const t = useKitMessages();
  return <ul aria-label={label} className="m-0 flex flex-col gap-1.5">
    {items.map((item) => {
      const state = STATES[item.state];
      const actionLabel = item.actionLabel ?? (item.href ? t("Open") : t("Add"));
      return <li key={item.id} data-state={item.state} className="group/checklist-row flex min-w-0 items-start gap-2">
        <span className="flex h-[1lh] shrink-0 items-center"><Icon as={state.icon} tone={state.tone} label={t(state.label)} /></span>
        <div className="min-w-0 flex-1">
          <span className="text-foreground-secondary">{item.label}</span>
          {item.description ? <p tabIndex={0} title={item.description} className="m-0 truncate rounded-control text-xs text-foreground-tertiary outline-none focus:whitespace-normal focus-visible:ring-2 focus-visible:ring-ring pointer-fine:group-hover/checklist-row:whitespace-normal">{item.description}</p> : null}
        </div>
        {item.onAction || item.href ? <Button variant="link" size="xs" href={item.href} onPress={item.onAction} aria-label={t("{action} {label}", { action: actionLabel, label: item.label })}>{actionLabel}</Button> : null}
      </li>;
    })}
  </ul>;
}

/** Readiness in a Callout. Use compact chips for a header, grouped rows for details; use Checkbox for editable toggles. */
export function Checklist({ items, variant = "list", grouped = false, summary, maxVisible = 3, onShowAll, className, ref, "aria-label": ariaLabelMessageOverride, ...props }: ChecklistProps) {
  const t = useKitMessages();
  const ariaLabel = ariaLabelMessageOverride === undefined ? t("Requirements") : ariaLabelMessageOverride;
  const [doneExpanded, setDoneExpanded] = useState(false);
  const [allChips, setAllChips] = useState(false);
  const doneId = useId();
  if (items.length === 0) return null;
  const todo = items.filter((item) => item.state !== "done");
  const done = items.filter((item) => item.state === "done");
  if (variant === "compact") {
    const missing = todo.filter((item) => item.state !== "optional");
    const visible = allChips ? missing : missing.slice(0, maxVisible);
    const hidden = missing.length - visible.length;
    return <div ref={ref} data-slot="checklist" data-variant="compact" {...props} className={cn("min-w-0", className)}>
      <ul aria-label={ariaLabel} className="m-0 flex min-w-0 items-center gap-1 record-phone:flex-wrap">
        {visible.map((item) => <li key={item.id} className="min-w-0">
          {item.onAction || item.href ? <Button variant="secondary" size="xs" href={item.href} onPress={item.onAction} aria-label={t("{action} {label}", { action: item.actionLabel ?? t("Add"), label: item.label })} title={item.label} className="max-w-(--size-step-20) record-phone:max-w-full"><span className="truncate">{item.label}</span></Button> : <span title={item.label} className="block max-w-(--size-step-20) record-phone:max-w-full truncate rounded-badge bg-background/50 px-2 py-0.5 text-xs text-foreground-secondary">{item.label}</span>}
        </li>)}
        {hidden > 0 ? <li><Button variant="ghost" size="xs" aria-label={t("Show {count} more requirements", { count: hidden })} onPress={() => { if (onShowAll) onShowAll(); else setAllChips(true); }}>+{hidden}</Button></li> : null}
      </ul>
    </div>;
  }
  return <div ref={ref} data-slot="checklist" {...props} className={cn("flex flex-col gap-2 text-body", className)}>
    {grouped || summary ? <div className="flex items-center justify-between gap-2"><SectionHeading title={grouped ? t("To do") : ariaLabel} level={3} size="sm" />{summary?.(getChecklistSummary(items))}</div> : null}
    {grouped ? <>
      {todo.length > 0 ? <ChecklistRows items={todo} label={t("To do")} /> : null}
      {done.length > 0 ? <div>
        <Button variant="ghost" size="xs" aria-expanded={doneExpanded} aria-controls={doneId} onPress={() => setDoneExpanded(!doneExpanded)} className="text-foreground-tertiary"><Icon as={ChevronDown} size="xs" className={cn("transition-transform", !doneExpanded && "-rotate-90")} />{t("{count} done", { count: done.length })}</Button>
        <div id={doneId}>{doneExpanded ? <ChecklistRows items={done} label={t("Done")} /> : null}</div>
      </div> : null}
    </> : <ChecklistRows items={items} label={ariaLabel} />}
  </div>;
}
