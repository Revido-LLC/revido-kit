"use client";

import { ExternalLink, Minus, Plus, ScanLine } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { AudioPlayer } from "../audio-player/audio-player";
import { Button } from "../button/button";
import { Skeleton } from "../skeleton/skeleton";
import { Tooltip } from "../tooltip/tooltip";
import { loadPdfjs, usePdfLoader, type PdfDocument, type PdfLoadingTask } from "./pdf-loader";

export type FilePreviewKind = "image" | "pdf" | "video" | "audio" | "text" | "none";

/** Classify a file for preview from its media type, falling back to the extension. */
export function filePreviewKind(type: string | undefined, name = ""): FilePreviewKind {
  const media = (type ?? "").split(";")[0]!.trim().toLowerCase();
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (media === "application/pdf" || ext === "pdf") return "pdf";
  if (media.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "svg"].includes(ext)) return "image";
  if (media.startsWith("video/") || ["mp4", "webm", "mov"].includes(ext)) return "video";
  if (media.startsWith("audio/") || ["mp3", "m4a", "ogg", "opus", "wav", "aac"].includes(ext)) return "audio";
  if (media.startsWith("text/") || ["application/json", "application/xml"].includes(media) || ["txt", "csv", "json", "md", "log", "xml"].includes(ext)) return "text";
  return "none";
}

/** Short human label for a file's type from its media type, falling back to the extension. */
export function filePreviewTypeLabel(type: string | undefined, name = ""): string {
  const media = (type ?? "").split(";")[0]!.trim().toLowerCase();
  const ext = name.includes(".") ? name.toLowerCase().split(".").pop() ?? "" : "";
  if (media === "application/pdf" || ext === "pdf") return "PDF";
  if (media.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "svg"].includes(ext)) return "Image";
  if (media.startsWith("video/") || ["mp4", "webm", "mov"].includes(ext)) return "Video";
  if (media.startsWith("audio/") || ["mp3", "m4a", "ogg", "opus", "wav", "aac"].includes(ext)) return "Audio";
  if (media.includes("spreadsheet") || media.includes("excel") || media === "text/csv" || ["xls", "xlsx", "csv", "numbers"].includes(ext)) return "Spreadsheet";
  if (media.includes("presentation") || media.includes("powerpoint") || ["ppt", "pptx", "key"].includes(ext)) return "Presentation";
  if (media.includes("zip") || media.includes("compressed") || ["zip", "rar", "7z", "gz", "tar"].includes(ext)) return "Archive";
  if (media.includes("word") || media.includes("document") || media.startsWith("text/") || ["doc", "docx", "txt", "md", "rtf", "odt"].includes(ext)) return "Document";
  if (ext && ext.length <= 5) return ext.toUpperCase();
  return "File";
}

export interface FilePreviewProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  /** Same-origin or object URL of the file (the app keeps authorization and fetching). */
  src: string;
  /** File name, used for the accessible name and type fallback. */
  name: string;
  /** Media type; the extension is used when absent. */
  type?: string;
  /** The file's bytes, read by the app (Kit never fetches). Required for PDFs, never opened from `src`; text files read it when `text` is absent. */
  blob?: Blob;
  /** Text content for text files, when the app already read it. */
  text?: string;
  /** Shown for unsupported types and for files that fail to render (e.g. a download action). */
  fallback?: ReactNode;
  /** Most PDF pages the full viewer renders; the rest are summarized. Default 40. */
  maxPages?: number;
}

/**
 * In-app file previewer: PDFs, images fitted with click-to-zoom, audio in `AudioPlayer`, native video, and text. Fills its parent;
 * put it inside a `Dialog` body or a pane. Not for editing files or for thumbnails in lists (use an attachment chip).
 *
 * PDFs open in the browser's own viewer. For the full viewer (clean fit-to-width pages with zoom, the same in every
 * browser and on phones) the app installs pdf.js and calls `setPdfLoader` once.
 */
export function FilePreview({ src, name, type, blob, text, fallback, maxPages = 40, className, ref, ...props }: FilePreviewProps) {
  const kind = filePreviewKind(type, name);
  const [failed, setFailed] = useState(false);
  const pdfLoader = usePdfLoader();
  // A new loader gets another try at a PDF that could not be shown.
  useEffect(() => setFailed(false), [src, blob, pdfLoader]);
  // Stable, so a parent re-render never restarts a loaded PDF or text read (their effects depend on it).
  const fail = useCallback(() => setFailed(true), []);
  // Read only once the loader is known to be absent, which is never on the server.
  const nativeBlob = kind === "pdf" && pdfLoader === null && navigator.pdfViewerEnabled ? blob : undefined;
  const isUnavailable = failed || kind === "none" || (kind === "pdf" && pdfLoader === null && !nativeBlob);
  const body = isUnavailable ? <div data-slot="file-preview-fallback" className="flex min-h-(--size-step-48) flex-1 items-center justify-center p-6">{fallback}</div>
    : kind === "pdf" && pdfLoader === undefined ? <PdfPending />
    : nativeBlob ? <NativePdf blob={nativeBlob} name={name} onError={fail} />
    : kind === "pdf" ? <PdfPages blob={blob} name={name} maxPages={maxPages} onError={fail} />
    : kind === "image" ? <ZoomImage src={src} name={name} onError={fail} />
    : kind === "video" ? <div className="flex flex-1 items-center justify-center p-4"><video src={src} controls aria-label={name} className="max-h-full max-w-full rounded-card" onError={fail} /></div>
    : kind === "audio" ? <div className="flex flex-1 items-center justify-center p-6"><AudioPlayer src={src} label={name} preload="metadata" onError={fail} className="w-full max-w-md" /></div>
    : <TextBody blob={blob} name={name} text={text} onError={fail} />;
  return <div {...props} ref={ref} data-slot="file-preview" data-kind={isUnavailable ? "none" : kind} className={cn("relative flex min-w-0 min-h-0 flex-1 flex-col overflow-hidden rounded-card border border-border bg-background-sunken", className)}>{body}</div>;
}

function ZoomImage({ src, name, onError }: { src: string; name: string; onError: () => void }) {
  const t = useKitMessages();
  const [zoomed, setZoomed] = useState(false);
  // Fit fills the preview's box (no scrolling) so the image's max size resolves against a definite height; zoom scrolls.
  return <div className={cn("flex min-h-0 min-w-0 flex-1 scrollbar-subtle", zoomed ? "items-start justify-start overflow-auto" : "items-center justify-center overflow-hidden p-4")}>
    <button type="button" aria-label={zoomed ? t("Fit to view") : t("Zoom in")} aria-pressed={zoomed} onClick={() => setZoomed(value => !value)}
      className={cn("shrink-0 rounded-control outline-none transition-opacity duration-(--duration-fast) ease-standard hover:opacity-95 active:opacity-85 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none", zoomed ? "cursor-zoom-out" : "flex h-full w-full min-h-0 min-w-0 cursor-zoom-in items-center justify-center")}>
      <img src={src} alt={name} onError={onError} draggable={false} className={cn("block", zoomed ? "max-w-none" : "max-h-full max-w-full object-contain")} />
    </button>
  </div>;
}

function TextBody({ blob, name, text, onError }: { blob?: Blob; name: string; text?: string; onError: () => void }) {
  const [content, setContent] = useState(text);
  useEffect(() => {
    if (text !== undefined) { setContent(text); return; }
    if (!blob) { onError(); return; }
    let live = true;
    void blob.slice(0, 200_000).text().then(value => { if (live) setContent(value); }).catch(() => { if (live) onError(); });
    return () => { live = false; };
  }, [blob, text, onError]);
  if (content === undefined) return <div className="flex flex-col gap-2 p-4"><Skeleton className="h-(--size-step-3) w-3/4" /><Skeleton className="h-(--size-step-3) w-2/3" /><Skeleton className="h-(--size-step-3) w-1/2" /></div>;
  return <pre tabIndex={0} aria-label={name} className="m-0 min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-words bg-background p-4 font-mono text-xs text-foreground outline-none scrollbar-subtle focus-visible:ring-2 focus-visible:ring-ring">{content}</pre>;
}

/** Before hydration nobody knows which viewer will be used, so the server renders neither. */
function PdfPending() {
  const t = useKitMessages();
  return <div role="status" aria-label={t("Loading preview…")} className="flex min-h-0 flex-1 flex-col p-4"><Skeleton className="h-(--size-step-160) min-h-0 w-full flex-auto rounded-control" /></div>;
}

/**
 * The browser's own PDF viewer, for apps that set no loader. The bytes are typed as a PDF again, so a file that is
 * really HTML can never run on the app's origin, and only this object URL reaches the frame, never the app's `src`.
 * The frame has no `sandbox`: browsers refuse to show a PDF in a sandboxed frame.
 */
function NativePdf({ blob, name, onError }: { blob: Blob; name: string; onError: () => void }) {
  const t = useKitMessages();
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const next = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
    // A blocked frame fires no error event; without this a page whose policy lacks `frame-src blob:` shows a grey box.
    const blocked = (event: SecurityPolicyViolationEvent) => {
      if (event.disposition === "enforce" && event.effectiveDirective === "frame-src" && event.blockedURI.startsWith("blob")) onError();
    };
    document.addEventListener("securitypolicyviolation", blocked);
    setUrl(next);
    return () => { document.removeEventListener("securitypolicyviolation", blocked); URL.revokeObjectURL(next); };
  }, [blob, onError]);
  if (!url) return <PdfPending />;
  return <div className="flex min-h-0 min-w-0 flex-1 flex-col">
    <div data-slot="file-preview-toolbar" className="flex h-(--size-step-10) shrink-0 items-center justify-between gap-2 border-b border-border bg-background-raised px-3">
      <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground-secondary">{name}</span>
      {/* iOS shows only the first page of a framed PDF; a tab shows them all. */}
      <Button variant="ghost" size="xs" href={url} reloadDocument target="_blank"><ExternalLink />{t("Open in new tab")}</Button>
    </div>
    {/* Keyed: changing the src of an existing frame would add a step to the app's Back button. The height is where a
        dialog that sizes to its content starts from; a frame has none of its own. It shrinks and grows from there. */}
    <iframe key={url} title={name} src={url} referrerPolicy="no-referrer" className="h-(--size-step-160) min-h-0 w-full flex-auto" />
  </div>;
}

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
// Per canvas: ≤ 8192 px per side and ≤ 16M px. Across all rendered pages: ≤ 64M px (about 256 MB of canvas memory).
const MAX_SIDE = 8192, MAX_PIXELS = 16_000_000, MAX_TOTAL_PIXELS = 64_000_000;

function PdfPages({ blob, name, maxPages, onError }: { blob?: Blob; name: string; maxPages: number; onError: () => void }) {
  const t = useKitMessages();
  const scroller = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PdfDocument | null>(null);
  const [zoom, setZoom] = useState(2);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    // The loading task owns the document's lifetime; destroying it releases pdf.js resources on close or file change.
    let live = true; let task: PdfLoadingTask | null = null;
    const release = () => { void task?.destroy().catch(() => undefined); };
    setDoc(null);
    void (async () => {
      try {
        if (!blob) throw new Error("PDF_BYTES_REQUIRED");
        const [lib, data] = await Promise.all([loadPdfjs(), blob.arrayBuffer()]);
        if (!live) return;
        task = lib.getDocument({ data, maxImageSize: MAX_PIXELS, isEvalSupported: false });
        const loaded = await task.promise;
        if (live) setDoc(loaded); else release();
      } catch { if (live) onError(); }
    })();
    return () => { live = false; release(); };
  }, [blob, onError]);
  useEffect(() => {
    const node = scroller.current; if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry!.contentRect.width)));
    observer.observe(node); return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const host = pagesRef.current; if (!doc || !host || width < 40) return;
    let live = true; const tasks: Array<{ cancel(): void }> = [];
    const fit = width - 32, ratio = Math.min(window.devicePixelRatio || 1, 2), scale = ZOOMS[zoom]!;
    void (async () => {
      const canvases: HTMLCanvasElement[] = [];
      const shown = Math.min(doc.numPages, maxPages);
      let budget = MAX_TOTAL_PIXELS;
      for (let n = 1; n <= shown && live; n++) {
        const page = await doc.getPage(n); if (!live) return;
        const base = page.getViewport({ scale: 1 });
        // Bound every canvas (a crafted page can be absurdly tall or wide), and share the total budget fairly among the
        // pages still to render, so many large pages lower their resolution instead of exhausting memory.
        const wanted = (fit / base.width) * scale * ratio;
        const pixels = Math.min(MAX_PIXELS, budget / (shown - n + 1));
        const bounded = Math.min(wanted, MAX_SIDE / base.width, MAX_SIDE / base.height, Math.sqrt(pixels / (base.width * base.height)));
        const viewport = page.getViewport({ scale: bounded });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width); canvas.height = Math.floor(viewport.height);
        budget -= canvas.width * canvas.height;
        canvas.style.width = `${Math.floor(viewport.width / ratio)}px`; canvas.style.height = `${Math.floor(viewport.height / ratio)}px`;
        canvas.className = "block shrink-0 rounded-control bg-white shadow-card";
        canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", t("Page {page} of {total}", { page: n, total: doc.numPages }));
        const task = page.render({ canvasContext: canvas.getContext("2d")!, viewport, canvas }); tasks.push(task);
        try { await task.promise; } catch { return; }
        canvases.push(canvas);
        if (n === 1 || n % 4 === 0) host.replaceChildren(...canvases);
      }
      if (live) host.replaceChildren(...canvases);
    })();
    return () => { live = false; tasks.forEach(task => task.cancel()); };
  }, [doc, width, zoom, maxPages, t]);
  const total = doc?.numPages ?? 0;
  return <div className="flex min-h-0 min-w-0 flex-1 flex-col">
    <div data-slot="file-preview-toolbar" className="flex h-(--size-step-10) shrink-0 items-center justify-between gap-2 border-b border-border bg-background-raised px-3">
      <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground-secondary" aria-live="polite">{doc ? t(total === 1 ? "1 page" : "{count} pages", { count: total }) : t("Loading preview…")}</span>
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="inline-flex items-center gap-0.5 rounded-button-outer border border-border-subtle bg-background-sunken p-0.5">
          <Tooltip content={t("Zoom out")}>
            <Button variant="ghost" size="icon-xs" aria-label={t("Zoom out")} disabled={!doc || zoom === 0} onPress={() => setZoom(value => Math.max(0, value - 1))}><Minus /></Button>
          </Tooltip>
          <span className="w-(--size-step-10) text-center text-xs font-medium tabular-nums text-foreground-secondary">{Math.round(ZOOMS[zoom]! * 100)}%</span>
          <Tooltip content={t("Zoom in")}>
            <Button variant="ghost" size="icon-xs" aria-label={t("Zoom in")} disabled={!doc || zoom === ZOOMS.length - 1} onPress={() => setZoom(value => Math.min(ZOOMS.length - 1, value + 1))}><Plus /></Button>
          </Tooltip>
        </div>
        <span aria-hidden="true" className="h-(--size-step-4) w-px bg-border" />
        <Tooltip content={t("Fit to width")}>
          <Button variant="ghost" size="icon-xs" aria-label={t("Fit to width")} disabled={!doc || zoom === 2} onPress={() => setZoom(2)}><ScanLine /></Button>
        </Tooltip>
      </div>
    </div>
    <div ref={scroller} tabIndex={0} aria-label={name} className="flex min-h-0 min-w-0 flex-1 flex-col overflow-auto outline-none scrollbar-subtle focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
      {!doc ? <div className="self-center flex max-w-xl flex-col gap-3 p-4"><Skeleton className="aspect-[1/1.3] w-full rounded-control" /></div> : null}
      <div ref={pagesRef} className={cn("flex flex-col gap-3 p-4", ZOOMS[zoom]! <= 1 ? "items-center" : "items-start")} />
      {doc && total > maxPages ? <p className="m-0 px-4 pb-4 text-center text-xs text-foreground-tertiary">{t("Showing {shown} of {total} pages. Download the file to see the rest.", { shown: maxPages, total })}</p> : null}
    </div>
  </div>;
}
