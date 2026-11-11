// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AttachmentChip } from "./attachment-chip";

afterEach(cleanup);
const item = { id: "file-1", name: "quarterly-financial-report-final.pdf", type: "application/pdf", size: 12 * 1024 };

describe("AttachmentChip", () => {
  it("shows a ready file, middle-truncated name, size, and full-name tooltip target", () => {
    const { container } = render(<AttachmentChip item={item} />);
    const chip = container.querySelector('[data-slot="attachment-chip"]');
    expect(chip).toHaveTextContent("12 KB");
    expect(chip).toHaveTextContent(/quarterly.*….*\.pdf/);
    expect(chip?.querySelector('[data-slot="attachment-name"]')).toHaveAttribute("title", item.name);
    expect(chip?.querySelector("svg")).toHaveClass("text-foreground-tertiary");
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
    expect(container.querySelector('[data-slot="attachment-chip"]')).toHaveClass("border-danger");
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
