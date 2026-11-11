// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AttachmentCard } from "./attachment-card";

afterEach(cleanup);

describe("AttachmentCard", () => {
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
