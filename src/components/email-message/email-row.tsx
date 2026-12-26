"use client";

import { createContext, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import { Button as AriaButton } from "react-aria-components";
import { cn } from "../../lib/cn";
import { focusRing } from "../../lib/surface-styles";
import { Avatar, type AvatarShape } from "../avatar/avatar";

/** Subject heading: 22px on a 28px line, a little heavier than the names under it. */
export const EMAIL_SUBJECT = "text-[1.375rem] leading-7 font-[650] tracking-tight text-foreground";

/** What an EmailMessage needs to know from its EmailThread; `null` outside one. */
export const EmailThreadContext = createContext<{ isNewest: boolean; subject?: string } | null>(null);

/** Open and closed state shared by a message and a thread. `openWhen` turning true opens it, for example a jump from search. */
export function useExpansion({ isExpanded, initial, openWhen = false, onExpandedChange }: { isExpanded?: boolean; initial: boolean; openWhen?: boolean; onExpandedChange?: (expanded: boolean) => void }) {
  const [own, setOwn] = useState(initial);
  const [seen, setSeen] = useState(openWhen);
  if (seen !== openWhen) {
    setSeen(openWhen);
    if (openWhen) setOwn(true);
  }
  const expanded = isExpanded ?? own;
  // Content mounts on first opening and then stays, so a loaded body keeps its state while closed.
  const [mounted, setMounted] = useState(expanded);
  if (expanded && !mounted) setMounted(true);
  const toggle = () => {
    setOwn(!expanded);
    onExpandedChange?.(!expanded);
  };
  return { expanded, mounted: mounted || expanded, toggle };
}

const INTERACTIVE = 'a,button,input,select,textarea,label,summary,[role="button"],[role="link"],[role="menuitem"],[contenteditable="true"]';

/** A pointer click on the surface itself: not on a control in it, not in a menu opened from it, and not the end of a text selection. */
export function isSurfaceClick(event: MouseEvent<HTMLElement>): boolean {
  const surface = event.currentTarget;
  const target = event.target as Element;
  if (event.defaultPrevented || !surface.contains(target)) return false;
  const control = target.closest(INTERACTIVE);
  if (control && surface.contains(control)) return false;
  const selection = window.getSelection();
  return !selection || selection.isCollapsed || !surface.contains(selection.anchorNode);
}

export interface EmailRowProps {
  ref?: RefObject<HTMLDivElement | null>;
  avatar?: { name: string; src?: string; shape?: AvatarShape };
  /** The sender, or the subject of a thread. */
  title: string;
  heading?: boolean;
  size?: "sm" | "lg";
  strong?: boolean;
  /** Makes the title the button that opens and closes the content. */
  toggle?: { expanded: boolean; onPress: () => void; controls?: string; describedBy?: string };
  before?: ReactNode;
  /** After the title on the first line. */
  after?: ReactNode;
  /** Status text or controls: beside the date, on a narrow column under it; beside a large title. */
  status?: ReactNode;
  time?: ReactNode;
  actions?: ReactNode;
  /** The second line. */
  second?: ReactNode;
  className?: string;
}

/**
 * The header shared by a message and a thread, open or closed: avatar, title, date and a second line.
 * Each line is one text line high, so opening a row never moves the name or the date.
 */
export function EmailRow({ ref, avatar, title, heading, size = "sm", strong, toggle, before, after, status, time, actions, second, className }: EmailRowProps) {
  const large = size === "lg";
  const titleClass = cn("min-w-0 text-foreground", large ? [EMAIL_SUBJECT, "text-start wrap-anywhere"] : cn("truncate text-sm leading-5", strong ? "font-bold" : "font-semibold"));
  const label = toggle ? <AriaButton dir="auto" aria-expanded={toggle.expanded} aria-controls={toggle.controls} aria-describedby={toggle.describedBy} data-slot="email-toggle" onPress={toggle.onPress} className={cn(titleClass, "block max-w-full cursor-pointer rounded-sm", focusRing)}>{title}</AriaButton>
    : <span dir="auto" className={cn(titleClass, "block")}>{title}</span>;
  return <div ref={ref} data-slot="email-header" className={cn("flex min-w-0 gap-3 @md/email:gap-3.5", className)}>
    {avatar ? <Avatar name={avatar.name} src={avatar.src} shape={avatar.shape} size="xl" aria-hidden /> : null}
    <div className="flex min-w-0 flex-1 flex-wrap content-start items-center gap-x-3">
      {/* The name keeps 80px, and the line under it 96px: a longer date or status goes to a line of its own. */}
      <div className="order-1 flex min-w-0 flex-1 basis-(--size-step-20) items-center gap-x-2">
        {before}
        {heading ? <h2 className="m-0 flex min-w-0">{label}</h2> : <span data-slot="email-sender" className="flex min-w-0 shrink">{label}</span>}
        {after}
        {large && status ? <div data-slot="email-status" aria-live="polite" className="flex h-(--size-step-7) max-w-2/5 shrink-0 items-center gap-1.5 self-start text-xs text-foreground-tertiary *:min-w-0">{status}</div> : null}
      </div>
      {time ? <div className="order-2 flex max-w-full shrink-0 items-center gap-1.5 text-xs leading-5 text-foreground-tertiary @md/email:order-3 @md/email:whitespace-nowrap">{time}</div> : null}
      {actions ? <div data-slot="email-actions" className="order-6 flex h-(--size-step-5) shrink-0 items-center gap-0.5 @md/email:order-4">{actions}</div> : null}
      <span aria-hidden className="order-3 basis-full @md/email:order-5" />
      <div className="order-4 flex min-w-0 flex-1 basis-(--size-step-24) @md/email:order-6">{second}</div>
      {/* Always present, also when empty, so a status that arrives later is announced. */}
      <div data-slot="email-status" aria-live="polite" className="order-5 flex max-w-full shrink-0 items-center gap-1.5 *:min-w-0 text-xs leading-5 text-foreground-tertiary empty:sr-only @md/email:order-2">{large ? null : status}</div>
    </div>
  </div>;
}
