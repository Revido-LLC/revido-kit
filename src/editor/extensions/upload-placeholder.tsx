"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { Node } from "@tiptap/core";
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import { Button } from "../../components/button/button";
import { cn } from "../../lib/cn";
import { cardSurface } from "../../lib/surface-styles";
import { removeUpload, retryUpload } from "./upload-image";

function UploadPlaceholder({ node, editor }: NodeViewProps) {
  const t = useKitMessages();
  const attrs = node.attrs;
  const video = node.type.name === "videoUpload";
  return (
    <NodeViewWrapper
      as={video ? "div" : "span"}
      contentEditable={false}
      className={cn(cardSurface, "inline-flex max-w-full flex-col gap-2 p-2 align-middle")}
    >
      {attrs.src && !video ? (
        <img
          src={String(attrs.src)}
          alt={String(attrs.alt)}
          className="max-h-(--size-step-64) max-w-full rounded-control object-contain"
        />
      ) : null}
      {attrs.src && video ? (
        <video
          src={String(attrs.src)}
          aria-label={String(attrs.alt)}
          className="aspect-video max-h-(--size-step-64) max-w-full rounded-control"
          muted
        />
      ) : null}
      {attrs.status === "error" ? (
        <span className="flex items-center gap-2">
          <span role="alert" className="text-xs text-destructive">
            {video ? t("Video upload failed") : t("Image upload failed")}</span>
          <Button
            variant="outline"
            size="xs"
            onPress={() => {
              void retryUpload(editor, String(attrs.uploadId));
            }}
          >
            {t("Retry")}
          </Button>
          <Button
            variant="ghost"
            size="xs"
            onPress={() => removeUpload(editor, String(attrs.uploadId))}
          >
            {t("Remove")}
          </Button>
        </span>
      ) : (
        <span
          role="progressbar"
          aria-label={t("Uploading {label}", { label: String(attrs.alt) })}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Number(attrs.progress)}
          className="text-xs text-foreground-tertiary"
        >
          {t("Uploading {label} · {progress}%", { label: String(attrs.alt), progress: Number(attrs.progress) })}
        </span>
      )}
    </NodeViewWrapper>
  );
}
/** Transient UI nodes, deliberately excluded from the public persistence schema. */
export function uploadPlaceholder(kind: "image" | "video") {
  return Node.create({
    name: `${kind}Upload`,
    group: kind === "image" ? "inline" : "block",
    inline: kind === "image",
    atom: true,
    selectable: true,
    addAttributes() {
      return {
        uploadId: { default: null },
        src: { default: "" },
        alt: { default: "" },
        status: { default: "uploading" },
        progress: { default: 0 },
      };
    },
    renderHTML() {
      return [
        kind === "image" ? "span" : "div",
        { "data-upload-placeholder": kind },
      ];
    },
    addNodeView() {
      return ReactNodeViewRenderer(UploadPlaceholder);
    },
  });
}
