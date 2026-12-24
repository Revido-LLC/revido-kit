"use client";

import { useSyncExternalStore } from "react";

// The shapes below are written out, not imported, so an app without pdf.js gets no type errors and an app with it
// needs no casts. pdf-loader.test.tsx and the smoke app check them against the real package.

/** The part of a pdf.js page that `FilePreview` uses. */
export interface PdfPage {
  getViewport(options: { scale: number }): PdfViewport;
  render(options: { canvas: HTMLCanvasElement | null; canvasContext?: CanvasRenderingContext2D; viewport: PdfViewport }): { promise: Promise<unknown>; cancel(): void };
}

/** The size of a page at one scale. */
export interface PdfViewport { width: number; height: number }

/** The part of a pdf.js document that `FilePreview` uses. */
export interface PdfDocument { numPages: number; getPage(pageNumber: number): Promise<PdfPage> }

/** A pdf.js loading task, which owns the document's memory. */
export interface PdfLoadingTask { promise: Promise<PdfDocument>; destroy(): Promise<void> }

/** What a {@link PdfLoader} returns: the pdf.js module and its worker module. */
export interface PdfModules {
  /** The `pdfjs-dist` module. */
  pdfjs: { getDocument(options: { data: ArrayBuffer; maxImageSize?: number; isEvalSupported?: boolean }): PdfLoadingTask };
  /** The `pdfjs-dist/build/pdf.worker.min.mjs` module. pdf.js runs it on the main thread, so no worker URL is needed. */
  worker: unknown;
}

/** Imports pdf.js and its worker. Called when the first PDF is shown, never on the server. */
export type PdfLoader = () => Promise<PdfModules>;

let loader: PdfLoader | null = null;
let loading: Promise<PdfModules["pdfjs"]> | null = null;
const listeners = new Set<() => void>();

/**
 * Gives `FilePreview` and `FilePreviewDialog` the full PDF viewer (zoom, page limit, the same look in every browser).
 * The Kit does not install pdf.js: add `pdfjs-dist` to the app and call this once, at the top of a client module, with
 * a function that imports it. Without a loader, PDFs open in the browser's own viewer.
 *
 * Calling it again replaces the loader for previews opened later, and `null` removes it. The exact code is in
 * `@revido/kit/docs/file-preview.md`.
 */
export function setPdfLoader(next: PdfLoader | null): void {
  if (next === loader) return;
  loader = next;
  loading = null;
  // Deferred, so a call made while React renders does not update other components in the middle of that render.
  queueMicrotask(() => listeners.forEach((listener) => listener()));
}

/** Loads pdf.js once for all previews, and again after a failure: a failed chunk must not break every later preview. */
export function loadPdfjs(): Promise<PdfModules["pdfjs"]> {
  const current = loader;
  loading ??= (async () => {
    if (!current) throw new Error("PDF_LOADER_REQUIRED");
    try {
      const { pdfjs, worker } = await current();
      (globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = worker;
      return pdfjs;
    } catch (error) {
      if (loader !== current) return loadPdfjs(); // replaced while it was loading
      loading = null;
      throw error;
    }
  })();
  return loading;
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

/** The current loader, `null` without one, and `undefined` on the server and during hydration, where neither is known. */
export function usePdfLoader(): PdfLoader | null | undefined {
  return useSyncExternalStore<PdfLoader | null | undefined>(subscribe, () => loader, () => undefined);
}
