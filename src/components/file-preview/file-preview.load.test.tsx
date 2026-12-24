// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

const pdf = vi.hoisted(() => ({ attempts: 0 }));
vi.mock("pdfjs-dist/build/pdf.worker.min.mjs", () => ({}));
vi.mock("pdfjs-dist", () => {
  pdf.attempts += 1;
  if (pdf.attempts === 1) throw new Error("CHUNK_LOAD_FAILED");
  return { getDocument: () => ({ promise: Promise.resolve({ numPages: 0, getPage: async () => { throw new Error("unused"); } }), destroy: async () => {} }) };
});
vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
afterEach(cleanup);

// Regression: a failed pdf.js chunk load was cached forever, breaking every later PDF preview until a page reload.
it("retries loading pdf.js after a failed load", async () => {
  const { FilePreview } = await import("./file-preview");
  const { setPdfLoader } = await import("./pdf-loader");
  // @ts-expect-error pdf.js ships this file without types
  setPdfLoader(async () => ({ pdfjs: await import("pdfjs-dist"), worker: await import("pdfjs-dist/build/pdf.worker.min.mjs") }));
  const blob = new Blob(["%PDF-1.7"], { type: "application/pdf" });
  const first = render(<FilePreview src="blob:a" name="a.pdf" type="application/pdf" blob={blob} fallback={<span>Unavailable</span>} />);
  await screen.findByText("Unavailable");
  first.unmount();
  render(<FilePreview src="blob:b" name="b.pdf" type="application/pdf" blob={blob} fallback={<span>Unavailable</span>} />);
  await screen.findByText("0 pages");
});
