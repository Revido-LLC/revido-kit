"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type HTMLAttributes, type Ref, type RefObject } from "react";
import { useButton } from "react-aria";
import { cn } from "../../lib/cn";

function OutlineAction({ onPress, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { onPress: () => void }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { buttonProps } = useButton({ elementType: "button", type: "button", onPress }, buttonRef);
  return <button {...buttonProps} {...props} ref={buttonRef} />;
}

export interface ConversationOutlineItem {
  /** DOM id of the element to scroll to, for example the user's message article. */
  targetId: string;
  /** One-line message text. Long text is truncated with an ellipsis by CSS. */
  label: string;
}

export interface ConversationOutlineProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Ref to the navigation element. */
  ref?: Ref<HTMLElement>;
  /** User messages, oldest first. At least two are needed to show the outline. */
  items: readonly ConversationOutlineItem[];
  /** The scrolling element containing the targets. Conversation passes its log. */
  scrollContainer: RefObject<HTMLElement | null>;
  /** Accessible name. Pass a translation for non-English UIs. @default "Your messages" */
  "aria-label"?: string;
}

/**
 * Compact navigation for the user turns in a conversation. Use beside a long
 * scrolling log; omit it when there are fewer than two user messages.
 */
export function ConversationOutline({
  items,
  scrollContainer,
  "aria-label": ariaLabel = "Your messages",
  className,
  ref,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: ConversationOutlineProps) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const targetKey = JSON.stringify(items.map((item) => item.targetId));

  const cancelClose = () => {
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const show = () => { cancelClose(); setOpen(true); };
  const hideSoon = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => { setOpen(false); setHovered(null); closeTimer.current = null; }, 150);
  };

  useEffect(() => {
    const container = scrollContainer.current;
    if (!container || items.length < 2) return;
    // Recompute from the live DOM on every scroll and resize: messages render
    // and grow after mount, so a list taken once goes stale. The current item
    // is the last question whose top has passed the upper third of the view;
    // at the very bottom it is the last question still in view, so short
    // final exchanges below that line are not skipped.
    let frame = 0;
    const compute = () => {
      frame = 0;
      // Not laid out yet (hidden, or measuring): keep the first question.
      if (container.clientHeight === 0) { setCurrent(0); return; }
      const box = container.getBoundingClientRect();
      const upperThird = box.top + container.clientHeight / 3;
      const atBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 4;
      let next = 0;
      items.forEach((item, index) => {
        const target = document.getElementById(item.targetId);
        if (!target || !container.contains(target)) return;
        const top = target.getBoundingClientRect().top;
        if (top <= upperThird || (atBottom && top < box.bottom)) next = index;
      });
      setCurrent(next);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(compute); };
    compute();
    container.addEventListener("scroll", schedule, { passive: true });
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    resize?.observe(container);
    const content = container.firstElementChild;
    if (content) resize?.observe(content);
    return () => {
      container.removeEventListener("scroll", schedule);
      resize?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [scrollContainer, targetKey]);

  useEffect(() => () => cancelClose(), []);

  if (items.length < 2) return null;

  const navigate = (item: ConversationOutlineItem) => {
    const container = scrollContainer.current;
    const target = document.getElementById(item.targetId);
    if (!container || !target || !container.contains(target)) return;
    const behavior = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    container.scrollTo({ top: target.offsetTop - 12, behavior });
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    cancelClose();
    setOpen(false);
    setHovered(null);
  };

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      data-slot="conversation-outline"
      className={cn("relative flex", className)}
      onPointerEnter={(event) => { show(); onPointerEnter?.(event); }}
      onPointerLeave={(event) => { hideSoon(); onPointerLeave?.(event); }}
      onFocus={(event) => { show(); onFocus?.(event); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) hideSoon(); onBlur?.(event); }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          cancelClose();
          const line = event.currentTarget.querySelector<HTMLElement>('ol button[aria-current="location"]');
          if (event.target !== line && !event.currentTarget.querySelector("ol")?.contains(event.target as Node)) line?.focus();
          setOpen(false);
          setHovered(null);
        }
        onKeyDown?.(event);
      }}
      {...props}
    >
      <ol className="flex flex-col items-end gap-1">
        {items.map((item, index) => <li key={item.targetId}>
          <OutlineAction
            aria-label={item.label}
            aria-current={current === index ? "location" : undefined}
            className="flex h-2.5 w-6 items-center justify-end outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
            onPointerEnter={() => setHovered(index)}
            onPointerLeave={() => setHovered(null)}
            onPress={() => navigate(item)}
          >
            <span aria-hidden className={cn("h-0.5 rounded-pill transition-[width,background-color] duration-(--duration-fast) motion-reduce:transition-none", current === index ? "w-5 bg-primary" : "w-3 bg-border-strong")} />
          </OutlineAction>
        </li>)}
      </ol>
      {open ? <div aria-hidden="true" data-slot="conversation-outline-panel" className="absolute right-full top-0 mr-2 w-72 max-h-96 overflow-y-auto rounded-card border border-border bg-popover p-1 shadow-popover">
        {items.map((item, index) => <OutlineAction
          key={item.targetId}
          tabIndex={-1}
          className={cn("block w-full truncate rounded-control px-2 py-1.5 text-left text-body hover:bg-background-hover focus:bg-background-hover", current === index || hovered === index ? "bg-background-selected text-foreground" : "text-foreground-secondary")}
          onPointerEnter={() => setHovered(index)}
          onPointerLeave={() => setHovered(null)}
          onPress={() => navigate(item)}
        >{item.label}</OutlineAction>)}
      </div> : null}
    </nav>
  );
}
