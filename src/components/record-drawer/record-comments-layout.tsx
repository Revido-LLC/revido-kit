"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ArrowDown, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { GridListItem, ListLayout, Text, Virtualizer } from "react-aria-components";
import { type TimelineEvent } from "../timeline/timeline";
import { Button } from "../button/button";
import { ListView } from "../list-view/list-view";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { EventLine, type EventTimeOptions } from "./record-event-line";

export interface StreamItem {
  id: string;
  kind: "comment" | "event";
  createdAt: string;
  unread?: boolean;
  replies?: StreamItem[];
  render: () => ReactNode;
  /** Structured activity event; render remains the fallback for legacy stream adapters. */
  event?: Omit<TimelineEvent, "id" | "createdAt">;
  category?: "status" | "fields" | "assignment" | "other";
  /** Stable actor identity for collapsing consecutive events; labels alone are a fallback. */
  actorId?: string;
}

export type StreamFilter = "all" | "comments" | "status" | "fields";

export interface RecordCommentStreamProps {
  /** Chronological; callers omit internal comments for client viewers. */
  items: StreamItem[];
  /** Composer node placed in record comment stream; provide it when users can add a comment. */
  composer: ReactNode;
  /** Current comment filter in record comment stream; set it when showing a subset of activity. */
  filter?: StreamFilter;
  /** Handle filter Change from the record comment stream; provide it when the application needs to respond to that interaction. */
  onFilterChange?: (filter: StreamFilter) => void;
  /** Pinned comment content in record comment stream; provide it when important context must stay above the stream. */
  pinned?: { first?: boolean; latest?: number };
  /** Item-count threshold for virtualizing record comment stream; lower it when a long activity stream needs efficient rendering. */
  virtualizeAfter?: number;
  /** Shown instead of the time when an item has no valid date. Pass a translation for non-English UIs. @default "Time unavailable" */
  timeUnavailableLabel?: string;
  /** IANA zone for event times, as in Timeline. @default the browser zone @throws RangeError for an unknown zone: there is no silent fallback. */
  timeZone?: string;
  /** "relative" ("3 hours ago"), "time" (time of day) or "dateTime" (date and time of day) for event lines, as in Timeline. @default "relative" */
  timeFormat?: "relative" | "time" | "dateTime";
}
const VIRTUAL_LAYOUT_OPTIONS = { estimatedRowHeight: 96 };

function NewDivider() {
  const t = useKitMessages();
  return <div role="separator" aria-label={t("New")} className="flex items-center gap-2 text-2xs font-medium text-primary-text"><span className="h-px flex-1 bg-primary/20" />{t("New")}<span className="h-px flex-1 bg-primary/20" /></div>;
}


function StreamComment({ item, time }: { item: StreamItem; time: EventTimeOptions }) {
  const t = useKitMessages();
  const [expanded, setExpanded] = useState(false);
  const replies = item.replies ?? [];
  const hidden = Math.max(0, replies.length - 2);
  return <div data-slot="record-stream-item" data-id={item.id} className="min-w-0 flex flex-col gap-3 py-2">
    {item.kind === "event" ? <EventLine item={item} time={time} /> : item.render()}
    {replies.length ? <div className="flex flex-col gap-2 border-s border-border-subtle ps-6">
      {!expanded && hidden > 0 ? <Button variant="ghost" size="xs" onPress={() => setExpanded(true)}>{t("{count} more replies", { count: hidden })}</Button> : null}
      {(expanded ? replies : replies.slice(-2)).map((reply) => <StreamComment key={reply.id} item={reply} time={time} />)}
    </div> : null}
  </div>;
}

function EventGroup({ items, time }: { items: StreamItem[]; time: EventTimeOptions }) {
  const t = useKitMessages();
  const [expanded, setExpanded] = useState(false);
  return <div data-slot="record-stream-item" data-id={items[0]!.id} className="min-w-0 py-1">
    <EventLine item={items[0]!} time={time}>{items.length > 1 ? <Button variant="link" size="xs" aria-expanded={expanded} onPress={() => setExpanded(!expanded)} className="h-auto p-0 font-normal text-foreground-tertiary">{expanded ? t("Hide changes") : (items.length === 2 ? t("and {count} more change", { count: items.length - 1 }) : t("and {count} more changes", { count: items.length - 1 }))}</Button> : null}</EventLine>
    {expanded ? <div className="ps-7">{items.slice(1).map((item) => <EventLine key={item.id} item={item} time={time} />)}</div> : null}
  </div>;
}

function eventGroups(items: StreamItem[]): StreamItem[][] {
  const groups: StreamItem[][] = [];
  const actor = (item: StreamItem) => item.actorId ?? (typeof item.event?.actor === "string" ? item.event.actor : undefined);
  for (const item of items) {
    const group = groups.at(-1);
    const previous = group?.at(-1);
    // Comments and unread boundaries separate bursts even when the actor is unchanged.
    if (previous?.kind === "event" && item.kind === "event" && !item.unread && actor(item) && actor(previous) === actor(item) && Date.parse(item.createdAt) - Date.parse(group![0]!.createdAt) <= 180000) group!.push(item);
    else groups.push([item]);
  }
  return groups;
}

/** One chronological conversation after the record body: quiet interleaved events, expandable history, composer last. */
export function RecordCommentStream({ items, composer, filter: controlledFilter, onFilterChange, pinned, virtualizeAfter = 100, timeUnavailableLabel, timeZone, timeFormat }: RecordCommentStreamProps) {
  const t = useKitMessages();
  const time = useMemo(() => ({ timeZone, timeFormat, timeUnavailableLabel }), [timeZone, timeFormat, timeUnavailableLabel]);
  const [localFilter, setFilter] = useState<StreamFilter>("all");
  const filter = controlledFilter ?? localFilter;
  const [expanded, setExpanded] = useState(false);
  const [awayFromLatest, setAwayFromLatest] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const latest = useRef<HTMLDivElement>(null);
  const [latestElement, setLatestElement] = useState<HTMLDivElement | null>(null);
  const trackLatest = useCallback((node: HTMLDivElement | null) => { latest.current = node; setLatestElement(node); }, []);
  const visible = useMemo(() => [...items].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)).filter((item) => filter === "all" || (filter === "comments" ? item.kind === "comment" : item.kind === "event" && (item.category === filter || (filter === "fields" && item.category === "assignment")))), [items, filter]);
  const latestCount = Math.max(0, pinned?.latest ?? visible.length);
  const keepFirst = pinned?.first !== false;
  const tailStart = Math.max(keepFirst ? 1 : 0, visible.length - latestCount);
  const hiddenCount = Math.max(0, tailStart - (keepFirst ? 1 : 0));
  const displayed = useMemo(() => expanded || hiddenCount === 0 ? visible : [...(keepFirst && visible.length ? [visible[0]!] : []), ...visible.slice(tailStart)], [expanded, hiddenCount, keepFirst, tailStart, visible]);
  const grouped = useMemo(() => eventGroups(displayed), [displayed]);
  const rows = useMemo(() => grouped.map((group) => ({ id: group[0]!.id, group })), [grouped]);
  const virtualized = displayed.length > virtualizeAfter;
  const lastId = rows.at(-1)?.id;
  const unreadIndex = visible.findIndex((item) => item.unread);
  const unreadId = visible[unreadIndex]?.id;
  const unreadHidden = !expanded && hiddenCount > 0 && unreadIndex >= (keepFirst ? 1 : 0) && unreadIndex < tailStart;

  useEffect(() => {
    // A virtualized last row may not exist in the DOM until we scroll to it.
    if (!latestElement) return;
    if (typeof IntersectionObserver === "undefined") return;
    // ListView does not expose a ref; its own scroll surface is scoped here.
    const scrollRoot = virtualized ? viewport.current?.querySelector('[data-slot="list-view"]') : null;
    const observer = new IntersectionObserver(([entry]) => { if (entry) setAwayFromLatest(!entry.isIntersecting); }, { root: scrollRoot ?? null });
    observer.observe(latestElement);
    return () => observer.disconnect();
  }, [latestElement, virtualized]);

  const history = virtualized ? <Virtualizer layout={ListLayout} layoutOptions={VIRTUAL_LAYOUT_OPTIONS} shouldObserveItemSize>
    <ListView aria-label={t("Comments")} selectionMode="none" items={rows} dependencies={[unreadId, lastId, time, t]} className="h-(--size-step-96) overflow-auto scrollbar-subtle">
      {(row) => <GridListItem id={row.id} textValue={t("{kind} {date}", { kind: row.group[0]!.kind === "event" ? t("event") : t("comment"), date: row.group[0]!.createdAt })} className="min-w-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/35"><Text slot="description" elementType="div">{row.id === unreadId ? <NewDivider /> : null}<div ref={row.id === lastId ? trackLatest : undefined}>{row.group[0]!.kind === "event" ? <EventGroup items={row.group} time={time} /> : <StreamComment item={row.group[0]!} time={time} />}</div></Text></GridListItem>}
    </ListView>
  </Virtualizer> : grouped.map((group, index) => <div key={group[0]!.id}>
    {group[0]!.id === unreadId ? <NewDivider /> : null}
    {group[0]!.kind === "event" ? <EventGroup items={group} time={time} /> : <StreamComment item={group[0]!} time={time} />}
    {!expanded && hiddenCount > 0 && keepFirst && index === 0 ? <>
      {unreadHidden ? <NewDivider /> : null}
      <Button variant="ghost" size="sm" onPress={() => setExpanded(true)}>{hiddenCount === 1 ? t("Show {count} earlier update", { count: hiddenCount }) : t("Show {count} earlier updates", { count: hiddenCount })}</Button>
    </> : null}
  </div>);

  return <section data-slot="record-comment-stream" aria-label={t("Record activity")} className="flex flex-col gap-4">
    <div data-slot="record-stream-header" className="flex items-center justify-between gap-2">
      <h3 className="text-body font-medium text-foreground">{t("Activity")}</h3>
      <MenuTrigger><Button variant="ghost" size="xs" aria-label={t("Activity filter")} className="text-foreground-tertiary">{{ all: t("All"), comments: t("Comments"), status: t("Status"), fields: t("Fields") }[filter]}<ChevronDown /></Button>
        <Menu aria-label={t("Activity filters")} selectionMode="single" selectedKeys={[filter]} onSelectionChange={(keys) => {
          if (keys === "all") return;
          const next = [...keys][0] as StreamFilter | undefined;
          if (next) { setFilter(next); onFilterChange?.(next); }
        }}>
          {(["all", "comments", "status", "fields"] as const).map((key) => <MenuItem key={key} id={key}>{{ all: t("All"), comments: t("Comments"), status: t("Status"), fields: t("Fields") }[key]}</MenuItem>)}
        </Menu>
      </MenuTrigger>
    </div>
    <div ref={viewport} role="region" aria-label={t("Comment stream")} className="relative min-w-0">
      {!keepFirst && !expanded && hiddenCount > 0 ? <>{unreadHidden ? <NewDivider /> : null}<Button variant="ghost" size="sm" onPress={() => setExpanded(true)}>{hiddenCount === 1 ? t("Show {count} earlier update", { count: hiddenCount }) : t("Show {count} earlier updates", { count: hiddenCount })}</Button></> : null}
      {history}
      {!virtualized ? <div ref={trackLatest} data-slot="record-stream-end" className="h-px" /> : null}
      {(latestElement ? awayFromLatest : virtualized) ? <div className={
        // position-exception: jump control floats above the scroll log edge
        "sticky bottom-2 flex justify-center"
      }><Button variant="secondary" size="sm" onPress={() => {
        const historyViewport = viewport.current?.querySelector('[data-slot="list-view"]');
        if (virtualized && historyViewport) historyViewport.scrollTop = historyViewport.scrollHeight;
        else latest.current?.scrollIntoView({ block: "end", behavior: "auto" });
      }}><ArrowDown />{t("Jump to latest")}</Button></div> : null}
    </div>
    {composer ? <div data-slot="record-composer">{composer}</div> : null}
  </section>;
}
