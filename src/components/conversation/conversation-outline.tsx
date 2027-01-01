"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type HTMLAttributes, type Ref, type RefObject } from "react";
import { useButton } from "react-aria";
import { ListOrdered } from "lucide-react";
import { cn } from "../../lib/cn";
import { observeResize } from "../../lib/use-resize-observer";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { Menu, MenuItem, SubmenuTrigger } from "../menu/menu";
import { Popover, PopoverTrigger } from "../popover/popover";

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

export interface ConversationOutlineControlProps {
  /** The same questions passed to Conversation's outline. */
  items: readonly ConversationOutlineItem[];
  /** Scrolling log containing the question targets. */
  scrollContainer: RefObject<HTMLElement | null>;
  /** Accessible control name. @default "Your questions" */
  label?: string;
}

export function jumpToQuestion(item: ConversationOutlineItem, scrollContainer: RefObject<HTMLElement | null>) {
  const container = scrollContainer.current;
  const target = document.getElementById(item.targetId);
  if (!container || !target || !container.contains(target)) return;
  const behavior = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  if (typeof container.scrollTo === "function") container.scrollTo({ top: target.offsetTop - 12, behavior });
  else container.scrollTop = target.offsetTop - 12;
  if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

/** Direct React Aria collection nodes for use inside a Kit Menu. */
export function renderConversationOutlineMenu({ items, scrollContainer, label }: ConversationOutlineControlProps & { label: string }) {
  if (items.length < 2) return null;
  return <SubmenuTrigger><MenuItem>{label}</MenuItem><Menu aria-label={label}>{items.map((item) => <MenuItem key={item.targetId} onAction={() => jumpToQuestion(item, scrollContainer)}>{item.label}</MenuItem>)}</Menu></SubmenuTrigger>;
}

/**
 * Your questions as a submenu inside the page's single overflow Menu. Use it
 * through PageHeader's `overflowMenuLeading` even when the gutter lines show;
 * omit it when the transcript has fewer than two user questions.
 */
export function ConversationOutlineMenu(props: ConversationOutlineControlProps) {
  const t = useKitMessages();
  return renderConversationOutlineMenu({ ...props, label: props.label ?? t("Your questions") });
}

/**
 * Header control for a floating or docked panel with no outline gutter. Use it
 * before the panel's other actions; use the page overflow submenu on a page.
 */
export function ConversationOutlineButton({ items, scrollContainer, label }: ConversationOutlineControlProps) {
  const t = useKitMessages();
  const name = label ?? t("Your questions");
  if (items.length < 2) return null;
  return <PopoverTrigger><Button size="icon-sm" variant="ghost" aria-label={name}><ListOrdered aria-hidden /></Button><Popover aria-label={name} size="sm" className="p-1">{({ close }) => <div className="flex max-h-(--size-step-96) flex-col overflow-y-auto">{items.map((item) => <Button key={item.targetId} variant="ghost" size="sm" className="justify-start truncate text-foreground-secondary" onPress={() => { close(); requestAnimationFrame(() => jumpToQuestion(item, scrollContainer)); }}>{item.label}</Button>)}</div>}</Popover></PopoverTrigger>;
}

/**
 * Compact navigation for the user turns in a conversation. Use beside a long
 * scrolling log; omit it when there are fewer than two user messages.
 */
export function ConversationOutline({
  items,
  scrollContainer,
  "aria-label": ariaLabelOverride,
  className,
  ref,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: ConversationOutlineProps) {
  const t = useKitMessages();
  const ariaLabel = ariaLabelOverride ?? t("Your messages");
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
    const stopObserving = observeResize([container, container.firstElementChild], schedule);
    return () => {
      container.removeEventListener("scroll", schedule);
      stopObserving();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [scrollContainer, targetKey]);

  useEffect(() => () => cancelClose(), []);

  if (items.length < 2) return null;

  const navigate = (item: ConversationOutlineItem) => {
    jumpToQuestion(item, scrollContainer);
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
      <ol className="m-0 flex min-h-0 flex-col items-end">
        {items.map((item, index) => <li key={item.targetId} className="flex h-(--size-step-6) min-h-(--size-step-3-5)">
          <OutlineAction
            aria-label={item.label}
            aria-current={current === index ? "location" : undefined}
            className="flex h-full w-(--size-step-6) items-center justify-end outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onPointerEnter={() => setHovered(index)}
            onPointerLeave={() => setHovered(null)}
            onPress={() => navigate(item)}
          >
            <span aria-hidden className={cn("h-(--size-step-0-5) rounded-pill transition-[width,background-color] duration-(--duration-fast) motion-reduce:transition-none", current === index ? "w-(--size-step-5) bg-primary forced-on" : "w-(--size-step-3) bg-border-graphic forced-mark")} />
          </OutlineAction>
        </li>)}
      </ol>
      {open ? <div aria-hidden="true" data-slot="conversation-outline-panel" className={
        // position-exception: outline preview floats beside its trigger
        "absolute end-[calc(100%+0.5rem)] top-0 w-(--size-step-72) max-h-(--size-step-96) overflow-y-auto rounded-card border border-border bg-popover p-1 shadow-popover"
      }>
        {items.map((item, index) => <OutlineAction
          key={item.targetId}
          tabIndex={-1}
          className={cn("block w-full truncate rounded-control px-2 py-1.5 text-start text-body hover:bg-background-hover focus:bg-background-hover", current === index || hovered === index ? "bg-background-selected text-foreground" : "text-foreground-secondary")}
          onPointerEnter={() => setHovered(index)}
          onPointerLeave={() => setHovered(null)}
          onPress={() => navigate(item)}
        >{item.label}</OutlineAction>)}
      </div> : null}
    </nav>
  );
}
