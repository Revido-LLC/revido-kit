"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useRef, useState } from "react";
import Image from "@tiptap/extension-image";
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import { Button } from "../../components/button/button";
import { TextField } from "../../components/input/text-field";
import { Popover } from "../../components/popover/popover";
import { cn } from "../../lib/cn";
import { isSafeMediaUrl } from "../media-url";
import { MediaPlaceholder, useMediaSrc } from "../media-session";

function InlineImageView({
  node,
  selected,
  editor,
  getPos,
  updateAttributes,
}: NodeViewProps) {
  const t = useKitMessages();
  const [open, setOpen] = useState(false);
  const media = useMediaSrc(String(node.attrs.src), "image");
  const [alt, setAlt] = useState(String(node.attrs.alt ?? ""));
  const [caption, setCaption] = useState(String(node.attrs.caption ?? ""));
  const trigger = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; width: number } | null>(null);
  const width = Number(node.attrs.width) || 320;
  const resize = (next: number) => {
    updateAttributes({ width: Math.round(Math.max(64, Math.min(4096, next))) });
    const pos = getPos();
    if (typeof pos === "number") editor.commands.setNodeSelection(pos);
  };
  return (
    <NodeViewWrapper
      as="span"
      contentEditable={false}
      data-slot="editor-image"
      className={cn(
        "relative inline-flex max-w-full flex-col gap-1 rounded-card align-middle",
        selected && "ring-3 ring-ring/35"
      )}
      style={node.attrs.width ? { width: Number(node.attrs.width) } : undefined}
    >
      {media.src ? <img
        src={media.src}
        onError={media.onError}
        alt={String(node.attrs.alt ?? "")}
        width={node.attrs.width ?? undefined}
        height={node.attrs.height ?? undefined}
        className="h-auto max-w-full rounded-card"
        onClick={() => {
          const pos = getPos();
          if (typeof pos === "number")
            editor.chain().focus().setNodeSelection(pos).run();
        }}
      /> : <MediaPlaceholder kind="image" loading={media.loading} />}
      {node.attrs.caption ? (
        <span className="text-xs text-foreground-tertiary">
          {String(node.attrs.caption)}
        </span>
      ) : null}
      <span className="flex items-center justify-end gap-1">
        <Button
          ref={trigger}
          variant="ghost"
          size="xs"
          aria-label={t("Edit image")}
          onPress={() => {
            setAlt(String(node.attrs.alt ?? ""));
            setCaption(String(node.attrs.caption ?? ""));
            setOpen(true);
          }}
        >
          {t("Edit image")}
        </Button>
        <span
          role="slider"
          aria-label={t("Image width")}
          aria-valuemin={64}
          aria-valuemax={4096}
          aria-valuenow={width}
          aria-valuetext={t("{width} pixels", { width })}
          tabIndex={0}
          className="flex size-(--size-step-6) touch-none cursor-col-resize items-center justify-center rounded-control border border-border bg-background-raised text-xs text-foreground-tertiary outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
          onKeyDown={(event) => {
            const next =
              event.key === "ArrowRight"
                ? width + 16
                : event.key === "ArrowLeft"
                ? width - 16
                : event.key === "Home"
                ? 64
                : event.key === "End"
                ? 4096
                : null;
            if (next !== null) {
              event.preventDefault();
              event.stopPropagation();
              resize(next);
            }
          }}
          onPointerDown={(event) => {
            drag.current = { x: event.clientX, width };
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (drag.current)
              resize(drag.current.width + event.clientX - drag.current.x);
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          ↔
        </span>
      </span>
      <Popover
        isOpen={open}
        onOpenChange={setOpen}
        triggerRef={trigger}
        aria-label={t("Edit image")}
      >
        <div className="flex flex-col gap-2">
          <TextField label={t("Alt text")} value={alt} onChange={setAlt} />
          <TextField label={t("Caption")} value={caption} onChange={setCaption} />
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="xs" onPress={() => setOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button
              size="xs"
              onPress={() => {
                updateAttributes({ alt, caption: caption || null });
                setOpen(false);
              }}
            >
              {t("Save image")}
            </Button>
          </div>
        </div>
      </Popover>
    </NodeViewWrapper>
  );
}
/** Inline images retain accessible alt text, captions and an adjustable JSON width. */
export const InlineImage = Image.extend({
  addAttributes() {
    const dimension = (name: string) => ({
      default: null,
      parseHTML: (element: HTMLElement) => {
        const value = Number(element.getAttribute(name));
        return Number.isFinite(value) && value > 0
          ? Math.max(1, Math.round(value))
          : null;
      },
    });
    return {
      ...this.parent?.(),
      caption: { default: null },
      width: dimension("width"),
      height: dimension("height"),
    };
  },
  // Clipboard HTML is untrusted too, even when the image extension refuses base64.
  parseHTML() {
    return [
      {
        tag: "img[src]",
        getAttrs: (element) =>
          isSafeMediaUrl(element.getAttribute("src")) ? null : false,
      },
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(InlineImageView);
  },
}).configure({ inline: true, allowBase64: false });
