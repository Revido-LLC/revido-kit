"use client";

import { Bot, Circle, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { StatusIcon, type StatusCategory } from "../status-icon/status-icon";
import { Tooltip } from "../tooltip/tooltip";

/** A small marker: workflow status, person, ordinary icon, or automation. */
export type TimelineLeading =
  | { kind: "status"; category: StatusCategory }
  | { kind: "avatar"; name: string; src?: string }
  | { kind: "icon"; icon: LucideIcon }
  | { kind: "bot" };

/** One dated activity sentence, with optional concise detail and editing links. */
export interface TimelineEvent {
  id: string;
  createdAt: string;
  actor?: ReactNode;
  action: ReactNode;
  details?: ReactNode;
  leading?: TimelineLeading;
  tone?: "default" | "warning" | "danger";
}

function relativeTime(date: Date, now: Date) {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const magnitude = Math.abs(seconds);
  const unit = magnitude < 60 ? "second" : magnitude < 3600 ? "minute" : magnitude < 86400 ? "hour" : magnitude < 604800 ? "day" : magnitude < 2592000 ? "week" : magnitude < 31536000 ? "month" : "year";
  const divisor = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2592000, year: 31536000 }[unit];
  return new Intl.RelativeTimeFormat("en-US", { numeric: "auto" }).format(Math.round(seconds / divisor), unit);
}

/** Shared activity row for Timeline and interleaved RecordCommentStream events; use as="div" outside a list. */
export function TimelineItem({ event, as: Element = "li", now = new Date(), density = "compact" }: { event: TimelineEvent; as?: "li" | "div"; now?: Date; density?: "default" | "compact" }) {
  const tone = event.tone ?? "default";
  const leading = event.leading;
  const date = new Date(event.createdAt);
  const validDate = !Number.isNaN(date.getTime());
  const absolute = validDate ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date) : "Time unavailable";
  return <Element role={Element === "li" ? "listitem" : undefined} data-slot="timeline-item" data-tone={tone} className={cn("relative flex min-w-0 gap-2 border-l pl-3 text-body", density === "compact" ? "py-2" : "py-3", tone === "warning" ? "border-warning/25" : tone === "danger" ? "border-destructive/25" : "border-border-subtle")}>
    <span data-slot="timeline-marker" className={cn("mt-0.5 inline-flex size-4 shrink-0 items-center justify-center", tone === "warning" ? "text-warning" : tone === "danger" ? "text-destructive" : "text-foreground-tertiary")}>
      {leading?.kind === "avatar" ? <Avatar name={leading.name} src={leading.src} size="xs" className="size-4" /> : leading?.kind === "status" ? <StatusIcon category={leading.category} className="size-4 text-current" /> : <Icon as={leading?.kind === "bot" ? Bot : leading?.kind === "icon" ? leading.icon : Circle} className="text-current" />}
    </span>
    <div className="min-w-0 flex-1 space-y-0.5">
      <div className="text-foreground">{event.actor ? <><span className="font-medium">{event.actor}</span>{" "}</> : null}{event.action}</div>
      {event.details ? <div data-slot="timeline-details" className="space-y-1 text-xs text-foreground-secondary">{event.details}</div> : null}
      {validDate ? <Tooltip content={absolute}><Button variant="link" size="xs" className="h-auto p-0 font-normal text-foreground-tertiary"><time dateTime={event.createdAt} title={absolute} className="inline-block rounded-control text-xs text-foreground-tertiary outline-none focus-visible:ring-3 focus-visible:ring-ring/35">{relativeTime(date, now)}</time></Button></Tooltip> : <span className="text-xs text-foreground-tertiary">{absolute}</span>}
    </div>
  </Element>;
}

/** A compact activity list grouped by day. Use for event history; editable conversations belong in RecordCommentStream. */
export function Timeline({ items, now = new Date(), limit = 5, density = "compact", "aria-label": label = "Activity", className }: { items: readonly TimelineEvent[]; now?: Date; limit?: number; density?: "default" | "compact"; "aria-label"?: string; className?: string }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, limit);
  const hidden = Math.max(0, items.length - limit);
  const groups: { key: string; title: string; events: TimelineEvent[] }[] = [];
  const today = now.toDateString();
  const yesterday = new Date(now); yesterday.setDate(yesterday.getDate() - 1);
  // Keep the caller's order: ledger sequence is more authoritative than a timestamp.
  for (const event of shown) {
    const date = new Date(event.createdAt);
    const key = Number.isNaN(date.getTime()) ? "unknown" : date.toDateString();
    const title = key === today ? "Today" : key === yesterday.toDateString() ? "Yesterday" : key === "unknown" ? "Earlier" : new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", ...(date.getFullYear() !== now.getFullYear() ? { year: "numeric" } as const : {}) }).format(date);
    const last = groups.at(-1);
    if (last?.key === key) last.events.push(event); else groups.push({ key, title, events: [event] });
  }
  return <div role="list" data-slot="timeline" aria-label={label} className={cn("min-w-0 space-y-3", className)}>
    {groups.map((group, index) => <section role="group" key={`${group.key}:${index}`} aria-label={group.title}>
      <h4 className="mb-1 text-xs font-medium text-foreground-tertiary">{group.title}</h4>
      <ol role="presentation">{group.events.map((event) => <TimelineItem key={event.id} event={event} now={now} density={density} />)}</ol>
    </section>)}
    {hidden > 0 ? <Button variant="ghost" size="xs" aria-expanded={expanded} onPress={() => setExpanded(!expanded)}>{expanded ? "Show less" : `Show ${hidden} more`}</Button> : null}
  </div>;
}
