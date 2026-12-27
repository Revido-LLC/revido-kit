"use client";

import type { KitMessageKey } from "../../lib/messages";
import { cachedNumberFormat } from "../../lib/intl-formatters";
import { Download, FileText } from "lucide-react";
import { type ReactNode } from "react";
import { useLocale } from "react-aria";
import { useKitMessages } from "../../providers/kit-messages";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import {
  DescriptionList,
  type DescriptionListItem,
} from "../description-list/description-list";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../dialog/dialog";
import { EmptyState } from "../empty-state/empty-state";
import { Icon } from "../icon/icon";
import { Notice } from "../notice/notice";
import { Skeleton } from "../skeleton/skeleton";
import { FilePreview, filePreviewTypeLabel } from "./file-preview";

function formatFileSize(bytes: number | null | undefined, locale: string): string | null {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return null;
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const formatter = cachedNumberFormat(locale, {
    maximumFractionDigits: unit === 0 ? 0 : 1,
    minimumFractionDigits: unit === 0 ? 0 : 1,
  });
  return `${formatter.format(value)} ${units[unit]}`;
}

export interface FilePreviewDialogProps {
  /** Whether the spotlight preview modal is open. */
  isOpen: boolean;
  /** Called when the user closes the modal (Escape, backdrop click, or Close button). */
  onOpenChange: (open: boolean) => void;
  /** Display heading shown in the dialog header. */
  title: string;
  /** File name used for the accessible label, type fallback, and subtitle when distinct from `title`. */
  name: string;
  /** Media type; extension in `name` is used when absent. */
  type?: string;
  /** Optional explicit type badge label (e.g. `"Signed PDF"`). Defaults to `filePreviewTypeLabel(type, name)`. */
  typeLabel?: string;
  /** Optional human description shown in the subtitle line. */
  description?: string | null;
  /** Optional byte size formatted in the active locale and appended to the subtitle line. */
  size?: number | null;
  /**
   * Structured key-value metadata rendered via DescriptionList above the preview surface.
   * When provided, name and size are not repeated in DialogDescription.
   */
  metadata?: readonly DescriptionListItem[];
  /** Loading/ready/error lifecycle supplied by the app. */
  status?: "loading" | "ready" | "error";
  /** Message displayed in the warning notice when `status === "error"`. */
  errorMessage?: string;
  /** Same-origin or object URL passed to `FilePreview`. */
  src?: string;
  /** File bytes passed to `FilePreview` (required for PDFs and fallback text reading). */
  blob?: Blob;
  /** Preloaded text content for text files. */
  text?: string;
  /** Maximum PDF pages rendered by `FilePreview`. Default 40. */
  maxPages?: number;
  /** Optional direct download link (uses `reloadDocument` + `download`). */
  downloadHref?: string;
  /** Optional filename attribute for `downloadHref`. */
  downloadFileName?: string;
  /** Optional download callback when downloads are signed/triggered by the app. */
  onDownload?: () => void;
  /** Optional extra footer actions rendered between Close and Download. */
  actions?: ReactNode;
  /** Placement classes for the dialog surface. */
  className?: string;
}

/**
 * Spotlight modal wrapping `FilePreview` with a file-type badge, metadata subtitle,
 * loading/error states, unsupported-type fallback, and a download footer action.
 *
 * Use when clicking a file row or attachment should open an in-app preview without
 * leaving the page. Not for inline previews inside a pane (use `FilePreview` directly).
 * PDFs use the browser's own viewer until the app calls `setPdfLoader`; see `FilePreview`.
 */
export function FilePreviewDialog({
  isOpen,
  onOpenChange,
  title,
  name,
  type,
  typeLabel,
  description,
  size,
  metadata,
  status = "ready",
  errorMessage,
  src,
  blob,
  text,
  maxPages,
  downloadHref,
  downloadFileName,
  onDownload,
  actions,
  className,
}: FilePreviewDialogProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const resolvedTypeLabel = typeLabel ?? t(filePreviewTypeLabel(type, name) as KitMessageKey);
  const formattedSize = formatFileSize(size, locale);
  const hasMetadata = metadata != null && metadata.length > 0;
  const subtitle = hasMetadata
    ? (description ?? "")
    : [description, name && name !== title ? name : null, formattedSize]
        .filter(Boolean)
        .join(" · ");

  const renderDownloadButton = (variant: "primary" | "secondary") => {
    if (downloadHref) {
      return (
        <Button
          size="sm"
          variant={variant}
          href={downloadHref}
          reloadDocument
          download={downloadFileName ?? true}
        >
          <Icon as={Download} size="sm" />
          {t("Download")}
        </Button>
      );
    }
    if (onDownload) {
      return (
        <Button
          type="button"
          size="sm"
          variant={variant}
          onPress={onDownload}
        >
          <Icon as={Download} size="sm" />
          {t("Download")}
        </Button>
      );
    }
    return null;
  };

  return (
    <Dialog
      size="xl"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      className={className}
      data-slot="file-preview-dialog"
    >
      <DialogHeader>
        <DialogTitle>
          <span className="flex flex-wrap items-center gap-2">
            <span>{title}</span>
            <Badge size="sm" tone="neutral">
              {resolvedTypeLabel}
            </Badge>
          </span>
        </DialogTitle>
        {subtitle ? <DialogDescription>{subtitle}</DialogDescription> : null}
      </DialogHeader>
      <DialogBody className="overflow-hidden">
        {hasMetadata ? (
          <div
            data-slot="file-preview-metadata"
            className="shrink-0 rounded-control border border-border-subtle bg-background-sunken px-3.5 py-2.5"
          >
            <DescriptionList
              items={metadata}
              columns={metadata.length >= 3 ? 3 : "auto"}
            />
          </div>
        ) : null}
        {status === "loading" ? (
          <div
            role="status"
            aria-label={t("Loading preview…")}
            className="flex h-(--size-step-160) max-h-full min-h-0 flex-1 flex-col gap-3 rounded-card border border-border bg-background-sunken p-4"
          >
            <Skeleton className="h-(--size-step-8) w-1/3" />
            <Skeleton className="flex-1 w-full rounded-control" />
          </div>
        ) : status === "error" ? (
          <Notice tone="warning" emphasis="strong">
            {errorMessage ?? t("Preview unavailable")}
          </Notice>
        ) : (
          <div className="flex h-(--size-step-160) max-h-full min-h-0 flex-1 flex-col">
            <FilePreview
              src={src ?? ""}
              blob={blob}
              text={text}
              name={name}
              type={type}
              maxPages={maxPages}
              fallback={
                <div className="flex flex-col items-center gap-3">
                  <EmptyState
                    icon={FileText}
                    density="compact"
                    title={t("Preview isn't available for {type} files", {
                      type: resolvedTypeLabel,
                    })}
                    description={t(
                      "Download the file to open it on your device.",
                    )}
                  />
                  {renderDownloadButton("secondary")}
                </div>
              }
            />
          </div>
        )}
      </DialogBody>
      <DialogFooter>
        <DialogClose />
        {actions}
        {renderDownloadButton("primary")}
      </DialogFooter>
    </Dialog>
  );
}
