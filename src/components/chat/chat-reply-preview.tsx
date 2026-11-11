"use client";
import { FileText, Image, Music, Pencil, Reply, Video, X } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";

export interface ChatReplyPreviewProps extends ComponentProps<"div"> {
  variant?: "reply" | "edit";
  sender?: string;
  text: string;
  media?: "image" | "video" | "audio" | "document";
  onCancel: () => void;
  /** Overrides the catalog heading and cancel button name. */
  label?: string;
  cancelLabel?: string;
}
/** Reply/edit strip for ChatComposerShell.top. Consumers own the draft and cancel behavior; quotes in messages use ChatBubble.quote. */
export function ChatReplyPreview({ variant = "reply", sender = "", text, media, onCancel, label, cancelLabel, className, ref, ...props }: ChatReplyPreviewProps) {
  const t = useKitMessages();
  const heading = label ?? (variant === "edit" ? t("Editing message") : t("Replying to {sender}", { sender }));
  const mediaName = media ? t(media === "image" ? "Photo" : media === "audio" ? "Audio" : media === "video" ? "Video" : "Document") : undefined;
  return <div {...props} ref={ref} data-slot="chat-reply-preview" data-variant={variant} role="group" aria-label={props["aria-label"] ?? heading} className={cn("flex min-w-0 items-center gap-2 rounded-control border-s-2 border-primary bg-primary-subtle px-3 py-2", className)}>
    <Icon as={variant === "edit" ? Pencil : Reply} size="sm" tone="primary" />
    <div className="min-w-0 flex-1"><div className="truncate text-xs font-medium text-primary-text">{heading}</div><div className="flex min-w-0 items-center gap-1 text-xs text-foreground-secondary">{media ? <Icon as={media === "image" ? Image : media === "video" ? Video : media === "audio" ? Music : FileText} size="xs" label={mediaName} /> : null}<span className="truncate">{text || mediaName}</span></div></div>
    <Button variant="ghost" size="icon-sm" aria-label={cancelLabel ?? (variant === "edit" ? t("Cancel editing") : t("Cancel reply"))} onPress={onCancel}><Icon as={X} size="sm" /></Button>
  </div>;
}
