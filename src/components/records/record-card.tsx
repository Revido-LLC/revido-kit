"use client";
import { useKitMessages } from "../../providers/kit-messages";
import { type KeyboardEvent, type MouseEvent, type Ref } from "react";
import { isSafeHref } from "../../lib/safe-href";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { KanbanCard } from "../kanban/kanban-card";
import { PropertyValue } from "../property/property-value";
import { RecordRowVisual } from "./record-row";
import { recordTypeLabel, type RecordSummary } from "./types";
import { useRecordProvider } from "./record-provider";

export interface RecordCardProps {
  /** Summary data rendered by record card; provide it when the record has been loaded. */
  summary: RecordSummary;
  /** Row spacing for the record card; use compact in dense lists and default or comfortable where space allows. */
  density?: "compact" | "default";
  /** Handle open from the record card; provide it when the application needs to respond to that interaction. */
  onOpen?: (summary: RecordSummary) => void;
  className?: string;
  ref?: Ref<HTMLAnchorElement | HTMLButtonElement>;
}
/** Single-record answer with up to three summary fields. Boards should keep KanbanCard. */
export function RecordCard({ summary, density = "compact", onOpen, className, ref }: RecordCardProps) {
  const t = useKitMessages();
  const provider = useRecordProvider();
  const open = () => (onOpen ?? provider?.openRecord)?.(summary);
  const fields = summary.fields.filter((field) => field.value).slice(0, 3);
  const title = [summary.title, summary.identifier, summary.status?.label].filter(Boolean).join(", ");
  const description = [recordTypeLabel(summary, t), summary.context, summary.metric?.value].filter(Boolean).join(". ");
  const content = <><span className="flex min-w-0 gap-2"><RecordRowVisual summary={summary} /></span>{fields.length ? <span aria-hidden className="flex max-h-(--size-step-14) flex-wrap gap-x-3 gap-y-0 overflow-hidden ps-6 text-xs text-foreground-secondary">{fields.map((field) => <PropertyValue key={field.key}>{field.label} {field.value}</PropertyValue>)}</span> : null}</>;
  const classes = cn("flex h-auto min-h-(--size-step-11) w-full flex-col items-stretch justify-start gap-1.5 rounded-card p-3 text-start text-body font-normal whitespace-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", density === "default" && "py-4");
  const click = (event: MouseEvent<HTMLAnchorElement>) => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); event.currentTarget.focus(); open(); } };
  const keydown = (event: KeyboardEvent<HTMLAnchorElement>) => { if (event.key === "Enter" && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) { event.preventDefault(); open(); } };
  // A link only when it is safe; anything else behaves exactly like no link.
  const href = isSafeHref(summary.href) ? summary.href : undefined;
  return <KanbanCard data-slot="record-card" className={cn("gap-0 p-0", className)}>
    {href
      ? <a ref={ref as Ref<HTMLAnchorElement>} href={href} aria-label={title} aria-description={description} aria-haspopup="dialog" data-density={density} className={classes} onClick={click} onKeyDown={keydown}>{content}</a>
      : <Button ref={ref as Ref<HTMLButtonElement>} variant="ghost" aria-label={title} aria-description={description} aria-haspopup="dialog" data-density={density} className={classes} onPress={open}>{content}</Button>}
  </KanbanCard>;
}
