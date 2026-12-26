// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AttachmentPreview, type AttachmentPreviewContent } from "./attachment-preview";

afterEach(cleanup);
const item = { id: "one", name: "q4-notes.md", type: "text/markdown", size: 100 };
const base = { item, onOpenChange: vi.fn() };

describe("AttachmentPreview", () => {
  it("renders nothing while closed", () => {
    const { container } = render(<AttachmentPreview {...base} item={null} content={{ kind: "loading" }} />);
    expect(container).toBeEmptyDOMElement();
  });
  it.each([
    [{ kind: "image", src: "/image.png", alt: "Sketch" }, "img", "Sketch"],
    [{ kind: "pdf", src: "/file.pdf" }, "link", "Open in new tab"],
    [{ kind: "text", text: "plain file", format: "plain" }, "text", "plain file"],
    [{ kind: "loading" }, "status", "Loading preview"],
    [{ kind: "unavailable" }, "text", "Preview unavailable"],
    [{ kind: "error", message: "Cannot load" }, "text", "Cannot load"],
  ] as const)("renders %s", (content, role, name) => {
    render(<AttachmentPreview {...base} content={content as AttachmentPreviewContent} />);
    if (role === "text") expect(screen.getByText(name)).toBeInTheDocument();
    else expect(screen.getByRole(role, { name })).toBeInTheDocument();
    if (content.kind === "pdf") expect(document.querySelector("iframe")).toHaveAttribute("src", "/file.pdf");
    if (content.kind === "text") expect(screen.getByText("plain file").tagName).toBe("PRE");
  });
  it.each(["javascript:alert(1)", "data:text/html,<script>alert(1)</script>", "//evil.example/a.pdf"])("never frames a PDF source with an unsafe scheme: %s", (src) => {
    render(<AttachmentPreview {...base} content={{ kind: "pdf", src }} />);
    expect(document.querySelector("iframe")).toBeNull();
    expect(screen.getByText("Preview unavailable")).toBeInTheDocument();
  });
  it("frames same-origin, https and blob PDFs without sending a referrer", () => {
    for (const src of ["/file.pdf", "https://files.example/a.pdf", "blob:https://app.example/1"]) {
      const { unmount } = render(<AttachmentPreview {...base} content={{ kind: "pdf", src }} />);
      expect(document.querySelector("iframe")).toHaveAttribute("referrerpolicy", "no-referrer");
      unmount();
    }
  });
  it("renders Markdown as safe headings and shows the truncation note", () => {
    render(<AttachmentPreview {...base} content={{ kind: "text", text: "# Heading", format: "markdown", truncated: true }} />);
    expect(screen.getByRole("heading", { name: "Heading" })).toBeInTheDocument();
    expect(screen.getByText("Showing the first part of this file.")).toBeInTheDocument();
  });
  it("keeps raw HTML and unsafe Markdown links inert", () => {
    const { container } = render(<AttachmentPreview {...base} content={{ kind: "text", format: "markdown", text: '<script>alert("x")</script>\n\n[click](javascript:alert(1))' }} />);
    expect(container.querySelector("script")).toBeNull();
    expect(screen.getByText(/<script>/i)).toBeInTheDocument();
    expect(screen.getByText("click").closest("a")).toBeNull();
  });
  it("switches between table sheets", () => {
    render(<AttachmentPreview {...base} content={{ kind: "table", sheets: [{ name: "Sales", columns: ["Name"], rows: [["Ada"]] }, { name: "Costs", columns: ["Amount"], rows: [["42"]] }] }} />);
    expect(screen.getByRole("cell", { name: "Ada" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Costs" }));
    expect(screen.getByRole("cell", { name: "42" })).toBeInTheDocument();
  });
  it("offers download and closes from the button and Escape", async () => {
    const onOpenChange = vi.fn();
    render(<AttachmentPreview item={item} content={{ kind: "loading" }} onOpenChange={onOpenChange} downloadHref="/download" />);
    expect(screen.getByRole("dialog", { name: item.name })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Download" })).toHaveAttribute("href", "/download");
    expect(screen.getByRole("link", { name: "Download" })).toHaveAttribute("rel", "noopener noreferrer");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledTimes(2));
  });
  it("navigates with buttons and arrow keys", () => {
    const files = [{ id: "zero", name: "first.txt", type: "text/plain", size: 1 }, item, { id: "two", name: "last.txt", type: "text/plain", size: 1 }];
    const onNavigate = vi.fn();
    render(<AttachmentPreview {...base} content={{ kind: "loading" }} items={files} onNavigate={onNavigate} />);
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous file" }));
    fireEvent.click(screen.getByRole("button", { name: "Next file" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "ArrowLeft" });
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "ArrowRight" });
    expect(onNavigate.mock.calls.map(([file]) => file.id)).toEqual(["zero", "two", "zero", "two"]);
  });

  it("sizes short text to its content but gives PDFs a full frame", () => {
    const item = { id: "a", name: "notes.md", type: "text/markdown", size: 100 };
    const { rerender } = render(<AttachmentPreview item={item} content={{ kind: "text", text: "# Short" , format: "markdown" }} onOpenChange={() => {}} />);
    const dialog = () => document.querySelector('[role="dialog"]')!;
    const frame = () => document.querySelector('[data-slot="attachment-preview-frame"]')!;
    expect(dialog()).not.toHaveClass("max-h-(--size-step-160)", "h-(--size-step-160)");
    expect(frame().className).toContain("max-h-(--size-step-160)");
    expect(frame()).not.toHaveClass("h-(--size-step-160)");
    rerender(<AttachmentPreview item={{ ...item, name: "a.pdf", type: "application/pdf" }} content={{ kind: "pdf", src: "https://files.example/a.pdf" }} onOpenChange={() => {}} />);
    expect(frame()).toHaveClass("h-(--size-step-160)");
  });
});
