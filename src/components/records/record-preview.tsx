import { useKitMessages } from "../../providers/kit-messages";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { isSafeHref } from "../../lib/safe-href";
import { PropertyGrid } from "../property/property-field";
import { STATUS_CATEGORIES, StatusIcon, type StatusCategory } from "../status-icon/status-icon";
import { RecordTypeIcon } from "./record-type-icon";
import { recordContextLabel, recordTypeLabel, recordTypeNames, type RecordSummary, type RecordType } from "./types";

export interface RecordPreviewProps {
  /** Existing record views may pass their complete summary. */
  summary?: RecordSummary;
  /** Record or file type used by record preview; provide it so the correct preview and label can be chosen. */
  type?: RecordType;
  /** Human-readable record ID shown by record preview; provide it when the record has an external reference. */
  displayId?: string;
  /** Visible title of the record preview; provide it when the item needs a named heading. */
  title?: string;
  /** Current status shown by record preview; provide it when users need to see the item lifecycle. */
  status?: { label: string; tone?: "neutral" | "success" | "warning" | "danger" | "info" };
  /** Labelled record fields shown by record preview; provide them when the preview includes quick facts. */
  properties?: { label: string; value: ReactNode }[];
  /** Navigation destination used by record preview; set it when the item should open a route or resource. */
  href?: string;
  /** Show the record preview loading state; set it while data is being fetched. */
  loading?: boolean;
  /** Failure message shown by record preview; provide it when loading the preview fails. */
  error?: string;
  className?: string;
  /** Stable identifier for record preview; provide it when selection, linking or accessibility needs a persistent key. */
  id?: string;
}

const statusCategory: Record<NonNullable<NonNullable<RecordPreviewProps["status"]>["tone"]>, StatusCategory> = {
  neutral: "todo", success: "done", warning: "in-progress", danger: "blocked", info: "in-review",
};

/** Read-only record preview body; its parent chooses the width. */
export function RecordPreview({ summary, type = summary?.type, displayId = summary?.identifier, title = summary?.title, status, properties, href = summary?.href, loading = false, error, className, id }: RecordPreviewProps) {
  const t = useKitMessages();
  const resolvedStatus = status ?? (summary?.status ? { label: summary.status.label, tone: "neutral" as const } : undefined);
  const summaryCategory = summary?.status && STATUS_CATEGORIES.find((category) => category === summary.status?.category);
  const contextLabel = summary && recordContextLabel(summary, t);
  const rows = properties ?? (summary ? [
    ...(summary.context && contextLabel ? [{ label: contextLabel, value: summary.context }] : []),
    ...(summary.metric ? [{ label: summary.metric.label, value: summary.metric.value }] : []),
    ...summary.fields.filter((field) => field.value).map((field) => ({ label: field.label, value: field.value })),
  ] : []);
  if (loading) return <div id={id} data-slot="record-preview" aria-busy="true" className={cn("min-w-0 flex flex-col gap-3 p-3", className)}><div className="h-(--size-step-5) w-4/5 animate-pulse rounded-control bg-muted motion-reduce:animate-none" /><div className="h-(--size-step-4) w-2/5 animate-pulse rounded-control bg-muted motion-reduce:animate-none" /><div className="h-(--size-step-16) animate-pulse rounded-control bg-muted motion-reduce:animate-none" /></div>;
  if (error) return <div id={id} data-slot="record-preview" role="status" className={cn("min-w-0 truncate p-3 text-sm text-foreground-secondary", className)} title={error}>{error}</div>;
  if (!type || !title) return null;
  const header = <><span className="flex h-[1lh] shrink-0 items-center"><RecordTypeIcon type={type} label={title} avatarUrl={summary?.leading.kind === "avatar" ? summary.leading.src : undefined} /></span><span className="min-w-0 flex-1"><span className="flex flex-wrap items-baseline gap-x-1.5">{displayId ? <span className="font-mono text-xs text-foreground-secondary">{displayId}</span> : null}<span className="min-w-0 font-medium text-foreground">{title}</span></span></span></>;
  return <div id={id} data-slot="record-preview" className={cn("min-w-0 flex flex-col gap-2 p-3 text-body text-foreground", className)}>
    {isSafeHref(href) ? <a href={href} aria-label={[displayId, title].filter(Boolean).join(" ")} className="flex items-start gap-2 rounded-control outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">{header}</a> : <div className="flex items-start gap-2">{header}</div>}
    <div className="flex items-center gap-1.5 text-xs text-foreground-secondary"><span>{summary ? recordTypeLabel(summary, t) : t(recordTypeNames[type])}</span>{resolvedStatus ? <span data-slot="record-preview-status" className="flex items-center gap-1.5">· <StatusIcon category={status ? statusCategory[resolvedStatus.tone ?? "neutral"] : summaryCategory ?? "todo"} size={14} /><span>{resolvedStatus.label}</span></span> : null}</div>
    {rows.length ? <PropertyGrid className="border-t border-border-subtle pt-2">{rows.slice(0, 5).map((row, index) => <div key={`${row.label}-${index}`} className="grid min-w-0 grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-2 text-xs"><span className="truncate text-foreground-tertiary" title={row.label}>{row.label}</span><span data-slot="record-preview-value" className="min-w-0 break-words text-foreground-secondary tabular-nums">{row.value}</span></div>)}</PropertyGrid> : null}
  </div>;
}
