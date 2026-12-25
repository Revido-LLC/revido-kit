"use client";

import { PencilLine } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import type { DraftSyncStatus } from "../../lib/draft-sync";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";

export interface DraftStatusProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  /** loading, saved, saving, offline, error or app-owned conflict; `ready` for a prepared reply that waits to be sent. */
  status: DraftSyncStatus | "ready";
  /** Show an accessible retry button for offline, error and conflict states. */
  onRetry?: () => void;
}

/** Quiet, polite feedback about a draft: autosave, or a prepared reply nobody has sent. A failed transport never disables its editor. */
export function DraftStatus({ status, onRetry, className, ref, ...props }: DraftStatusProps) {
  const t = useKitMessages();
  const label = status === "saved" ? t("Saved") : status === "saving" ? t("Saving…") : status === "loading" ? t("Loading draft…") : status === "offline" ? t("Offline · retrying") : t("Not saved · retry");
  const retry = status === "offline" || status === "error" || status === "conflict";
  return <div {...props} ref={ref} data-slot="draft-status" data-status={status} className={cn("flex min-w-0 items-center text-xs text-foreground-tertiary", status === "ready" ? "gap-1.5" : "gap-1", className)}>
    {status === "ready" ? <PencilLine aria-hidden className="size-(--size-step-3-5) shrink-0 text-primary-text" /> : null}
    <span role="status" aria-live="polite" aria-atomic="true" className={status === "ready" ? "flex min-w-0 flex-wrap gap-x-2" : undefined}>{status === "ready" ? <><span className="font-medium text-foreground">{t("Reply ready")}</span>{" "}<span>{t("Not sent yet")}</span></> : label}</span>
    {retry && onRetry ? <Button variant="ghost" size="xs" onPress={onRetry}>{t("Retry")}</Button> : null}
  </div>;
}
