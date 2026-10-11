"use client";

import { ArrowDown } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { GridListItem, ListLayout, Text, Virtualizer } from "react-aria-components";
import { Button } from "../button/button";
import { ListView } from "../list-view/list-view";
import { SegmentedControl } from "../segmented-control/segmented-control";

export interface StreamItem {
  id: string;
  kind: "comment" | "event";
  createdAt: string;
  unread?: boolean;
  replies?: StreamItem[];
  render: () => ReactNode;
}

export interface RecordCommentStreamProps {
  /** Chronological; callers omit internal comments for client viewers. */
  items: StreamItem[];
  composer: ReactNode;
  filter?: "comments" | "all";
  onFilterChange?: (filter: "comments" | "all") => void;
  pinned?: { first?: boolean; latest?: number };
  virtualizeAfter?: number;
}
const VIRTUAL_LAYOUT_OPTIONS = { estimatedRowHeight: 96 };

function NewDivider() {
  return <div role="separator" aria-label="New" className="my-3 flex items-center gap-2 text-2xs font-medium text-primary-text"><span className="h-px flex-1 bg-primary/20" />New<span className="h-px flex-1 bg-primary/20" /></div>;
}

function StreamComment({ item }: { item: StreamItem }) {
  const [expanded, setExpanded] = useState(false);
  const replies = item.replies ?? [];
  const hidden = Math.max(0, replies.length - 2);
  return <div data-slot="record-stream-item" data-id={item.id} className="min-w-0 space-y-3 py-2">
    {item.render()}
    {replies.length ? <div className="ml-3 space-y-2 border-l border-border-subtle pl-3">
      {!expanded && hidden > 0 ? <Button variant="ghost" size="xs" onPress={() => setExpanded(true)}>{hidden} more replies</Button> : null}
      {(expanded ? replies : replies.slice(-2)).map((reply) => <StreamComment key={reply.id} item={reply} />)}
    </div> : null}
  </div>;
}

/** Comments above the record body: first context + latest three, expandable threads and virtualized history. */
export function RecordCommentStream({ items, composer, filter: controlledFilter, onFilterChange, pinned, virtualizeAfter = 100 }: RecordCommentStreamProps) {
  const [localFilter, setFilter] = useState<"comments" | "all">("comments");
  const filter = controlledFilter ?? localFilter;
  const [expanded, setExpanded] = useState(false);
  const [awayFromLatest, setAwayFromLatest] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const latest = useRef<HTMLDivElement>(null);
  const [latestElement, setLatestElement] = useState<HTMLDivElement | null>(null);
  const trackLatest = useCallback((node: HTMLDivElement | null) => { latest.current = node; setLatestElement(node); }, []);
  const visible = useMemo(() => items.filter((item) => filter === "all" || item.kind === "comment"), [items, filter]);
  const latestCount = Math.max(0, pinned?.latest ?? 3);
  const keepFirst = pinned?.first !== false;
  const tailStart = Math.max(keepFirst ? 1 : 0, visible.length - latestCount);
  const hiddenCount = Math.max(0, tailStart - (keepFirst ? 1 : 0));
  const displayed = useMemo(() => expanded || hiddenCount === 0 ? visible : [...(keepFirst && visible.length ? [visible[0]!] : []), ...visible.slice(tailStart)], [expanded, hiddenCount, keepFirst, tailStart, visible]);
  const virtualized = displayed.length > virtualizeAfter;
  const lastId = displayed.at(-1)?.id;
  const unreadIndex = visible.findIndex((item) => item.unread);
  const unreadId = visible[unreadIndex]?.id;
  const unreadHidden = !expanded && hiddenCount > 0 && unreadIndex >= (keepFirst ? 1 : 0) && unreadIndex < tailStart;

  useEffect(() => {
    // A virtualized last row may not exist in the DOM until we scroll to it.
    if (!latestElement) { setAwayFromLatest(virtualized); return; }
    if (typeof IntersectionObserver === "undefined") return;
    // ListView does not expose a ref; its own scroll surface is scoped here.
    const scrollRoot = virtualized ? viewport.current?.querySelector('[data-slot="list-view"]') : null;
    const observer = new IntersectionObserver(([entry]) => { if (entry) setAwayFromLatest(!entry.isIntersecting); }, { root: scrollRoot ?? null });
    observer.observe(latestElement);
    return () => observer.disconnect();
  }, [latestElement, virtualized]);

  const history = virtualized ? <Virtualizer layout={ListLayout} layoutOptions={VIRTUAL_LAYOUT_OPTIONS} shouldObserveItemSize>
    <ListView aria-label="Comments" selectionMode="none" items={displayed} dependencies={[unreadId, lastId]} className="h-96 overflow-auto scrollbar-subtle">
      {(item) => <GridListItem id={item.id} textValue={`${item.kind} ${item.createdAt}`} className="min-w-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/35"><Text slot="description" elementType="div">{item.id === unreadId ? <NewDivider /> : null}<div ref={item.id === lastId ? trackLatest : undefined}><StreamComment item={item} /></div></Text></GridListItem>}
    </ListView>
  </Virtualizer> : displayed.map((item, index) => <div key={item.id}>
    {item.id === unreadId ? <NewDivider /> : null}
    <StreamComment item={item} />
    {!expanded && hiddenCount > 0 && keepFirst && index === 0 ? <>
      {unreadHidden ? <NewDivider /> : null}
      <Button variant="ghost" size="sm" onPress={() => setExpanded(true)}>Show {hiddenCount} earlier comments</Button>
    </> : null}
  </div>);

  return <section data-slot="record-comment-stream" aria-label="Record activity" className="space-y-4">
    <SegmentedControl aria-label="Activity filter" size="sm" value={filter} onChange={(next) => { setFilter(next); onFilterChange?.(next); }} options={[{ value: "comments", label: "Comments" }, { value: "all", label: "All activity" }]} />
    <div data-slot="record-composer">{composer}</div>
    <div ref={viewport} role="region" aria-label="Comment stream" className="relative min-w-0">
      {!keepFirst && !expanded && hiddenCount > 0 ? <>{unreadHidden ? <NewDivider /> : null}<Button variant="ghost" size="sm" onPress={() => setExpanded(true)}>Show {hiddenCount} earlier comments</Button></> : null}
      {history}
      {!virtualized ? <div ref={trackLatest} data-slot="record-stream-end" className="h-px" /> : null}
      {awayFromLatest ? <div className="sticky bottom-2 flex justify-center"><Button variant="secondary" size="sm" onPress={() => {
        const historyViewport = viewport.current?.querySelector('[data-slot="list-view"]');
        if (virtualized && historyViewport) historyViewport.scrollTop = historyViewport.scrollHeight;
        else latest.current?.scrollIntoView({ block: "end", behavior: "auto" });
      }}><ArrowDown />Jump to latest</Button></div> : null}
    </div>
  </section>;
}
