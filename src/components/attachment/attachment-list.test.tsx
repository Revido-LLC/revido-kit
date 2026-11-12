// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AttachmentList } from "./attachment-list";

afterEach(cleanup);
describe("AttachmentList", () => {
  it("passes the open action to each card", () => {
    const onOpen = vi.fn();
    const items = [{ id: "one", name: "notes.md", type: "text/markdown", size: 5 }];
    render(<AttachmentList items={items} variant="card" onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("button", { name: "Open notes.md" }));
    expect(onOpen).toHaveBeenCalledExactlyOnceWith(items[0]);
  });
  it("renders nothing for an empty list", () => {
    const { container } = render(<AttachmentList items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
  it("shows a wrapping list and passes item IDs to actions", () => {
    const onRemove = vi.fn();
    const items = [{ id: "one", name: "notes.txt", type: "text/plain", size: 5 }];
    const { container } = render(<AttachmentList items={items} onRemove={onRemove} aria-label="Files" />);
    expect(container.querySelector('[data-slot="attachment-list"]')).toHaveAttribute("aria-label", "Files");
    fireEvent.click(screen.getByRole("button", { name: "Remove notes.txt" }));
    expect(onRemove).toHaveBeenCalledExactlyOnceWith("one");
  });
});
