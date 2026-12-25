// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AttachmentChip } from "./attachment-chip";

afterEach(cleanup);
const item = { id: "file-1", name: "quarterly-financial-report-final.pdf", type: "application/pdf", size: 12 * 1024 };

describe("AttachmentChip", () => {
  it("opens from the name while retry and remove stay independent", () => {
    const onOpen = vi.fn();
    const onRetry = vi.fn();
    const onRemove = vi.fn();
    render(<AttachmentChip item={{ ...item, status: "error", error: "Failed" }} onOpen={onOpen} onRetry={onRetry} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: `Retry ${item.name}` }));
    fireEvent.click(screen.getByRole("button", { name: `Remove ${item.name}` }));
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: `Open ${item.name}` }));
    expect(onOpen).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: item.id }));
  });
  it("shows a small image thumbnail in place of the icon", () => {
    render(<AttachmentChip item={{ ...item, name: "photo.png", type: "image/png", previewUrl: "/photo.png" }} />);
    expect(screen.getByRole("img", { name: "photo.png" })).toHaveAttribute("src", "/photo.png");
  });
  it("shows a ready file, middle-truncated name, size, and full-name tooltip target", () => {
    const { container } = render(<AttachmentChip item={item} />);
    const chip = container.querySelector('[data-slot="attachment-chip"]');
    expect(chip).toHaveTextContent("12 KB");
    expect(chip).toHaveTextContent(/quarterly.*….*\.pdf/);
    expect(chip?.querySelector('[data-slot="attachment-name"]')).toHaveAttribute("title", item.name);
    expect(chip?.querySelector('[data-slot="file-tile"]')).toHaveClass("size-(--size-step-9)", "bg-badge-danger", "text-destructive");
  });
  it("announces uploading progress", () => {
    render(<AttachmentChip item={{ ...item, status: "uploading", progress: 42 }} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "42");
    expect(screen.getByRole("progressbar")).toHaveAccessibleName(item.name);
    expect(screen.getByText("42%")).toBeInTheDocument();
  });
  it("shows an error and retries when possible", () => {
    const onRetry = vi.fn();
    const { container } = render(<AttachmentChip item={{ ...item, status: "error", error: "Upload failed" }} onRetry={onRetry} />);
    expect(container.querySelector('[data-slot="attachment-chip"]')).toHaveClass("border-destructive");
    expect(screen.getByRole("button", { name: `Retry ${item.name}` })).toHaveAccessibleDescription("Upload failed");
    fireEvent.click(screen.getByRole("button", { name: `Retry ${item.name}` }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
  it("removes a file with a translated label", () => {
    const onRemove = vi.fn();
    render(<AttachmentChip item={item} onRemove={onRemove} removeLabel="Hiq skedarin" />);
    fireEvent.click(screen.getByRole("button", { name: "Hiq skedarin" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });
  it("links a sent file without edit controls", () => {
    render(<AttachmentChip item={{ ...item, href: "/download/file-1" }} />);
    expect(screen.getByRole("link", { name: item.name })).toHaveAttribute("href", "/download/file-1");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
