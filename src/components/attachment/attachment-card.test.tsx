// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AttachmentCard } from "./attachment-card";

afterEach(cleanup);

describe("AttachmentCard", () => {
  it("opens a file through a named button only when onOpen is given", () => {
    const item = { id: "one", name: "q4-notes.md", type: "text/markdown", size: 100, href: "/notes.md" };
    const onOpen = vi.fn();
    const { rerender } = render(<AttachmentCard item={item} onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("button", { name: "Open q4-notes.md" }));
    expect(onOpen).toHaveBeenCalledExactlyOnceWith(item);
    rerender(<AttachmentCard item={{ ...item, href: undefined }} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("tints the square per kind of file only at the large size", () => {
    const item = { id: "one", name: "offer.pdf", type: "application/pdf", size: 100 };
    const { container, rerender } = render(<AttachmentCard item={item} />);
    const tile = () => container.querySelector('[data-slot="attachment-card"] > [aria-hidden]')!.className;
    expect(tile()).toContain("bg-muted");
    rerender(<AttachmentCard item={item} size="lg" />);
    expect(tile()).toContain("bg-badge-category-3");
    rerender(<AttachmentCard item={{ ...item, name: "notes.md", type: "text/markdown" }} size="lg" />);
    expect(tile()).toContain("bg-muted");
  });

  it("falls back to the file card when a thumbnail fails", () => {
    const { container } = render(<AttachmentCard item={{ id: "photo", name: "broken.png", type: "image/png", size: 5, previewUrl: "/broken.png" }} />);
    fireEvent.error(screen.getByRole("img", { name: "broken.png" }));
    expect(container.querySelector('[data-slot="attachment-thumbnail"]')).toBeNull();
    expect(container.querySelector('[data-slot="attachment-detail"]')).toHaveTextContent("Image · 5 B");
  });
  it("preserves the extension in a middle-truncated name and shows type and size", () => {
    const { container } = render(<AttachmentCard item={{ id: "one", name: "very-long-name-for-a-document-name.md", type: "text/markdown", size: 100 }} />);
    const card = container.querySelector('[data-slot="attachment-card"]')!;
    expect(card.querySelector('[data-slot="attachment-name"]')).toHaveAttribute("title", "very-long-name-for-a-document-name.md");
    expect(card.querySelector('[data-slot="attachment-name"]')?.textContent).toMatch(/^very-long.*….*\.md$/);
    expect(card.querySelector('[data-slot="attachment-detail"]')).toHaveTextContent("MD · 100 B");
    expect(screen.getByRole("text", { name: "very-long-name-for-a-document-name.md, MD, 100 B" })).toBeInTheDocument();
  });

  it("opens a linked file in a new tab with a complete accessible name", () => {
    render(<AttachmentCard item={{ id: "one", name: "report.pdf", type: "application/pdf", size: 1024, href: "/report.pdf" }} />);
    expect(screen.getByRole("link", { name: "report.pdf, PDF, 1 KB" })).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: "report.pdf, PDF, 1 KB" })).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("renders a preview URL as a named image thumbnail", () => {
    const { container } = render(<AttachmentCard item={{ id: "photo", name: "sketch.png", type: "image/png", size: 2048, previewUrl: "/sketch.png" }} />);
    expect(screen.getByRole("img", { name: "sketch.png" })).toHaveAttribute("src", "/sketch.png");
    expect(container.querySelector('[data-slot="attachment-thumbnail"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="attachment-detail"]')).toBeNull();
  });
});
