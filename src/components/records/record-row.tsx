"use client";
import { useKitMessages } from "../../providers/kit-messages";
import type { KitMessageFormatter } from "../../lib/messages";
import { type KeyboardEvent, type MouseEvent, type Ref } from "react";
import { isSafeHref } from "../../lib/safe-href";
import { cn } from "../../lib/cn";
import { interactiveRow, rowPadding } from "../../lib/surface-styles";
import { Button } from "../button/button";
import { RecordTypeIcon } from "./record-type-icon";
import { useRecordProvider } from "./record-provider";
import { recordTypeLabel, type RecordSummary } from "./types";

export interface RecordRowProps {
  /** Summary data rendered by record row; provide it when the record has been loaded. */
  summary: RecordSummary;
  /** Row spacing for the record row; use compact in dense lists and default or comfortable where space allows. */
  density?: "compact" | "default";
  /** Handle open from the record row; provide it when the application needs to respond to that interaction. */
  onOpen?: (summary: RecordSummary) => void;
  className?: string;
  ref?: Ref<HTMLAnchorElement | HTMLButtonElement>;
}
/** Two-line record content: leading glyph, title line with metadata, and the type/context line. */
export function RecordRowVisual({ summary }: { summary: RecordSummary }) {
  const t = useKitMessages();
  const type = recordTypeLabel(summary, t);
  return <>
    <span aria-hidden className="flex shrink-0 items-center justify-center self-start pt-0.5">
      <RecordTypeIcon type={summary.type} label={summary.title} avatarUrl={summary.leading.kind === "avatar" ? summary.leading.src : undefined} />
    </span>
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="flex min-w-0 items-center gap-2">
        <span data-slot="record-row-title" className="min-w-(--size-step-12) flex-1 truncate font-medium text-foreground">{summary.title}</span>
        {summary.identifier ? <span className="hidden shrink-0 text-2xs font-medium text-foreground-tertiary tabular-nums @[32rem]:inline">{summary.identifier}</span> : null}
        {summary.status ? <span className="max-w-(--size-step-28) shrink-0 truncate text-xs text-foreground-secondary" title={summary.status.label}>{summary.status.label}</span> : null}
        {summary.metric ? <span data-slot="record-row-metric" className="min-w-0 max-w-(--size-step-64) shrink truncate text-end text-xs text-foreground-secondary tabular-nums" title={summary.metric.value}>{summary.metric.value}</span> : null}
      </span>
      <span aria-hidden className="flex min-w-0 gap-1 text-xs text-foreground-secondary">
        <span className="shrink-0">{type}</span>
        {summary.context ? <span className="truncate">· {summary.context}</span> : null}
      </span>
    </span>
  </>;
}
function description(summary: RecordSummary, t: KitMessageFormatter) { return [recordTypeLabel(summary, t), summary.context, summary.metric?.value].filter(Boolean).join(". ") + "."; }
/** Two-line record opener for Rev lists. Use a plain ListRow for selectable work lists. */
export function RecordRow({ summary, density = "compact", onOpen, className, ref }: RecordRowProps) {
  const provider = useRecordProvider();
  const desc = description(summary, useKitMessages());
  const name = [summary.title, summary.identifier, summary.status?.label].filter(Boolean).join(", ");
  const open = () => (onOpen ?? provider?.openRecord)?.(summary);
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); event.currentTarget.focus(); open(); } };
  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => { if (event.key === "Enter" && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) { event.preventDefault(); open(); } };
  // Full-width row surface: one flex line owns its padding, hover/active state and focus ring.
  const classes = cn("@container flex w-full min-w-0 items-center gap-2 rounded-control text-start text-body text-foreground", interactiveRow, rowPadding[density], className);
  // A link only when it is safe; anything else behaves exactly like no link.
  const href = isSafeHref(summary.href) ? summary.href : undefined;
  // Button's own control metrics yield to the row primitive: auto height, start alignment and wrapping text.
  const buttonClasses = cn(classes, "h-auto justify-start whitespace-normal font-normal");
  if (!href) return <Button ref={ref as Ref<HTMLButtonElement>} data-slot="record-row" data-density={density} variant="ghost" aria-label={name} aria-description={desc} aria-haspopup="dialog" onPress={open} className={buttonClasses}><RecordRowVisual summary={summary} /></Button>;
  return <a ref={ref as Ref<HTMLAnchorElement>} data-slot="record-row" data-density={density} href={href} aria-label={name} aria-description={desc} aria-haspopup="dialog" className={classes} onClick={handleClick} onKeyDown={handleKeyDown}><RecordRowVisual summary={summary} /></a>;
}
