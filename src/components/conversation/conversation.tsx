"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ArrowDown } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref, type UIEvent } from "react";
import { cn } from "../../lib/cn";
import { threadColumn } from "../../lib/thread-styles";
import { Button } from "../button/button";
import { ConversationOutline, type ConversationOutlineItem } from "./conversation-outline";

export interface ConversationProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Ref to the outer layout element. */
  ref?: Ref<HTMLDivElement>;
  /** Messages and their companions (typing indicator, work steps, empty state), newest last. */
  children: ReactNode;
  /** Accessible name of the message log. Pass a translation for non-English UIs. @default "Conversation" */
  "aria-label"?: string;
  /** A reply is being produced. Sets `aria-busy` on the log so a screen reader announces the reply once, when it settles. @default false */
  isBusy?: boolean;
  /** `readable` centres a 36rem column; `wide` a 784px one, for customer threads and email; `full` uses the whole width (side panels). @default "readable" */
  width?: "readable" | "wide" | "full";
  /** Space between messages: `default` for a page, `compact` for a side panel. @default "default" */
  density?: "default" | "compact";
  /** Keep the newest content in view while the reader is at the bottom. Never moves a reader who has scrolled up. @default true */
  stickToBottom?: boolean;
  /** Text of the button that returns to the newest message, shown only while the reader has scrolled up. Pass a translation for non-English UIs. @default "Jump to latest" */
  jumpToLatestLabel?: string;
  /** Extra classes for the scrolling log element, for example padding or a background. */
  scrollClassName?: string;
  /** Ref to the scrolling log element, for apps that restore a saved scroll position or load earlier messages. */
  logRef?: Ref<HTMLDivElement>;
  /** Called on every scroll of the log, after the Kit has updated its own state. For apps that save a reading position. */
  onLogScroll?: (event: UIEvent<HTMLDivElement>) => void;
  /** Your messages, oldest first, for the outline in the top-right corner. Shown when there are at least two. */
  outline?: readonly ConversationOutlineItem[];
  /** Composer or other fixed conversation control, aligned to the message column. */
  footer?: ReactNode;
}

/**
 * Scrolling live log for one conversation. Use for a thread whose newest message
 * arrives at the end; use ConversationEmpty before the first message exists.
 */
export function Conversation({
  children,
  "aria-label": labelOverride,
  isBusy = false,
  width = "readable",
  density = "default",
  stickToBottom = true,
  jumpToLatestLabel: jumpToLatestLabelOverride,
  scrollClassName,
  logRef: forwardedLogRef,
  onLogScroll,
  outline,
  footer,
  className,
  ref,
  ...props
}: ConversationProps) {
  const t = useKitMessages();
  const label = labelOverride ?? t("Conversation");
  const jumpToLatestLabel = jumpToLatestLabelOverride ?? t("Jump to latest");
  const logRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const [showJump, setShowJump] = useState(false);

  const setLogRef = (node: HTMLDivElement | null) => {
    logRef.current = node;
    if (typeof forwardedLogRef === "function") forwardedLogRef(node);
    else if (forwardedLogRef) forwardedLogRef.current = node;
  };

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const log = logRef.current;
    if (!log) return;
    const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight <= 48;
    pinned.current = atBottom;
    setShowJump(!atBottom);
    onLogScroll?.(event);
  };

  const pinToBottom = () => {
    const log = logRef.current;
    if (log && stickToBottom && pinned.current) log.scrollTop = log.scrollHeight;
  };

  // Start at the newest message, and again whenever following is switched back on.
  useLayoutEffect(pinToBottom, [stickToBottom]);

  // Growth is followed by the ResizeObserver below. Re-measuring after every render instead would
  // force a layout read per streamed token, so this fallback runs only where ResizeObserver is missing.
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") pinToBottom();
  });

  useEffect(() => {
    const content = contentRef.current;
    if (!content || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const log = logRef.current;
      if (log && stickToBottom && pinned.current) log.scrollTop = log.scrollHeight;
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [stickToBottom]);

  const jumpToLatest = () => {
    const log = logRef.current;
    if (!log) return;
    pinned.current = true;
    setShowJump(false);
    if (typeof log.scrollTo === "function") {
      const behavior = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      log.scrollTo({ top: log.scrollHeight, behavior });
    } else {
      log.scrollTop = log.scrollHeight;
    }
  };

  return (
    <div ref={ref} data-slot="conversation" data-width={width} data-density={density} className={cn("@container/conversation relative flex min-h-0 min-w-0 flex-1 flex-col", className)} {...props}>
      {outline && outline.length >= 2 ? <ConversationOutline items={outline} scrollContainer={logRef} className={
        // position-exception: outline, jump control and fade overlay the log
        "absolute end-3 top-3 z-raised hidden @[42rem]/conversation:flex"
      } /> : null}
      <div ref={setLogRef} data-slot="conversation-log" role="log" tabIndex={0} aria-label={label} aria-busy={isBusy} aria-live="polite" aria-relevant="additions" aria-atomic="false" onScroll={handleScroll} className={cn("grid min-h-0 flex-1 justify-items-center overflow-y-auto scrollbar-subtle pt-10 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", footer ? "pb-12" : "pb-6", width === "wide" ? threadColumn.gutter : "px-4 md:px-6", scrollClassName)}>
        <div ref={contentRef} data-slot="conversation-content" className={cn("flex w-full min-w-0 flex-col", width === "readable" && "max-w-(--conversation-width)", width === "wide" && threadColumn.text, density === "compact" ? "gap-9" : "gap-10")}>
          {children}
        </div>
      </div>
      {footer ? <div data-slot="conversation-footer" className="relative grid shrink-0 justify-items-center bg-background px-4 pb-4 md:px-6 md:pb-6">
        <div aria-hidden className={
          // position-exception: outline, jump control and fade overlay the log
          "pointer-events-none absolute inset-x-0 bottom-full h-(--size-step-12) bg-linear-to-t from-background from-75% to-transparent"
        } />
        {showJump ? <div className={
          // position-exception: outline, jump control and fade overlay the log
          "pointer-events-none absolute inset-x-0 bottom-full flex h-(--size-step-12) items-center justify-center"
        }><Button size="sm" variant="secondary" className="pointer-events-auto shadow-popover" onPress={jumpToLatest}><ArrowDown aria-hidden />{jumpToLatestLabel}</Button></div> : null}
        <div className={cn("relative w-full min-w-0", width === "readable" && "max-w-(--conversation-width)", width === "wide" && threadColumn.footer)}>{footer}</div>
      </div> : null}
      {showJump && !footer ? (
        <div className={
          // position-exception: outline, jump control and fade overlay the log
          "pointer-events-none absolute inset-x-0 bottom-3 flex justify-center"
        }>
          <Button size="sm" variant="secondary" className="pointer-events-auto shadow-popover" onPress={jumpToLatest}>
            <ArrowDown aria-hidden />{jumpToLatestLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
