// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { FilePreviewDialog } from "./file-preview-dialog";

afterEach(cleanup);

describe("FilePreviewDialog", () => {
  it("renders title, auto-derived file type badge, metadata subtitle, and download callback", () => {
    const onDownload = vi.fn();
    render(
      <KitProvider motion={false}>
        <FilePreviewDialog
          isOpen
          onOpenChange={vi.fn()}
          title="Logo pack"
          name="logo.png"
          type="image/png"
          description="Approved assets"
          size={2048}
          src="https://example.com/logo.png"
          onDownload={onDownload}
        />
      </KitProvider>,
    );

    expect(screen.getByRole("dialog", { name: /Logo pack/ })).toBeInTheDocument();
    expect(screen.getByText("Image")).toBeInTheDocument();
    expect(screen.getByText("Approved assets · logo.png · 2.0 KB")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Download" }));
    expect(onDownload).toHaveBeenCalledOnce();
  });

  it("supports custom typeLabel and direct downloadHref", () => {
    render(
      <KitProvider motion={false}>
        <FilePreviewDialog
          isOpen
          onOpenChange={vi.fn()}
          title="Acme SLA"
          name="SLA-1.pdf"
          type="application/pdf"
          typeLabel="Signed PDF"
          downloadHref="/api/contracts/1/pdf"
          text=""
        />
      </KitProvider>,
    );

    expect(screen.getByText("Signed PDF")).toBeInTheDocument();
    // Without bytes to show, the body offers the download as well as the footer.
    const links = screen.getAllByRole("link", { name: "Download" });
    expect(links).toHaveLength(2);
    for (const link of links) expect(link).toHaveAttribute("href", "/api/contracts/1/pdf");
  });

  it("renders loading skeleton and error notice states", () => {
    const { rerender } = render(
      <KitProvider motion={false}>
        <FilePreviewDialog
          isOpen
          onOpenChange={vi.fn()}
          title="Report"
          name="report.pdf"
          type="application/pdf"
          status="loading"
        />
      </KitProvider>,
    );

    expect(screen.getByRole("status", { name: "Loading preview…" })).toBeInTheDocument();

    rerender(
      <KitProvider motion={false}>
        <FilePreviewDialog
          isOpen
          onOpenChange={vi.fn()}
          title="Report"
          name="report.pdf"
          type="application/pdf"
          status="error"
          errorMessage="File missing (404)."
        />
      </KitProvider>,
    );

    expect(screen.getByText("File missing (404).")).toBeInTheDocument();
  });

  it("renders structured metadata through DescriptionList without repeating name or size in the subtitle", () => {
    render(
      <KitProvider motion={false}>
        <FilePreviewDialog
          isOpen
          onOpenChange={vi.fn()}
          title="Contract"
          name="contract.pdf"
          type="application/pdf"
          description="Signed copy"
          size={2048}
          metadata={[
            { term: "Owner", details: "Acme Legal" },
            { term: "Expires", details: "2027-01-01" },
          ]}
          text=""
        />
      </KitProvider>,
    );

    const strip = document.querySelector<HTMLElement>(
      '[data-slot="file-preview-metadata"]',
    )!;
    expect(strip).not.toBeNull();
    const list = strip.querySelector("dl")!;
    expect(list.closest('[data-slot="description-list"]')).not.toBeNull();
    expect(within(list).getAllByRole("term").map((term) => term.textContent)).toEqual([
      "Owner",
      "Expires",
    ]);
    expect(within(list).getAllByRole("definition").map((detail) => detail.textContent)).toEqual([
      "Acme Legal",
      "2027-01-01",
    ]);

    const subtitle = document.querySelector('[data-slot="dialog-description"]')!;
    expect(subtitle).toHaveTextContent("Signed copy");
    expect(subtitle).not.toHaveTextContent("contract.pdf");
    expect(subtitle).not.toHaveTextContent("2.0 KB");
  });

  it("omits DialogDescription when metadata is provided without a description", () => {
    render(
      <KitProvider motion={false}>
        <FilePreviewDialog
          isOpen
          onOpenChange={vi.fn()}
          title="Contract"
          name="contract.pdf"
          size={2048}
          metadata={[{ term: "Owner", details: "Acme Legal" }]}
          text=""
        />
      </KitProvider>,
    );

    expect(document.querySelector('[data-slot="file-preview-metadata"]')).not.toBeNull();
    expect(document.querySelector('[data-slot="dialog-description"]')).toBeNull();
    expect(screen.getByRole("term")).toHaveTextContent("Owner");
    expect(screen.getByRole("definition")).toHaveTextContent("Acme Legal");
  });

  it("shows a descriptive fallback for unsupported file types", () => {
    render(
      <KitProvider motion={false}>
        <FilePreviewDialog
          isOpen
          onOpenChange={vi.fn()}
          title="Assets bundle"
          name="bundle.zip"
          type="application/zip"
          src="#"
          onDownload={vi.fn()}
        />
      </KitProvider>,
    );

    expect(screen.getByText("Assets bundle")).toBeInTheDocument();
    expect(screen.getByText("Archive")).toBeInTheDocument();
    expect(screen.getByText("Preview isn't available for Archive files")).toBeInTheDocument();
    expect(screen.getByText("Download the file to open it on your device.")).toBeInTheDocument();
  });

  it("keeps DialogBody non-scrolling so FilePreview owns the only scroll viewport", () => {
    render(
      <KitProvider motion={false}>
        <FilePreviewDialog
          isOpen
          onOpenChange={vi.fn()}
          title="Notes"
          name="notes.txt"
          type="text/plain"
          text="Hello"
        />
      </KitProvider>,
    );

    const dialog = document.querySelector<HTMLElement>('[data-slot="dialog"]')!;
    expect(dialog).not.toHaveClass("h-(--size-step-160)");
    expect(dialog).not.toHaveClass("max-h-full");

    const body = document.querySelector<HTMLElement>('[data-slot="dialog-body"]')!;
    expect(body).toHaveClass("overflow-hidden");
    expect(body).not.toHaveClass("overflow-y-auto");

    const preview = document.querySelector<HTMLElement>('[data-slot="file-preview"]')!;
    const wrapper = preview.parentElement!;
    expect(wrapper).toHaveClass("h-(--size-step-160)", "max-h-full", "min-h-0", "flex-1");
  });
});
