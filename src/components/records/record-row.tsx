"use client";
import { type KeyboardEvent, type MouseEvent, type Ref } from "react";
import { isSafeHref } from "../../lib/safe-href";
import { cn } from "../../lib/cn";
import { ListRowButton } from "../list-view/list-row-button";
import { OptionLeadingContent } from "../option/option-item-content";
import type { OptionLeading } from "../option/option";
import { useRecordProvider } from "./record-provider";
import { recordTypeLabel, type RecordSummary } from "./types";

export interface RecordRowProps {
  summary: RecordSummary;
  density?: "compact" | "default";
  onOpen?: (summary: RecordSummary) => void;
  className?: string;
  ref?: Ref<HTMLAnchorElement | HTMLButtonElement>;
}
export function recordLeading(summary: RecordSummary): OptionLeading {
  if (summary.leading.kind === "icon") {
    const icons = { person: "user", client: "users", deal: "flag", proposal: "file-text", project: "folder-kanban", feature: "sparkles", module: "folder-open", task: "check", bug: "octagon-alert", meeting: "users", doc: "file-text" } as const;
    return { kind: "icon", icon: icons[summary.leading.icon] };
  }
  return summary.leading;
}
export function RecordRowVisual({ summary }: { summary: RecordSummary }) {
  const type = recordTypeLabel(summary);
  return <><span aria-hidden className="shrink-0 self-start pt-0.5"><OptionLeadingContent leading={recordLeading(summary)} /></span><span className="flex min-w-0 flex-1 flex-col gap-0.5"><span className="flex min-w-0 items-center gap-2"><span className="min-w-0 flex-1 truncate font-medium">{summary.title}</span>{summary.identifier ? <span className="hidden shrink-0 font-mono text-2xs text-foreground-secondary @[22rem]:inline">{summary.identifier}</span> : null}{summary.status ? <span className="max-w-28 shrink-0 truncate text-xs text-foreground-secondary" title={summary.status.label}>{summary.status.label.slice(0, 14)}</span> : null}{summary.metric ? <span className="max-w-32 shrink-0 truncate text-end text-xs tabular-nums">{summary.metric.value}</span> : null}</span><span aria-hidden className="flex min-w-0 gap-1 text-xs text-foreground-secondary"><span className="shrink-0">{type}</span>{summary.context ? <span className="truncate">· {summary.context}</span> : null}</span></span></>;
}
function description(summary: RecordSummary) { return [recordTypeLabel(summary), summary.context, summary.metric?.value].filter(Boolean).join(". ") + "."; }
/** Two-line record opener for Rev lists. Use a plain ListRow for selectable work lists. */
export function RecordRow({ summary, density = "compact", onOpen, className, ref }: RecordRowProps) {
  const provider = useRecordProvider();
  const desc = description(summary);
  const name = [summary.title, summary.identifier, summary.status?.label].filter(Boolean).join(", ");
  const open = () => (onOpen ?? provider?.openRecord)?.(summary);
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); event.currentTarget.focus(); open(); } };
  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => { if (event.key === "Enter" && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) { event.preventDefault(); open(); } };
  const classes = cn("@container flex min-h-11 w-full min-w-0 items-center gap-2 rounded-control px-3 py-2 text-start text-body text-foreground outline-none hover:bg-background-hover focus-visible:ring-3 focus-visible:ring-ring/35", density === "default" && "py-3", className);
  // A link only when it is safe; anything else behaves exactly like no link.
  const href = isSafeHref(summary.href) ? summary.href : undefined;
  if (!href) return <ListRowButton ref={ref as Ref<HTMLButtonElement>} data-slot="record-row" title={<RecordRowVisual summary={summary} />} aria-label={name} aria-description={desc} aria-haspopup="dialog" onPress={open} className={cn(classes, "gap-0 [&>span]:w-full")} />;
  return <a ref={ref as Ref<HTMLAnchorElement>} data-slot="record-row" data-density={density} href={href} aria-label={name} aria-description={desc} aria-haspopup="dialog" className={classes} onClick={handleClick} onKeyDown={handleKeyDown}><RecordRowVisual summary={summary} /></a>;
}
