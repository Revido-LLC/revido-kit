"use client";

import type { KitMessageKey } from "../../lib/messages";
import { useKitMessages } from "../../providers/kit-messages";
import { CircleAlert, Download, FileQuestion, ChevronLeft, ChevronRight, X } from "lucide-react";
import { createElement, useEffect, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { useLocale } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { marked, type Token, type Tokens } from "marked";
import { cn } from "../../lib/cn";
import { Button, buttonVariants } from "../button/button";
import { Dialog, DialogBody, DialogHeader, DialogTitle } from "../dialog/dialog";
import { EmptyState } from "../empty-state/empty-state";
import { Skeleton } from "../skeleton/skeleton";
import { Tab, TabList, TabPanel, Tabs } from "../tabs/tabs";
import { Prose } from "../prose/prose";
import { attachmentIcon, formatFileSize } from "./attachment-utils";
import { attachmentTypeLabel } from "./attachment-card";
import type { AttachmentItem } from "./attachment-chip";

/** Content supplied by the application for a transport-independent file preview. */
export type AttachmentPreviewContent =
  | { kind: "loading" }
  | { kind: "image"; src: string; alt?: string }
  | { kind: "pdf"; src: string }
  | { kind: "text"; text: string; format?: "plain" | "markdown"; truncated?: boolean }
  | { kind: "table"; sheets: Array<{ name?: string; columns: string[]; rows: string[][] }>; truncated?: boolean }
  | { kind: "unavailable"; message?: string }
  | { kind: "error"; message: string; onRetry?: () => void };

export interface AttachmentPreviewProps extends Omit<HTMLAttributes<HTMLDivElement>, "content"> {
  /** File being previewed. `null` closes the dialog. */
  item: AttachmentItem | null;
  /** App-supplied file contents or loading/error state. */
  content: AttachmentPreviewContent;
  /** Called when the dialog closes. */
  onOpenChange: (open: boolean) => void;
  /** Download destination, when available. */
  downloadHref?: string;
  /** Files in navigation order. */
  items?: readonly AttachmentItem[];
  /** Called when the user moves to another file. */
  onNavigate?: (item: AttachmentItem) => void;
  /** File type text. Pass a translation for non-English UIs. @default derived from the MIME type and extension */
  typeLabel?: string;
  /** Download action text. Pass a translation for non-English UIs. @default "Download" */
  downloadLabel?: string;
  /** Close action name. Pass a translation for non-English UIs. @default "Close" */
  closeLabel?: string;
  /** PDF fallback link. Pass a translation for non-English UIs. @default "Open in new tab" */
  openInNewTabLabel?: string;
  /** Loading region name. Pass a translation for non-English UIs. @default "Loading preview" */
  loadingLabel?: string;
  /** Unavailable heading. Pass a translation for non-English UIs. @default "Preview unavailable" */
  unavailableLabel?: string;
  /** Error heading. Pass a translation for non-English UIs. @default "Could not preview this file" */
  errorLabel?: string;
  /** Retry action text. Pass a translation for non-English UIs. @default "Retry" */
  retryLabel?: string;
  /** Truncation note. Pass a translation for non-English UIs. @default "Showing the first part of this file." */
  truncatedLabel?: string;
  /** Previous file action. Pass a translation for non-English UIs. @default "Previous file" */
  previousLabel?: string;
  /** Next file action. Pass a translation for non-English UIs. @default "Next file" */
  nextLabel?: string;
  /** Current position label. Pass a translation for non-English UIs. @default (index, total) => `${index} of ${total}` */
  positionLabel?: (index: number, total: number) => string;
  /** Sheet tab name for unnamed sheets. Pass a translation for non-English UIs. @default (index) => `Sheet ${index}` */
  sheetLabel?: (index: number) => string;
  /** Accessible sheet tab row name. Pass a translation for non-English UIs. @default "Sheets" */
  sheetsLabel?: string;
  /** Ref to the content root inside the Kit dialog. */
  ref?: Ref<HTMLDivElement>;
}

function middleName(name: string) {
  if (name.length <= 36) return name;
  const dot = name.lastIndexOf(".");
  const extension = dot > 0 && name.length - dot <= 12 ? name.slice(dot) : "";
  const tail = extension ? name.slice(Math.max(18, dot - 4), dot) + extension : name.slice(-10);
  return `${name.slice(0, 18)}…${tail}`;
}

function SheetTable({ sheet }: { sheet: { columns: string[]; rows: string[][] } }) {
  return <div className="min-h-0 flex-1 overflow-auto rounded-card border border-border">
    {/* A static file preview uses native table semantics; DataTable adds record selection and sorting. */}
    <table className="w-full border-collapse text-start text-xs text-foreground">
      <thead className="sticky top-0 bg-background-raised"><tr>{sheet.columns.map((column, index) => <th key={index} scope="col" className="border-b border-border px-3 py-2 font-medium">{column}</th>)}</tr></thead>
      <tbody>{sheet.rows.map((row, index) => <tr key={index}>{sheet.columns.map((_, column) => <td key={column} className="border-b border-border-subtle px-3 py-2">{row[column] ?? ""}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

function safeMarkdownHref(href: string) {
  return /^(https?:|mailto:|\/|#|\?)/i.test(href);
}

/** Render Markdown tokens as React nodes; raw HTML remains escaped text. */
function markdownNodes(tokens: Token[]): ReactNode {
  return tokens.map((token, index) => {
    const key = index;
    switch (token.type) {
      case "heading": {
        const heading = token as Tokens.Heading;
        return createElement(`h${Math.min(6, Math.max(1, heading.depth))}`, { key }, markdownNodes(heading.tokens));
      }
      case "paragraph": return <p key={key}>{markdownNodes((token as Tokens.Paragraph).tokens)}</p>;
      case "text": return <span key={key}>{token.tokens ? markdownNodes(token.tokens) : (token as Tokens.Text).text}</span>;
      case "strong": return <strong key={key}>{markdownNodes((token as Tokens.Strong).tokens)}</strong>;
      case "em": return <em key={key}>{markdownNodes((token as Tokens.Em).tokens)}</em>;
      case "del": return <del key={key}>{markdownNodes((token as Tokens.Del).tokens)}</del>;
      case "codespan": return <code key={key}>{(token as Tokens.Codespan).text}</code>;
      case "code": return <pre key={key}><code>{(token as Tokens.Code).text}</code></pre>;
      case "blockquote": return <blockquote key={key}>{markdownNodes((token as Tokens.Blockquote).tokens)}</blockquote>;
      case "list": {
        const list = token as Tokens.List;
        const children = list.items.map((item, itemIndex) => <li key={itemIndex}>{markdownNodes(item.tokens)}</li>);
        return list.ordered ? <ol key={key} start={typeof list.start === "number" ? list.start : undefined}>{children}</ol> : <ul key={key}>{children}</ul>;
      }
      case "link": {
        const link = token as Tokens.Link;
        const children = markdownNodes(link.tokens);
        return safeMarkdownHref(link.href) ? <AriaLink key={key} href={link.href} rel="noopener noreferrer" className="text-primary-text underline outline-none focus-visible:ring-2 focus-visible:ring-ring">{children}</AriaLink> : <span key={key}>{children}</span>;
      }
      case "image": return <span key={key}>{(token as Tokens.Image).text}</span>;
      case "table": {
        const table = token as Tokens.Table;
        return <table key={key}><thead><tr>{table.header.map((cell, cellIndex) => <th key={cellIndex}>{markdownNodes(cell.tokens)}</th>)}</tr></thead><tbody>{table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{markdownNodes(cell.tokens)}</td>)}</tr>)}</tbody></table>;
      }
      case "hr": return <hr key={key} />;
      case "br": return <br key={key} />;
      case "html": return <span key={key}>{(token as Tokens.HTML).text}</span>;
      case "escape": return <span key={key}>{(token as Tokens.Escape).text}</span>;
      default: return null;
    }
  });
}

/**
 * A focused file inspector for conversation attachments. The application supplies
 * contents, URLs and navigation; use it when a card or chip needs a full preview.
 * For draft upload progress use AttachmentChip instead.
 */
/**
 * Only same-origin paths, http(s) and blob: URLs reach the PDF frame; javascript:, data: and other
 * schemes never do. The frame can't be sandboxed (Chrome refuses to show PDFs in sandboxed frames),
 * so callers must pass a source that really is a PDF: a server response with Content-Type
 * application/pdf, or an object URL made from a Blob typed application/pdf.
 */
export function isEmbeddableSource(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    return ["http:", "https:", "blob:"].includes(new URL(src).protocol);
  } catch {
    return false;
  }
}

export function AttachmentPreview({ item, content, onOpenChange, downloadHref, items, onNavigate, typeLabel, downloadLabel: downloadLabelOverride, closeLabel: closeLabelOverride, openInNewTabLabel: openInNewTabLabelOverride, loadingLabel: loadingLabelOverride, unavailableLabel: unavailableLabelOverride, errorLabel: errorLabelOverride, retryLabel: retryLabelOverride, truncatedLabel: truncatedLabelOverride, previousLabel: previousLabelOverride, nextLabel: nextLabelOverride, positionLabel: positionLabelOverride, sheetLabel: sheetLabelOverride, sheetsLabel: sheetsLabelOverride, className, ref, ...props }: AttachmentPreviewProps) {
  const t = useKitMessages();
  const downloadLabel = downloadLabelOverride ?? t("Download");
  const closeLabel = closeLabelOverride ?? t("Close");
  const openInNewTabLabel = openInNewTabLabelOverride ?? t("Open in new tab");
  const loadingLabel = loadingLabelOverride ?? t("Loading preview");
  const unavailableLabel = unavailableLabelOverride ?? t("Preview unavailable");
  const errorLabel = errorLabelOverride ?? t("Could not preview this file");
  const retryLabel = retryLabelOverride ?? t("Retry");
  const truncatedLabel = truncatedLabelOverride ?? t("Showing the first part of this file.");
  const previousLabel = previousLabelOverride ?? t("Previous file");
  const nextLabel = nextLabelOverride ?? t("Next file");
  const sheetsLabel = sheetsLabelOverride ?? t("Sheets");
  const positionLabel = positionLabelOverride ?? ((current: number, total: number) => t("{current} of {total}", { current, total }));
  const sheetLabel = sheetLabelOverride ?? ((sheet: number) => t("Sheet {index}", { index: sheet }));
  const { locale } = useLocale();
  const index = item && items ? items.findIndex((file) => file.id === item.id) : -1;
  const canNavigate = Boolean(items && items.length >= 2 && index >= 0 && onNavigate);
  const navigate = (offset: number) => {
    if (!canNavigate || !items) return;
    const next = items[index + offset];
    if (next) onNavigate?.(next);
  };
  useEffect(() => {
    if (!item || !canNavigate) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || (event.target instanceof Element && event.target.closest('[role="tablist"], input, textarea, [contenteditable="true"]'))) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        navigate(event.key === "ArrowLeft" ? -1 : 1);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [item, canNavigate, index, items, onNavigate]);
  if (!item) return null;
  const Icon = attachmentIcon(item.type, item.name);
  const truncated = (content.kind === "text" || content.kind === "table") && content.truncated;
  const body = content.kind === "image" ? <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto"><img src={content.src} alt={content.alt ?? item.name} className="max-h-full max-w-full object-contain" /></div>
    : content.kind === "pdf" && !isEmbeddableSource(content.src) ? <EmptyState icon={FileQuestion} title={unavailableLabel} density="compact" className="flex-1" />
    : content.kind === "pdf" ? <div className="flex min-h-0 flex-1 flex-col gap-2"><iframe title={item.name} src={content.src} referrerPolicy="no-referrer" className="min-h-0 w-full flex-1 rounded-card border border-border" /><AriaLink href={content.src} target="_blank" rel="noopener noreferrer" className="self-start text-xs text-primary-text underline outline-none focus-visible:ring-2 focus-visible:ring-ring">{openInNewTabLabel}</AriaLink></div>
    : content.kind === "text" ? content.format === "markdown" ? <Prose density="compact" className="min-h-0 flex-1 overflow-auto">{markdownNodes(marked.lexer(content.text))}</Prose> : <pre className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-words font-mono text-xs text-foreground">{content.text}</pre>
    : content.kind === "table" ? content.sheets.length > 1 ? <Tabs key={item.id} defaultSelectedKey="0" className="min-h-0 flex-1"><TabList aria-label={sheetsLabel}>{content.sheets.map((sheet, sheetIndex) => <Tab key={sheetIndex} id={String(sheetIndex)}>{sheet.name ?? sheetLabel(sheetIndex + 1)}</Tab>)}</TabList>{content.sheets.map((sheet, sheetIndex) => <TabPanel key={sheetIndex} id={String(sheetIndex)} className="min-h-0 flex-1"><SheetTable sheet={sheet} /></TabPanel>)}</Tabs> : content.sheets[0] ? <SheetTable sheet={content.sheets[0]} /> : <EmptyState icon={FileQuestion} title={unavailableLabel} density="compact" />
    : content.kind === "loading" ? <div role="status" aria-label={loadingLabel} className="flex flex-1 flex-col gap-3"><Skeleton className="h-(--size-step-8) w-2/3" /><Skeleton className="h-(--size-step-4) w-full" /><Skeleton className="h-(--size-step-4) w-3/4" /></div>
    : content.kind === "unavailable" ? <EmptyState icon={FileQuestion} title={unavailableLabel} description={content.message} density="compact" className="flex-1" />
    : <EmptyState icon={CircleAlert} title={errorLabel} description={content.message} density="compact" actionLabel={content.onRetry ? retryLabel : undefined} onAction={content.onRetry} className="flex-1" />;
  // PDFs and images fill a tall frame; text, tables and states size to their
  // content up to the same height, so a short file isn't a mostly empty dialog.
  const fillsFrame = content.kind === "pdf" || content.kind === "image";
  return <Dialog isOpen onOpenChange={onOpenChange} size="xl" data-fill={fillsFrame || undefined} aria-label={item.name}>
    <div ref={ref} data-slot="attachment-preview" className={cn("flex min-h-0 flex-1 flex-col", className)} {...props}>
      <div data-slot="attachment-preview-frame" className={cn("flex min-h-0 flex-1 flex-col", fillsFrame ? "h-(--size-step-160) max-h-full" : "max-h-(--size-step-160)")}>
      <DialogHeader className="flex-row items-center gap-3 border-b border-border pb-3">
        <Icon aria-hidden className="size-(--size-step-5) shrink-0 text-foreground-tertiary" />
        <div className="min-w-0 flex-1"><DialogTitle title={item.name} className="truncate">{middleName(item.name)}</DialogTitle><p className="text-xs text-foreground-tertiary">{typeLabel ?? t(attachmentTypeLabel(item) as KitMessageKey)} · {formatFileSize(item.size, locale)}</p></div>
        {downloadHref ? <AriaLink href={downloadHref} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "secondary", size: "sm" })}><Download aria-hidden className="size-(--size-step-4)" />{downloadLabel}</AriaLink> : null}
        <Button variant="ghost" size="icon-sm" aria-label={closeLabel} onPress={() => onOpenChange(false)}><X aria-hidden /></Button>
      </DialogHeader>
      <DialogBody className="min-h-0 flex-1 pt-3">{body}{truncated ? <p className="shrink-0 text-xs text-foreground-tertiary">{truncatedLabel}</p> : null}</DialogBody>
      {canNavigate ? <div className="flex shrink-0 items-center justify-center gap-3 border-t border-border px-5 py-2"><Button variant="ghost" size="icon-sm" aria-label={previousLabel} disabled={index === 0} onPress={() => navigate(-1)}><ChevronLeft aria-hidden className="rtl:rotate-180" /></Button><span className="text-xs text-foreground-tertiary">{positionLabel(index + 1, items!.length)}</span><Button variant="ghost" size="icon-sm" aria-label={nextLabel} disabled={index === items!.length - 1} onPress={() => navigate(1)}><ChevronRight aria-hidden className="rtl:rotate-180" /></Button></div> : null}
      </div>
    </div>
  </Dialog>;
}
