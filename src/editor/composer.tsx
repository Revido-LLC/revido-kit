"use client";

import { useKitMessages } from "../providers/kit-messages";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ClipboardEvent, type DragEvent, type ReactNode, type Ref } from "react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { cn } from "../lib/cn";
import { composerStyle } from "../lib/thread-styles";
import { COMPOSER_MAX_HEIGHT, ComposerShell, composerTextHeight } from "../components/composer-surface/composer-surface";
import { ArrowUp, Plus, Square } from "lucide-react";
import { Button } from "../components/button/button";
import { Tooltip } from "../components/tooltip/tooltip";
import { AttachmentList } from "../components/attachment/attachment-list";
import type { AttachmentItem } from "../components/attachment/attachment-chip";
import { Editor } from "./editor";
import { uploadMediaFiles } from "./extensions/upload-image";
import { composerHeightStore } from "./composer-height";
import type { EditorProps } from "./types";
import type { RichNode } from "./codec/schema";

function hasContent(node: RichNode): boolean {
  if (node.type === "text") return Boolean(node.text?.trim());
  if (node.content?.length) return node.content.some(hasContent);
  return !["doc", "paragraph", "heading", "hardBreak"].includes(node.type);
}

/** Roomy conversation input with persisted resize, attachments and toolbar slots. Use for messages and comments; use Editor for document editing. */
export function EditorComposer({
  header,
  footer,
  sendAction,
  stopAction,
  attachments,
  onOpenAttachment,
  attachAction,
  size = "default",
  elevation = "flat",
  hasDraft = false,
  storageKey,
  minHeight = 64,
  maxHeight = COMPOSER_MAX_HEIGHT,
  sendLabel,
  dropLabel: dropLabelOverride,
  resizeLabel,
  containerRef,
  className,
  ...props
}: EditorProps & {
  /** Above the text: a status line, then up to three rows such as recipients. They wrap, and scroll when they grow too tall. */
  header?: ReactNode;
  /** Toolbar slots for model choice and context usage. */
  footer?: { left?: ReactNode; right?: ReactNode };
  /** Send action. The button also calls `onSubmit` when this is omitted. */
  sendAction?: { /** Called on press. */ onPress: () => void; /** Blocks sending. */ isDisabled?: boolean; /** Shows pending state. */ loading?: boolean; /** Accessible name. Pass a translation for non-English UIs. @default "Send comment" */ label?: string; /** Show `label` as text beside the icon. @default false */ showLabel?: boolean; /** ID of an inline notice that explains why Send is blocked. */ describedBy?: string };
  /**
   * Replaces the send button while a response can be stopped.
   * Takes precedence over `sendAction`. Remove it when there is nothing to stop.
   */
  stopAction?: { /** Called on press. */ onPress: () => void; /** Blocks stopping. */ isDisabled?: boolean; /** Accessible name. Pass a translation for non-English UIs. @default "Stop" */ label?: string };
  /** Files attached to the draft, shown above the editor. Removing one calls `onRemove`. */
  attachments?: {
    /** Files in display order. */
    items: readonly AttachmentItem[];
    /** Remove one file by ID. */
    onRemove?: (id: string) => void;
    /** Retry a failed file by ID. */
    onRetry?: (id: string) => void;
  };
  /** Open a draft file in an application-owned preview. */
  onOpenAttachment?: (item: AttachmentItem) => void;
  /** Shows a Plus button in the footer that opens a file picker; `accept` is passed to the input. */
  attachAction?: {
    /** Receives files selected, pasted or dropped onto the composer. */
    onFiles: (files: File[]) => void;
    /** Native file picker filter. */
    accept?: string;
    /** Allow several picker files. @default false */
    multiple?: boolean;
    /** Accessible name. Pass a translation for non-English UIs. @default "Attach file" */
    label?: string;
    /** Disable file selection, paste and drop handling. @default false */
    isDisabled?: boolean;
  };
  /** Compact uses smaller padding and a 28px send button. */
  size?: "default" | "compact";
  /** `raised` floats below a thread or on a page: soft ring, wide shadow, rounder corners and reading-size text. @default "flat" */
  elevation?: "flat" | "raised";
  /** Keep the compact editor expanded for a draft outside the document. */
  hasDraft?: boolean;
  /** Persists a resized editor height under this key. */
  storageKey?: string;
  /** Minimum expanded editor height in CSS pixels. @default 64 */
  minHeight?: number;
  /**
   * Maximum expanded editor height; longer text scrolls. CSS pixels, or a CSS length such as `"36dvh"`.
   * @default 480 pixels, and at most 40% of the window's height
   */
  maxHeight?: number | string;
  /** Accessible send name. Pass a translation for non-English UIs. @default "Send comment" */
  sendLabel?: string;
  /** Polite drag overlay. Pass a translation for non-English UIs. @default "Drop files to attach" */
  dropLabel?: string;
  /** Resize handle name. Pass a translation for non-English UIs. @default "Resize composer" */
  resizeLabel?: string;
  /** Ref to the composer shell element. `ref` itself reaches the editor handle. */
  containerRef?: Ref<HTMLDivElement>;
}) {
  const t = useKitMessages();
  const dropLabel = dropLabelOverride ?? t("Drop files to attach");
  const [focused, setFocused] = useState(false);
  const [draggingFiles, setDraggingFiles] = useState(false);
  const [draftHasContent, setDraftHasContent] = useState(Boolean(props.defaultMarkdown?.trim()));
  const fileInput = useRef<HTMLInputElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const compact = size === "compact";
  const raised = elevation === "raised";
  const showSendLabel = Boolean(sendAction?.showLabel);
  const sendText = sendAction?.label ?? sendLabel ?? t("Send comment");
  const hasDocument = props.value ? hasContent(props.value) : draftHasContent;
  const hasAttachments = Boolean(attachments?.items.length);
  const hasReadyAttachment = attachments?.items.some((item) => !item.status || item.status === "ready") ?? false;
  const canSend = (hasDocument || hasReadyAttachment) && !sendAction?.isDisabled && !props.readOnly && !props.isDisabled;
  const expanded = !compact || focused || hasDraft || hasDocument || hasAttachments;
  const routeFiles = (files: FileList | File[] | null | undefined, root: HTMLDivElement, point?: { left: number; top: number }) => {
    if (!attachAction || attachAction.isDisabled || props.readOnly || props.isDisabled || !files?.length) return false;
    const all = Array.from(files);
    const images = props.onUploadImage ? all.filter((file) => file.type.startsWith("image/")) : [];
    const videos = props.onUploadVideo ? all.filter((file) => file.type.startsWith("video/")) : [];
    const picked = all.filter((file) => !images.includes(file) && !videos.includes(file));
    if (picked.length) attachAction.onFiles(picked);
    const editor = (root.querySelector('[role="textbox"]') as (HTMLElement & { editor?: TiptapEditor }) | null)?.editor;
    if (editor) {
      let position: number | undefined;
      if (point) {
        try { position = editor.view.posAtCoords(point)?.pos; } catch { /* Use the current selection. */ }
      }
      if (images.length) void uploadMediaFiles(editor, images, props.onUploadImage, "image", position);
      if (videos.length) void uploadMediaFiles(editor, videos, props.onUploadVideo, "video", position);
    }
    return picked.length > 0 || Boolean(editor);
  };
  const onPasteCapture = (event: ClipboardEvent<HTMLDivElement>) => {
    if (routeFiles(event.clipboardData?.files, event.currentTarget)) { event.preventDefault(); event.stopPropagation(); }
  };
  const onDropCapture = (event: DragEvent<HTMLDivElement>) => {
    setDraggingFiles(false);
    if (routeFiles(event.dataTransfer?.files, event.currentTarget, { left: event.clientX, top: event.clientY })) { event.preventDefault(); event.stopPropagation(); }
  };
  // A built-in send exists only when the app passes `sendAction` (as before the
  // redesign), so composers with their own send button never show two.
  const send = stopAction ? <Button variant="primary" size={compact ? "icon-sm" : "icon"} aria-label={stopAction.label ?? t("Stop")} disabled={stopAction.isDisabled} onPress={stopAction.onPress}><Square aria-hidden className="size-(--size-step-3-5) fill-current" /></Button> : sendAction ? <Button
    // Empty or busy: still focusable and announced (aria-disabled, as before the
    // redesign), muted rather than primary, and presses are ignored.
    variant={canSend && !sendAction.loading ? "primary" : "ghost"}
    size={showSendLabel ? (compact ? "sm" : "md") : compact ? "icon-sm" : "icon"}
    aria-label={showSendLabel ? undefined : sendText}
    aria-describedby={sendAction.describedBy}
    disabled={props.isDisabled}
    aria-disabled={!canSend || sendAction.loading || undefined}
    loading={sendAction.loading}
    onPress={() => { if (canSend && !sendAction.isDisabled && !sendAction.loading) sendAction.onPress(); }}
    className={cn((!canSend || sendAction.loading) && "bg-muted text-foreground-tertiary")}
  >{showSendLabel ? sendText : null}<ArrowUp aria-hidden className="size-(--size-step-4)" /></Button> : null;
  const min = Number.isFinite(minHeight) ? Math.max(16, minHeight) : 64;
  // A CSS length has its pixels only in the page, and they change with the window.
  const textRef = useRef<HTMLDivElement>(null);
  const [measuredMax, setMeasuredMax] = useState(480);
  const isLength = typeof maxHeight === "string";
  const max = Math.max(min, isLength || !Number.isFinite(maxHeight) ? measuredMax : maxHeight);
  useEffect(() => {
    if (!isLength || !expanded) return;
    const measure = () => {
      const pixels = /^([\d.]+)px$/.exec(textRef.current ? getComputedStyle(textRef.current).maxHeight : "")?.[1];
      if (pixels) setMeasuredMax(Number(pixels));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [isLength, maxHeight, expanded]);
  const clamp = (value: number) => Math.min(max, Math.max(min, value));
  // Turning a phone keeps the chosen height: only what is shown follows the window.
  const storeMax = isLength ? Infinity : max;
  const store = useMemo(
    () => composerHeightStore(storageKey, min, storeMax),
    [storageKey, min, storeMax]
  );
  const height = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
  const drag = useRef<{ y: number; height: number } | null>(null);
  const resize = (value: number) => store.resize(clamp(value));
  const footerLeft = <>{attachAction ? <><input ref={fileInput} type="file" className="hidden" tabIndex={-1} accept={attachAction.accept} multiple={attachAction.multiple} aria-label={attachAction.label ?? t("Attach file")} disabled={attachAction.isDisabled} onChange={(event) => { const files = Array.from(event.currentTarget.files ?? []); if (files.length && !attachAction.isDisabled) attachAction.onFiles(files); event.currentTarget.value = ""; }} /><Tooltip content={attachAction.label ?? t("Attach file")}><Button variant="ghost" size="icon-sm" aria-label={attachAction.label ?? t("Attach file")} disabled={attachAction.isDisabled} onPress={() => fileInput.current?.click()}><Plus aria-hidden /></Button></Tooltip></> : null}{footer?.left}</>;
  const footerRight = <>{footer?.right}{!compact && send ? <span data-slot="editor-composer-send">{send}</span> : null}</>;
  return (
    <ComposerShell
      ref={(node) => {
        shellRef.current = node;
        if (typeof containerRef === "function") containerRef(node);
        else if (containerRef) containerRef.current = node;
      }}
      data-slot="editor-composer"
      data-size={size}
      data-expanded={expanded}
      onPasteCapture={onPasteCapture}
      onDropCapture={onDropCapture}
      onDragEnterCapture={(event) => { if (attachAction && !attachAction.isDisabled && !props.readOnly && Array.from(event.dataTransfer?.types ?? []).includes("Files")) setDraggingFiles(true); }}
      onDragOverCapture={(event) => { if (draggingFiles) event.preventDefault(); }}
      onDragLeaveCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDraggingFiles(false); }}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      elevation={elevation}
      isCompact={compact}
      header={header}
      isHeaderHidden={!expanded}
      footer={!compact || expanded ? { left: footerLeft, right: footerRight } : undefined}
      className={className}
      overlays={<>
      {expanded ? <div
        role="separator"
        aria-label={resizeLabel ?? t("Resize composer")}
        aria-orientation="horizontal"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamp(height)}
        tabIndex={0}
        data-slot="editor-composer-resize"
        // The composer sits at the bottom and grows upward, so the grip is on its top edge.
        className="absolute top-0 left-1/2 z-raised flex h-(--size-step-3) w-(--size-step-16) -translate-x-1/2 -translate-y-1/2 touch-none cursor-row-resize items-center justify-center rounded-pill opacity-0 transition-opacity duration-(--duration-fast) hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:opacity-100 motion-reduce:transition-none"
        onKeyDown={(event) => {
          const next =
            event.key === "ArrowUp"
              ? height + 16
              : event.key === "ArrowDown"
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
            resize(drag.current.height + drag.current.y - event.clientY);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <span aria-hidden className="h-(--size-step-1) w-(--size-step-8) rounded-pill bg-border-strong forced-mark" />
      </div> : null}
      {draggingFiles ? <div role="status" aria-live="polite" className="pointer-events-none absolute inset-1 z-raised flex items-center justify-center rounded-[inherit] border-2 border-dashed border-border-strong bg-background-raised/90 text-body text-foreground-secondary">{dropLabel}</div> : null}
      </>}
    >
      {hasAttachments ? <AttachmentList items={attachments!.items} onOpen={onOpenAttachment} onRemove={attachments?.onRemove} onRetry={attachments?.onRetry} className={cn("pb-2", raised && composerStyle.inset)} /> : null}
      {/* Compact composer (as before the redesign): the send stays beside the
          text; the footer and its tools appear on focus or content. */}
      <div className={compact ? cn("flex min-w-0 gap-2", expanded ? "items-start" : "items-center") : "min-w-0"}>
        <div
          ref={textRef}
          className={cn("min-w-0 flex-1 overflow-y-auto scrollbar-subtle", compact && !expanded && "overflow-hidden", raised && composerStyle.inset)}
          // Raised grows with its text, so it takes over from a ComposerSurface at the same height; resizing sets the least.
          style={!expanded ? undefined : raised && !compact ? composerTextHeight(clamp(height), isLength ? maxHeight : max) : { height: clamp(height), maxHeight: isLength ? maxHeight : undefined }}
        >
          <Editor
            {...props}
            menuAnchorRef={props.menuAnchorRef ?? shellRef}
            onChange={(value) => {
              setDraftHasContent(hasContent(value.json));
              props.onChange?.(value);
            }}
            variant="composer"
            submitOnModEnter={compact || props.submitOnModEnter}
            // Explicit overrides also beat consumers' unlayered legacy ProseMirror rules.
            className={cn("rounded-none border-0 bg-transparent p-0", compact && "[&_.tiptap]:gap-0 [&_.tiptap]:leading-5 [&_.tiptap_p]:leading-5!", compact && !expanded ? "[&_.tiptap]:min-h-(--size-step-5)" : "[&_.tiptap]:min-h-(--size-step-8)", raised && !compact && composerStyle.editorReadingText)}
          />
        </div>
        {compact && send ? <span data-slot="editor-composer-send" className="shrink-0">{send}</span> : null}
      </div>
    </ComposerShell>
  );
}
