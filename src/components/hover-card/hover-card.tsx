"use client";
import { cloneElement, useEffect, useId, useRef, useState, type FocusEvent, type PointerEvent, type ReactElement, type ReactNode } from "react";
import { Popover } from "../popover/popover";
import { useKitMessages } from "../../providers/kit-messages";
export interface HoverCardProps { trigger: ReactElement; children: ReactNode; /** Marks a mention whose loaded preview may describe its trigger. */ mention?: boolean; /** Whether activating a mention trigger opens a dialog. @default true */ triggerOpensDialog?: boolean; loaded?: boolean; /** Use 400 ms for record previews. */ delay?: number; className?: string }
/** Non-modal rich preview anchored beside a link or button; no controls belong in a record preview. */
export function HoverCard({ trigger, children, mention = false, triggerOpensDialog = true, loaded = true, delay = 400, className }: HoverCardProps) {
  const t = useKitMessages();
  const [open, setOpen] = useState(false);
  const id = useId();
  const triggerRef = useRef<HTMLElement>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchFocus = useRef(false);
  const clear = (timer: typeof openTimer) => { if (timer.current) clearTimeout(timer.current); timer.current = null; };
  useEffect(() => () => { clear(openTimer); clear(closeTimer); clear(touchTimer); }, []);
  const scheduleClose = () => { clear(openTimer); clear(closeTimer); closeTimer.current = setTimeout(() => setOpen(false), 300); };
  const openSoon = (wait: number) => { clear(closeTimer); clear(openTimer); openTimer.current = setTimeout(() => setOpen(true), wait); };
  const props = (trigger as ReactElement<Record<string, unknown>>).props;
  const child = cloneElement(trigger as ReactElement<Record<string, unknown>>, {
    ref: triggerRef,
    ...(mention && triggerOpensDialog ? { "aria-haspopup": "dialog" } : {}),
    ...(mention && loaded && open ? { "aria-describedby": [props["aria-describedby"], id].filter(Boolean).join(" ") } : {}),
    onPointerEnter: (event: PointerEvent<HTMLElement>) => { (props.onPointerEnter as ((event: PointerEvent<HTMLElement>) => void) | undefined)?.(event); if (event.pointerType !== "touch") openSoon(delay); },
    onPointerDown: (event: PointerEvent<HTMLElement>) => { (props.onPointerDown as ((event: PointerEvent<HTMLElement>) => void) | undefined)?.(event); if (event.pointerType === "touch") { touchFocus.current = true; clear(touchTimer); touchTimer.current = setTimeout(() => { touchFocus.current = false; }, 600); } },
    onPointerLeave: (event: PointerEvent<HTMLElement>) => { (props.onPointerLeave as ((event: PointerEvent<HTMLElement>) => void) | undefined)?.(event); scheduleClose(); },
    onFocus: (event: FocusEvent<HTMLElement>) => { (props.onFocus as ((event: FocusEvent<HTMLElement>) => void) | undefined)?.(event); if (!touchFocus.current) openSoon(0); touchFocus.current = false; },
    onBlur: (event: FocusEvent<HTMLElement>) => { (props.onBlur as ((event: FocusEvent<HTMLElement>) => void) | undefined)?.(event); clear(openTimer); if (!triggerRef.current?.matches(":hover")) scheduleClose(); },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => { (props.onKeyDown as ((event: React.KeyboardEvent<HTMLElement>) => void) | undefined)?.(event); if (event.key === "Escape") { clear(openTimer); clear(closeTimer); setOpen(false); event.stopPropagation(); } },
  });
  return <>{child}<Popover isOpen={open} onOpenChange={setOpen} triggerRef={triggerRef} preview placement="top" offset={8} aria-label={t("Preview")} size="md" className={className} isNonModal><div id={id} data-slot="hover-card" onPointerEnter={() => clear(closeTimer)} onPointerLeave={scheduleClose}>{children}</div></Popover></>;
}
