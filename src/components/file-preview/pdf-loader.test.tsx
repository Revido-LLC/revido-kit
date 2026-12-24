// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import type * as RealPdfjs from "pdfjs-dist";
import { FilePreview } from "./file-preview";
import { FilePreviewDialog } from "./file-preview-dialog";
import { setPdfLoader, type PdfLoader, type PdfModules } from "./pdf-loader";

const PDF = "application/pdf";
const created: Blob[] = [];
const live = new Set<string>();

function viewer(isEnabled: boolean | undefined) {
  Object.defineProperty(navigator, "pdfViewerEnabled", { value: isEnabled, configurable: true });
}
/** A pdf.js stand-in whose documents have `pages` pages. */
function fakeLoader(pages: number) {
  const destroy = vi.fn(async () => {});
  const getDocument = vi.fn(() => ({ promise: Promise.resolve({ numPages: pages, getPage: () => new Promise<never>(() => {}) }), destroy }));
  const load = vi.fn<PdfLoader>(async () => ({ pdfjs: { getDocument }, worker: {} }));
  return { load, getDocument, destroy };
}
const frame = () => document.querySelector("iframe");
const pdf = (text = "%PDF-1.7", type = PDF) => new Blob([text], { type });
const settle = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 10)); });

beforeEach(() => {
  created.length = 0;
  live.clear();
  viewer(true);
  let count = 0;
  URL.createObjectURL = vi.fn((blob: Blob) => { const url = `blob:kit/${++count}`; created.push(blob); live.add(url); return url; }) as typeof URL.createObjectURL;
  URL.revokeObjectURL = vi.fn((url: string) => { live.delete(url); });
});
afterEach(async () => { cleanup(); setPdfLoader(null); await settle(); });

describe("PDF without a loader", () => {
  it("shows the browser's viewer in a titled frame, with a way to open the whole file", async () => {
    render(<FilePreview src="blob:app" name="invoice.pdf" type={PDF} blob={pdf()} />);
    expect(await screen.findByTitle("invoice.pdf")).toBe(frame());
    expect(frame()!.getAttribute("src")).toBe("blob:kit/1");
    const link = screen.getByRole("link", { name: /Open in new tab/ });
    expect(link).toHaveAttribute("href", "blob:kit/1");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("types the frame's bytes as a PDF, whatever the file claims to be", async () => {
    const html = "<script>parent.stolen = 1</script>";
    render(<FilePreview src="blob:app" name="invoice.pdf" type="text/html" blob={pdf(html, "text/html")} />);
    await screen.findByTitle("invoice.pdf");
    expect(created).toHaveLength(1);
    expect(created[0]!.type).toBe(PDF);
    expect(created[0]!.size).toBe(html.length);
  });

  it.each(["https://files.example.com/a.pdf", "data:application/pdf;base64,JVBERi0=", "/api/a.pdf"])("never frames the src %s", async (src) => {
    const { rerender } = render(<FilePreview src={src} name="a.pdf" type={PDF} fallback={<span>Unavailable</span>} />);
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
    expect(frame()).toBeNull();
    rerender(<FilePreview src={src} name="a.pdf" type={PDF} blob={pdf()} fallback={<span>Unavailable</span>} />);
    await screen.findByTitle("a.pdf");
    expect(frame()!.getAttribute("src")).toMatch(/^blob:kit\//);
    expect(document.body.innerHTML).not.toContain(src);
  });

  it("revokes the URL when the file changes and when the preview closes", async () => {
    const { rerender, unmount } = render(<StrictMode><FilePreview src="a" name="a.pdf" blob={pdf("a")} /></StrictMode>);
    const first = await screen.findByTitle("a.pdf");
    expect(live.size).toBe(1);
    rerender(<StrictMode><FilePreview src="b" name="b.pdf" blob={pdf("b")} /></StrictMode>);
    const second = await screen.findByTitle("b.pdf");
    // A new frame: changing the src of an existing one adds a step to the app's Back button.
    expect(second).not.toBe(first);
    expect([...live]).toEqual([second.getAttribute("src")]);
    unmount();
    expect(live.size).toBe(0);
  });

  it.each([false, undefined])("offers the download where the browser has no viewer (%s)", (isEnabled) => {
    viewer(isEnabled);
    render(<FilePreviewDialog isOpen onOpenChange={() => {}} title="Invoice" name="invoice.pdf" type={PDF} src="blob:app" blob={pdf()} onDownload={() => {}} />);
    expect(screen.getByText("Preview isn't available for PDF files")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Download" })).toHaveLength(2);
    expect(frame()).toBeNull();
    expect(created).toHaveLength(0);
  });

  it("offers the download when the page's security policy blocks the frame", async () => {
    render(<FilePreview src="blob:app" name="a.pdf" blob={pdf()} fallback={<span>Unavailable</span>} />);
    await screen.findByTitle("a.pdf");
    const violation = (detail: object) => act(() => { document.dispatchEvent(Object.assign(new Event("securitypolicyviolation"), detail)); });
    violation({ effectiveDirective: "img-src", blockedURI: "blob", disposition: "enforce" });
    violation({ effectiveDirective: "frame-src", blockedURI: "https://ads.example.com", disposition: "enforce" });
    violation({ effectiveDirective: "frame-src", blockedURI: "blob", disposition: "report" });
    expect(frame()).not.toBeNull();
    violation({ effectiveDirective: "frame-src", blockedURI: "blob", disposition: "enforce" });
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
    expect(live.size).toBe(0);
  });
});

describe("setPdfLoader", () => {
  it("loads nothing until a PDF is shown, then uses the full viewer", async () => {
    const { load } = fakeLoader(3);
    setPdfLoader(load);
    const { rerender } = render(<FilePreview src="blob:t" name="a.txt" text="hello" />);
    await settle();
    expect(load).not.toHaveBeenCalled();
    rerender(<FilePreview src="blob:p" name="a.pdf" blob={pdf()} />);
    expect(await screen.findByText("3 pages")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Zoom in" })).toBeInTheDocument();
    expect(frame()).toBeNull();
    expect(created).toHaveLength(0);
  });

  it("upgrades a preview that is already open", async () => {
    render(<FilePreview src="blob:p" name="a.pdf" blob={pdf()} />);
    await screen.findByTitle("a.pdf");
    act(() => setPdfLoader(fakeLoader(2).load));
    expect(await screen.findByText("2 pages")).toBeInTheDocument();
    expect(frame()).toBeNull();
    expect(live.size).toBe(0);
  });

  it("recovers an open preview that could not be shown", async () => {
    viewer(false);
    render(<FilePreview src="blob:p" name="a.pdf" blob={pdf()} fallback={<span>Unavailable</span>} />);
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
    act(() => setPdfLoader(async () => { throw new Error("CHUNK_LOAD_FAILED"); }));
    await settle();
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
    act(() => setPdfLoader(fakeLoader(2).load));
    expect(await screen.findByText("2 pages")).toBeInTheDocument();
  });

  it("can be set twice without restarting an open PDF, and later previews use the latest", async () => {
    const [first, second] = [fakeLoader(2), fakeLoader(5)];
    setPdfLoader(first.load);
    setPdfLoader(first.load);
    render(<FilePreview src="blob:p" name="a.pdf" blob={pdf()} />);
    await screen.findByText("2 pages");
    act(() => setPdfLoader(second.load));
    await settle();
    expect(screen.getByText("2 pages")).toBeInTheDocument();
    expect(first.load).toHaveBeenCalledTimes(1);
    expect(first.destroy).not.toHaveBeenCalled();
    render(<FilePreview src="blob:q" name="b.pdf" blob={pdf()} />);
    expect(await screen.findByText("5 pages")).toBeInTheDocument();
  });

  it("uses the new loader when it replaces one that is still loading and then fails", async () => {
    let fail!: () => void;
    setPdfLoader(() => new Promise((_, reject) => { fail = () => reject(new Error("CHUNK_LOAD_FAILED")); }));
    render(<FilePreview src="blob:p" name="a.pdf" blob={pdf()} fallback={<span>Unavailable</span>} />);
    await settle();
    act(() => setPdfLoader(fakeLoader(4).load));
    fail();
    expect(await screen.findByText("4 pages")).toBeInTheDocument();
  });

  it("treats a loader that throws at once like one that rejects", async () => {
    setPdfLoader(() => { throw new Error("no module"); });
    render(<FilePreview src="blob:p" name="a.pdf" blob={pdf()} fallback={<span>Unavailable</span>} />);
    expect(await screen.findByText("Unavailable")).toBeInTheDocument();
  });

  it("does not warn when an app sets it while rendering", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { load } = fakeLoader(2);
    function App({ isReady }: { isReady: boolean }) {
      if (isReady) setPdfLoader(load);
      return <FilePreview src="blob:p" name="a.pdf" blob={blob} />;
    }
    const blob = pdf();
    const { rerender } = render(<App isReady={false} />);
    rerender(<App isReady />);
    expect(await screen.findByText("2 pages")).toBeInTheDocument();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it.each([true, false])("renders the same HTML on the server and hydrates without a mismatch (loader on the server: %s)", async (onServer) => {
    const { load } = fakeLoader(2);
    const app = <FilePreview src="blob:p" name="a.pdf" blob={pdf()} />;
    const withoutLoader = renderToString(app);
    if (onServer) setPdfLoader(load);
    const html = renderToString(app);
    expect(html).toBe(withoutLoader);
    expect(html).not.toContain("<iframe");
    expect(load).not.toHaveBeenCalled();
    expect(created).toHaveLength(0);

    setPdfLoader(load);
    const host = document.body.appendChild(document.createElement("div"));
    host.innerHTML = html;
    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(host, app, { onRecoverableError }));
    await waitFor(() => expect(host).toHaveTextContent("2 pages"));
    expect(onRecoverableError).not.toHaveBeenCalled();
    act(() => root.unmount());
    host.remove();
  });

  it("accepts the real pdf.js module without a cast", () => {
    expectTypeOf<{ pdfjs: typeof RealPdfjs; worker: unknown }>().toExtend<PdfModules>();
  });
});
