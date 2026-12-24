// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const pdf = vi.hoisted(() => ({ workerLoads: 0, failWorker: false, getDocument: vi.fn(), pages: 1 }));
vi.mock("pdfjs-dist/build/pdf.worker.min.mjs", () => {
  pdf.workerLoads += 1;
  if (pdf.failWorker) throw new Error("CHUNK_LOAD_FAILED");
  return {};
});
vi.mock("pdfjs-dist", () => ({ getDocument: pdf.getDocument }));

const loadPdf = async () => {
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist"),
    // @ts-expect-error pdf.js ships this file without types
    import("pdfjs-dist/build/pdf.worker.min.mjs"),
  ]);
  return { pdfjs, worker };
};

const A4 = { width: 595, height: 842 };
function documentWith(pages: number) {
  return {
    numPages: pages,
    getPage: async () => ({
      getViewport: ({ scale }: { scale: number }) => ({ width: A4.width * scale, height: A4.height * scale }),
      render: () => ({ promise: Promise.resolve(), cancel() {} }),
    }),
  };
}

beforeEach(async () => {
  (await import("./pdf-loader")).setPdfLoader(loadPdf);
  pdf.getDocument.mockReset();
  pdf.getDocument.mockImplementation(() => ({ promise: Promise.resolve(documentWith(pdf.pages)), destroy: async () => {} }));
  vi.stubGlobal("ResizeObserver", class { constructor(private cb: ResizeObserverCallback) {} observe() { this.cb([{ contentRect: { width: 832 } } as ResizeObserverEntry], this as unknown as ResizeObserver); } disconnect() {} });
  HTMLCanvasElement.prototype.getContext = (() => ({})) as unknown as HTMLCanvasElement["getContext"];
  Object.defineProperty(window, "devicePixelRatio", { value: 2, configurable: true });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const blob = () => new Blob(["%PDF-1.7"], { type: "application/pdf" });

describe("FilePreview PDF", () => {
  // Regression: an inline onError changed identity on every parent render, restarting and re-parsing a loaded PDF.
  it("keeps a loaded PDF across parent re-renders", async () => {
    const { FilePreview } = await import("./file-preview");
    const file = blob();
    const { rerender } = render(<FilePreview src="blob:a" name="a.pdf" type="application/pdf" blob={file} className="a" />);
    await screen.findByText("1 page");
    rerender(<FilePreview src="blob:a" name="a.pdf" type="application/pdf" blob={file} className="b" />);
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
    expect(pdf.getDocument).toHaveBeenCalledTimes(1);
  });

  it("never lets pdf.js evaluate strings as code and bounds decoded images", async () => {
    const { FilePreview } = await import("./file-preview");
    render(<FilePreview src="blob:a" name="a.pdf" type="application/pdf" blob={blob()} />);
    await screen.findByText("1 page");
    expect(pdf.getDocument).toHaveBeenCalledWith(expect.objectContaining({ isEvalSupported: false, maxImageSize: 16_000_000 }));
  });

  // Regression: each page was bounded alone, so 40 large pages at 200% could allocate gigabytes of canvas memory.
  it("keeps the total canvas size within one budget across all pages", async () => {
    pdf.pages = 40;
    const { FilePreview } = await import("./file-preview");
    const { container } = render(<FilePreview src="blob:b" name="b.pdf" type="application/pdf" blob={blob()} />);
    await screen.findByText("40 pages");
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    await waitFor(() => expect(container.querySelectorAll("canvas")).toHaveLength(40));
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
    const total = [...container.querySelectorAll("canvas")].reduce((sum, canvas) => sum + canvas.width * canvas.height, 0);
    expect(total).toBeLessThanOrEqual(64_000_000);
    pdf.pages = 1;
  });
});
