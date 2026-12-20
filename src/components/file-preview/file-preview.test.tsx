// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { FilePreview, filePreviewKind, filePreviewTypeLabel } from "./file-preview";

afterEach(cleanup);

describe("filePreviewKind", () => {
  it("classifies by media type, then extension", () => {
    expect(filePreviewKind("application/pdf", "x.bin")).toBe("pdf");
    expect(filePreviewKind(undefined, "TransferAdvice.PDF")).toBe("pdf");
    expect(filePreviewKind("image/jpeg; charset=binary", "a")).toBe("image");
    expect(filePreviewKind("audio/ogg", "voice")).toBe("audio");
    expect(filePreviewKind("video/mp4", "clip")).toBe("video");
    expect(filePreviewKind("application/json", "a")).toBe("text");
    expect(filePreviewKind("application/zip", "a.zip")).toBe("none");
  });
});

describe("filePreviewTypeLabel", () => {
  it("returns readable type labels from MIME type or extension", () => {
    expect(filePreviewTypeLabel("application/pdf", "doc.bin")).toBe("PDF");
    expect(filePreviewTypeLabel("image/png", "photo.png")).toBe("Image");
    expect(filePreviewTypeLabel("text/csv", "budget.csv")).toBe("Spreadsheet");
    expect(filePreviewTypeLabel("application/zip", "bundle.zip")).toBe("Archive");
    expect(filePreviewTypeLabel("text/plain", "notes.txt")).toBe("Document");
    expect(filePreviewTypeLabel(undefined, "readme")).toBe("File");
  });
});

describe("FilePreview", () => {
  it("renders a unified bordered frame around the preview surface", () => {
    const { container } = render(<FilePreview src="blob:x" name="photo.jpg" type="image/jpeg" />);
    const root = container.querySelector('[data-slot="file-preview"]');
    expect(root).toHaveClass("border", "border-border", "rounded-card", "bg-background-sunken");
  });
  it("fits an image and toggles zoom on press", () => {
    render(<FilePreview src="blob:x" name="photo.jpg" type="image/jpeg" />);
    const toggle = screen.getByRole("button", { name: "Zoom in" });
    expect(screen.getByRole("img", { name: "photo.jpg" })).toHaveClass("object-contain");
    // Regression: the fit box had no definite height, so a large image overflowed and the preview scrolled.
    expect(toggle).toHaveClass("h-full", "w-full");
    expect(toggle).toHaveClass("hover:opacity-95", "active:opacity-85", "transition-opacity");
    expect(toggle.parentElement).toHaveClass("overflow-hidden");
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Fit to view" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img", { name: "photo.jpg" })).toHaveClass("max-w-none");
  });

  it("shows preloaded text without fetching and the fallback for unsupported or failed files", () => {
    const { rerender } = render(<FilePreview src="blob:t" name="a.txt" type="text/plain" text="hello" />);
    expect(screen.getByLabelText("a.txt")).toHaveTextContent("hello");
    rerender(<FilePreview src="blob:z" name="a.zip" fallback={<span>Download it</span>} />);
    expect(screen.getByText("Download it")).toBeInTheDocument();
    rerender(<FilePreview src="blob:i" name="b.png" fallback={<span>Unavailable</span>} />);
    fireEvent.error(screen.getByRole("img", { name: "b.png" }));
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
  });

  it("localizes controls through KitProvider messages", () => {
    render(<KitProvider motion={false} locale="nl-NL" messages={{ "Zoom in": "Inzoomen" }}><FilePreview src="blob:x" name="p.png" type="image/png" /></KitProvider>);
    expect(screen.getByRole("button", { name: "Inzoomen" })).toBeInTheDocument();
  });
});
