"use client";

import { MoreHorizontal, Reply, Smile } from "lucide-react";
import { useContext, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Tooltip } from "../tooltip/tooltip";
import { ChatBubbleContext } from "./chat-context";

/** Consumer-owned action copy and behavior; disabled actions retain their explanation. */
export interface ChatMessageAction {
  id: string;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  disabledReason?: string;
  tone?: "default" | "danger";
  shortcut?: string;
  leading?: ComponentProps<typeof MenuItem>["leading"];
}
export interface ChatMessageActionsProps extends Omit<ComponentProps<"div">, "children"> {
  /** Handle react from the chat message actions; provide it when the application needs to respond to that interaction. */
  onReact?: () => void;
  /** Handle reply from the chat message actions; provide it when the application needs to respond to that interaction. */
  onReply?: () => void;
  /** Disable the react action in the chat message actions; use when that action is unavailable. */
  reactDisabled?: boolean;
  /** Explanation of the react Disabled state; provide it when users need to know why the action is unavailable. */
  reactDisabledReason?: string;
  /** Disable the reply action in the chat message actions; use when that action is unavailable. */
  replyDisabled?: boolean;
  /** Explanation of the reply Disabled state; provide it when users need to know why the action is unavailable. */
  replyDisabledReason?: string;
  /** Consumer menu items: copy, edit, delete, forward, info, etc. */
  items?: readonly ChatMessageAction[];
  /** Opt in to R on the focused bubble. Never intercepts nested controls/editors. */
  replyShortcut?: boolean;
  /** Opt in to E on the focused bubble; connect to the same consumer edit action. */
  onEditShortcut?: () => void;
  /** Text for the react control in the chat message actions; customize it for the surrounding action. */
  reactLabel?: string;
  /** Text for the reply control in the chat message actions; customize it for the surrounding action. */
  replyLabel?: string;
  /** Text for the more control in the chat message actions; customize it for the surrounding action. */
  moreLabel?: string;
}

/** Bubble action toolbar. Put in ChatBubble.actions; touch long-press opens the same Kit menu. Not a persistence API. */
export function ChatMessageActions({ onReact, onReply, reactDisabled, reactDisabledReason, replyDisabled, replyDisabledReason, items = [], replyShortcut, onEditShortcut, reactLabel, replyLabel, moreLabel, className, ref, ...props }: ChatMessageActionsProps) {
  const t = useKitMessages();
  const bubble = useContext(ChatBubbleContext);
  const [touchOpen, setTouchOpen] = useState(false);
  const reactText = reactLabel ?? t("React");
  const replyText = replyLabel ?? t("Reply");
  const moreText = moreLabel ?? t("More message actions");
  const callbacks = useRef({ onReply, onEditShortcut, replyShortcut, replyDisabled });
  callbacks.current = { onReply, onEditShortcut, replyShortcut, replyDisabled };
  useEffect(() => {
    const node = bubble?.current;
    if (!node) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let start: { x: number; y: number } | undefined;
    let opened = false;
    const cancel = () => { clearTimeout(timer); start = undefined; };
    const down = (event: PointerEvent) => {
      cancel();
      opened = false;
      if (event.pointerType !== "touch" || !(event.target instanceof Element) || event.target.closest("button,a,input,textarea,select,[contenteditable],[role=button]")) return;
      start = { x: event.clientX, y: event.clientY };
      timer = setTimeout(() => { opened = true; node.focus({ preventScroll: true }); setTouchOpen(true); }, 500);
    };
    const move = (event: PointerEvent) => { if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) cancel(); };
    const context = (event: Event) => { if (opened) event.preventDefault(); };
    const click = (event: Event) => { if (opened) { event.preventDefault(); event.stopPropagation(); opened = false; } };
    const key = (event: KeyboardEvent) => {
      const current = callbacks.current;
      if (event.defaultPrevented || event.target !== node || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat || event.isComposing) return;
      const action = event.key.toLowerCase() === "r" && current.replyShortcut && !current.replyDisabled ? current.onReply : event.key.toLowerCase() === "e" ? current.onEditShortcut : undefined;
      if (action) { event.preventDefault(); action(); }
    };
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", cancel);
    node.addEventListener("pointercancel", cancel);
    node.addEventListener("contextmenu", context);
    node.addEventListener("click", click, true);
    node.addEventListener("keydown", key);
    return () => {
      cancel();
      node.removeEventListener("pointerdown", down); node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", cancel); node.removeEventListener("pointercancel", cancel);
      node.removeEventListener("contextmenu", context); node.removeEventListener("click", click, true); node.removeEventListener("keydown", key);
    };
  }, [bubble]);
  const quick = (label: string, icon: typeof Smile, action: (() => void) | undefined, disabled: boolean | undefined, reason: string | undefined): ReactNode => {
    if (!action) return null;
    const button = <Button variant="ghost" size="icon-sm" aria-label={label} disabled={disabled} disabledReason={reason} onPress={action}><Icon as={icon} size="sm" /></Button>;
    // Button already supplies the focusable disabled-reason tooltip.
    return disabled && reason ? button : <Tooltip content={label}>{button}</Tooltip>;
  };
  const renderItems = () => items.map((item) => <MenuItem key={item.id} id={item.id} onAction={item.onPress} isDisabled={item.disabled} disabledReason={item.disabledReason} tone={item.tone} shortcut={item.shortcut} leading={item.leading} textValue={item.label}>{item.disabled && item.disabledReason ? <Tooltip content={item.disabledReason}><span>{item.label}</span></Tooltip> : item.label}</MenuItem>);
  return <div {...props} ref={ref} data-slot="chat-message-actions" role="group" aria-label={props["aria-label"] ?? t("Message actions")} className={cn("flex items-center gap-0.5", className)}>
    {quick(reactText, Smile, onReact, reactDisabled, reactDisabledReason)}
    {quick(replyText, Reply, onReply, replyDisabled, replyDisabledReason)}
    {items.length ? <MenuTrigger><Button variant="ghost" size="icon-sm" aria-label={moreText}><Icon as={MoreHorizontal} size="sm" /></Button><Menu aria-label={moreText} placement="bottom end">{renderItems()}</Menu></MenuTrigger> : null}
    <Menu triggerRef={bubble ?? undefined} isOpen={touchOpen} onOpenChange={setTouchOpen} aria-label={t("Message actions")} placement="bottom end">
      {onReact ? <MenuItem id="chat-react" onAction={onReact} isDisabled={reactDisabled} disabledReason={reactDisabledReason}>{reactText}</MenuItem> : null}
      {onReply ? <MenuItem id="chat-reply" onAction={onReply} isDisabled={replyDisabled} disabledReason={replyDisabledReason}>{replyText}</MenuItem> : null}
      {renderItems()}
    </Menu>
  </div>;
}
