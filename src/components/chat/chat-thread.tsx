"use client";

import { ArrowDown } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import { useObjectRef } from "react-aria";
import { cn } from "../../lib/cn";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { ChatVariantContext } from "./chat-context";
import { chatMessageChanges, chatScrollTop, isChatPinned, type ChatScrollMetrics } from "./chat-scroll";

export interface ChatThreadProps extends Omit<ComponentProps<"div">, "onKeyDown"> {
  /** Ordered stable IDs of all loaded messages (including system notices); update on prepend/append. */
  messageIds: readonly string[];
  /** Direct threads hide incoming attribution for all nested groups. @default group */
  variant?: "direct" | "group";
  /** Load one page of earlier history. Rejections show a localized retry state. */
  onLoadOlder?: () => void | Promise<void>;
  /** Controls whether the chat thread older is shown or enabled; set it when that state applies. */
  hasOlder?: boolean;
  /** Show older-message loading feedback in chat thread; enable it while fetching previous history. */
  loadingOlder?: boolean;
  /** Receives key events before the built-in message navigation; preventDefault to opt out. */
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
}
interface Snapshot { metrics: ChatScrollMetrics; anchor?: { id: string; top: number } }
const selector = "[data-chat-message]";

/**
 * Scrollable chat log: follow the bottom, preserve a visible anchor on history/media changes,
 * and announce only appended messages (history never re-announces). Set a height with className.
 * Up/Down and Home/End move a roving focus between articles, leaving nested controls/editors alone.
 * Loaded messages remain mounted, including above 300; see chat docs for the accessibility/media tradeoff.
 */
export function ChatThread({ messageIds, variant = "group", onLoadOlder, hasOlder = false, loadingOlder = false, children, className, ref, "aria-label": label, onScroll, onKeyDown, onFocusCapture, ...props }: ChatThreadProps) {
  const t = useKitMessages();
  const scrollRef = useObjectRef(ref);
  const contentRef = useRef<HTMLDivElement>(null);
  const previousIds = useRef<readonly string[] | undefined>(undefined);
  const snapshot = useRef<Snapshot | undefined>(undefined);
  const pinned = useRef(true);
  const focusedId = useRef<string | undefined>(undefined);
  const loadingRef = useRef(false);
  const initialHistoryLoad = useRef(false);
  const loadGeneration = useRef(0);
  const queuedArrivals = useRef(0);
  const mounted = useRef(true);
  const announceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [away, setAway] = useState(false);
  const [unread, setUnread] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const [pending, setPending] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const countLabel = (count: number) => count === 1 ? t("1 new message") : t("{count} new messages", { count });
  const capture = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    const anchor = Array.from(el.querySelectorAll<HTMLElement>(selector)).find((node) => node.getBoundingClientRect().bottom > top);
    snapshot.current = { metrics: { scrollTop: el.scrollTop, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight }, anchor: anchor ? { id: anchor.dataset.chatMessage!, top: anchor.getBoundingClientRect().top - top } : undefined };
  }, [scrollRef]);
  const restore = useCallback((reset = false, prepended = false) => {
    const el = scrollRef.current;
    if (!el) return;
    const before = snapshot.current;
    if (before) {
      const anchor = before.anchor ? Array.from(el.querySelectorAll<HTMLElement>(selector)).find((node) => node.dataset.chatMessage === before.anchor!.id) : undefined;
      const anchorDelta = anchor ? anchor.getBoundingClientRect().top - el.getBoundingClientRect().top - before.anchor!.top : undefined;
      el.scrollTop = chatScrollTop(before.metrics, el, { pinned: reset || pinned.current, prepended, anchorDelta });
    } else el.scrollTop = Math.max(0, el.scrollHeight - el.clientHeight);
    capture();
  }, [capture, scrollRef]);

  // Runs before paint, with the previous measured anchor still available. Native overflow anchoring is disabled.
  useIsomorphicLayoutEffect(() => {
    if (messageIds.length === 0 && loadingOlder) initialHistoryLoad.current = true;
    const changes = previousIds.current?.length === 0 && messageIds.length > 0
      ? { reset: false, prepended: false, appended: initialHistoryLoad.current || loadingOlder ? 0 : messageIds.length }
      : chatMessageChanges(previousIds.current ?? [], messageIds);
    if (changes.reset) {
      loadGeneration.current += 1;
      loadingRef.current = false;
      queuedArrivals.current = 0;
      setPending(false);
      setLoadError(false);
      pinned.current = true;
      setAway(false);
      setUnread(0);
      setAnnouncement("");
      clearTimeout(announceTimer.current);
    }
    // Keep the load context through a batched data + pending update, but release it
    // after an empty response so the first subsequent live message is announced.
    if (messageIds.length > 0 || (!pending && !loadingOlder)) initialHistoryLoad.current = false;
    restore(changes.reset, changes.prepended);
    if (changes.appended) {
      if (!pinned.current) setUnread((count) => count + changes.appended);
      // Clear first so consecutive equally-sized arrival batches are announced again.
      setAnnouncement("");
      clearTimeout(announceTimer.current);
      queuedArrivals.current += changes.appended;
      announceTimer.current = setTimeout(() => {
        setAnnouncement(countLabel(queuedArrivals.current));
        queuedArrivals.current = 0;
      }, 40);
    }
    previousIds.current = [...messageIds];
    const nodes = scrollRef.current?.querySelectorAll<HTMLElement>(selector);
    const active = nodes && Array.from(nodes).some((node) => node.dataset.chatMessage === focusedId.current) ? focusedId.current : nodes?.[0]?.dataset.chatMessage;
    nodes?.forEach((node) => { node.tabIndex = node.dataset.chatMessage === active ? 0 : -1; });
  });
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => restore());
    if (contentRef.current) observer.observe(contentRef.current);
    if (scrollRef.current) observer.observe(scrollRef.current);
    return () => observer.disconnect();
  }, [restore, scrollRef]);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; clearTimeout(announceTimer.current); };
  }, []);

  const loadOlder = async () => {
    if (!onLoadOlder || loadingOlder || loadingRef.current) return;
    loadingRef.current = true;
    initialHistoryLoad.current = messageIds.length === 0;
    const generation = loadGeneration.current;
    setPending(true);
    setLoadError(false);
    try { await onLoadOlder(); } catch {
      if (mounted.current && generation === loadGeneration.current) setLoadError(true);
    } finally {
      if (mounted.current && generation === loadGeneration.current) {
        loadingRef.current = false;
        setPending(false);
      }
    }
  };
  const jump = () => {
    const el = scrollRef.current;
    if (!el) return;
    // Instant scroll respects reduced motion and avoids competing with newly arriving media.
    el.scrollTop = Math.max(0, el.scrollHeight - el.clientHeight);
    pinned.current = true;
    setAway(false);
    setUnread(0);
    const last = el.querySelectorAll<HTMLElement>(selector);
    const target = last.item(last.length - 1);
    if (target) {
      last.forEach((node) => { node.tabIndex = node === target ? 0 : -1; });
      focusedId.current = target.dataset.chatMessage;
      target.focus({ preventScroll: true });
    }
    capture();
  };
  const navigate = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.matches(selector)) return;
    const nodes = Array.from(scrollRef.current?.querySelectorAll<HTMLElement>(selector) ?? []);
    const index = nodes.indexOf(target);
    const next = event.key === "Home" ? 0 : event.key === "End" ? nodes.length - 1 : event.key === "ArrowUp" ? Math.max(0, index - 1) : event.key === "ArrowDown" ? Math.min(nodes.length - 1, index + 1) : -1;
    if (next < 0) return;
    event.preventDefault();
    nodes[next]?.focus();
  };
  const loading = loadingOlder || pending;
  return <ChatVariantContext.Provider value={variant}><div data-slot="chat-thread-frame" className="relative flex min-h-0 flex-1 flex-col">
    <div {...props} ref={scrollRef} data-slot="chat-thread" role="log" aria-label={label ?? t("Chat messages")} aria-live="off" aria-relevant="additions" tabIndex={0} className={cn("scrollbar-subtle min-h-0 flex-auto overflow-y-auto overscroll-contain bg-chat [overflow-anchor:none]", className)} onKeyDown={navigate} onFocusCapture={(event) => {
      onFocusCapture?.(event);
      const target = event.target;
      if (target instanceof HTMLElement && target.matches(selector)) {
        focusedId.current = target.dataset.chatMessage;
        scrollRef.current?.querySelectorAll<HTMLElement>(selector).forEach((node) => { node.tabIndex = node === target ? 0 : -1; });
      }
    }} onScroll={(event) => {
      pinned.current = isChatPinned(event.currentTarget);
      setAway(!pinned.current);
      if (pinned.current) setUnread(0);
      capture();
      onScroll?.(event);
    }}>
      <div ref={contentRef} data-slot="chat-thread-content" className="chat-column min-h-full px-4 py-4">
        <div data-slot="chat-thread-column" className="flex min-w-0 flex-col gap-3">
        {(hasOlder && onLoadOlder) || loading ? <div className="flex justify-center py-2"><Button variant="ghost" size="sm" onPress={() => { void loadOlder(); }} loading={loading}>{loading ? t("Loading older messages…") : loadError ? t("Could not load older messages. Try again.") : t("Load older messages")}</Button></div> : null}
        {children}
        </div>
      </div>
    </div>
    <span data-slot="chat-announcer" role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</span>
    {away ? <div className={
      // position-exception: jump control floats over the scroll log
      "pointer-events-none absolute inset-x-0 bottom-4 z-raised flex justify-center"
    }><Button variant="outline" size="sm" onPress={jump} className="pointer-events-auto gap-2 shadow-popover"><Icon as={ArrowDown} size="sm" />{t("Jump to latest")}{unread > 0 ? <span className="text-primary-text">{countLabel(unread)}</span> : null}</Button></div> : null}
  </div></ChatVariantContext.Provider>;
}
