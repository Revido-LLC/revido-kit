"use client";

import { useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Send, Square } from "lucide-react";
import { Button } from "../components/button/button";
import { Editor } from "./editor";
import { composerHeightStore } from "./composer-height";
import type { EditorProps } from "./types";
import type { RichNode } from "./codec/schema";

function hasContent(node: RichNode): boolean {
  if (node.type === "text") return Boolean(node.text?.trim());
  if (node.content?.length) return node.content.some(hasContent);
  return !["doc", "paragraph", "heading", "hardBreak"].includes(node.type);
}

/** Comment editor with persisted resize. Compact comments expand for focus or a draft; documents use the default size. */
export function EditorComposer({
  footer,
  sendAction,
  stopAction,
  size = "default",
  elevation = "flat",
  hasDraft = false,
  storageKey,
  minHeight = 64,
  maxHeight = 480,
  className,
  ...props
}: EditorProps & {
  footer?: { left?: ReactNode; right?: ReactNode };
  /** Kit-owned send affordance: quiet and focusable while empty, primary once a draft can be sent. */
  sendAction?: { onPress: () => void; isDisabled?: boolean; loading?: boolean; label?: string };
  /**
   * Replaces the send button while a response can be stopped: a quiet square button.
   * Takes precedence over `sendAction` and `footer.right`. Remove it when there is nothing to stop.
   */
  stopAction?: { onPress: () => void; isDisabled?: boolean; /** Accessible name. Pass a translation for non-English UIs. @default "Stop response" */ label?: string };
  /** Compact rests on one line with its send action inline; tools and resize appear while editing. */
  size?: "default" | "compact";
  /** `raised` adds the Kit card shadow for a full-page chat composer floating over the conversation. @default "flat" */
  elevation?: "flat" | "raised";
  /** Keep tools visible for a draft outside the document, such as queued attachments. */
  hasDraft?: boolean;
  storageKey?: string;
  minHeight?: number;
  maxHeight?: number;
}) {
  const [focused, setFocused] = useState(false);
  const [draftHasContent, setDraftHasContent] = useState(Boolean(props.defaultMarkdown?.trim()));
  const compact = size === "compact";
  const hasDocument = props.value ? hasContent(props.value) : draftHasContent;
  const canSend = (hasDraft || hasDocument) && !sendAction?.isDisabled;
  const expanded = !compact || focused || hasDraft || hasDocument;
  const send = stopAction ? <Button
    variant="secondary"
    size={compact ? "icon-sm" : "sm"}
    aria-label={stopAction.label ?? "Stop response"}
    disabled={stopAction.isDisabled}
    onPress={stopAction.onPress}
  >
    <Square aria-hidden className="fill-current" />{!compact ? (stopAction.label ?? "Stop response") : null}
  </Button> : sendAction ? <Button
    variant={compact && !canSend ? "ghost" : "primary"}
    size={compact ? "icon-sm" : "sm"}
    aria-label={sendAction.label ?? "Send comment"}
    aria-disabled={!canSend || sendAction.isDisabled || sendAction.loading || undefined}
    loading={sendAction.loading}
    className={compact && !canSend ? "bg-transparent text-foreground-tertiary aria-disabled:opacity-100" : undefined}
    onPress={() => { if (canSend && !sendAction.isDisabled && !sendAction.loading) sendAction.onPress(); }}
  ><Send aria-hidden />{!compact ? "Send" : null}</Button> : footer?.right;
  const min = Number.isFinite(minHeight) ? Math.max(16, minHeight) : 64;
  const max = Number.isFinite(maxHeight)
    ? Math.max(min, maxHeight)
    : Math.max(min, 480);
  const clamp = (value: number) => Math.min(max, Math.max(min, value));
  const store = useMemo(
    () => composerHeightStore(storageKey, min, max),
    [storageKey, min, max]
  );
  const height = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
  const drag = useRef<{ y: number; height: number } | null>(null);
  const resize = store.resize;
  return (
    <div
      data-slot="editor-composer"
      data-size={size}
      data-expanded={expanded}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className={cn(
        "overflow-hidden border",
        compact ? cn("rounded-control border-border-subtle hover:border-border transition-colors duration-(--duration-fast) motion-reduce:transition-none", expanded ? "bg-background-raised" : "bg-background-input-subtle", "focus-within:bg-background-raised focus-within:border-ring hover:focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/35") : "rounded-card border-border bg-background-raised",
        elevation === "raised" && "shadow-card",
        className
      )}
    >
      <div className={compact ? "flex min-w-0 items-start" : undefined}>
        <div
          className={cn("min-w-0 flex-1", compact ? cn("px-3 py-2.25", !expanded ? "overflow-hidden" : "overflow-y-auto scrollbar-subtle") : "overflow-y-auto p-3 scrollbar-subtle")}
          style={expanded ? { height: clamp(height) } : undefined}
        >
          <Editor
            {...props}
            onChange={(value) => {
              setDraftHasContent(hasContent(value.json));
              props.onChange?.(value);
            }}
            variant="composer"
            submitOnModEnter={compact || props.submitOnModEnter}
            // Explicit overrides also beat consumers' unlayered legacy ProseMirror rules.
            className={cn("rounded-none border-0 bg-transparent p-0", compact && "[&_.tiptap]:leading-5 [&_.tiptap_p]:leading-5! [&_.tiptap>p:first-child]:mt-0! [&_.tiptap>p:last-child]:mb-0!", compact && !expanded ? "[&_.tiptap]:min-h-5 [&_.tiptap_p]:m-0!" : "[&_.tiptap]:min-h-8")}
          />
        </div>
        {compact && send ? <div data-slot="editor-composer-send" className="mr-1 flex h-9.5 shrink-0 items-center gap-1">{send}</div> : null}
      </div>
      {(footer || send) && expanded ? (
        <div
          data-slot="editor-composer-footer"
          className="flex flex-wrap items-center justify-between gap-3 px-3 pb-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 duration-(--duration-fast) motion-reduce:animate-none"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2">{footer?.left}</div>
          {!compact ? <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
            {send}
          </div> : null}
        </div>
      ) : null}
      {expanded ? <div
        role="separator"
        aria-label="Resize composer"
        aria-orientation="horizontal"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamp(height)}
        tabIndex={0}
        className="flex h-3 touch-none cursor-row-resize items-center justify-center outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
        onKeyDown={(event) => {
          const next =
            event.key === "ArrowDown"
              ? height + 16
              : event.key === "ArrowUp"
              ? height - 16
              : event.key === "Home"
              ? min
              : event.key === "End"
              ? max
              : null;
          if (next !== null) {
            event.preventDefault();
            resize(next);
          }
        }}
        onPointerDown={(event) => {
          drag.current = { y: event.clientY, height };
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (drag.current)
            resize(drag.current.height + event.clientY - drag.current.y);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <span aria-hidden className="h-0.5 w-6 rounded-pill bg-border" />
      </div> : null}
    </div>
  );
}
