// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MessagePreview } from "./message-preview";
afterEach(cleanup);
it("keeps supporting content outside the clamped prose and separates opening from sending", () => {
 const open = vi.fn(), send = vi.fn();
 const { container } = render(<MessagePreview density="compact" text={"Long reply ".repeat(50)} supporting="Service: € 208.00" onOpen={open} openLabel="Edit reply" actions={<button onClick={send}>Send</button>} />);
 expect(container.querySelector('[data-slot="message-preview-text"]')).toHaveClass("line-clamp-3");
 expect(screen.getByText("Service: € 208.00")).not.toHaveClass("line-clamp-3");
 fireEvent.click(screen.getByRole("button", {name:"Edit reply"})); expect(open).toHaveBeenCalledOnce(); expect(send).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole("button",{name:"Send"})); expect(send).toHaveBeenCalledOnce(); expect(open).toHaveBeenCalledOnce();
});
it("renders consumer-owned pending/error states and never invents actions", () => {
 render(<MessagePreview text="" heading={<span role="status">Writing</span>} notice={<span role="alert">Try again</span>} />);
 expect(screen.getByRole("status")).toHaveTextContent("Writing"); expect(screen.getByRole("alert")).toHaveTextContent("Try again"); expect(screen.queryByRole("button")).toBeNull();
});
it("says it was not sent until the app gives its own heading", () => {
 const {rerender}=render(<MessagePreview text="Reply" />); expect(screen.getByText("Not sent")).toBeVisible();
 rerender(<MessagePreview text="Reply" heading="Reply ready" />); expect(screen.queryByText("Not sent")).toBeNull();
});
it("blocks opening when disabled, preserves literal untrusted text, and uses semantic tone", () => {
 const open=vi.fn(); const {container}=render(<MessagePreview text="<script>alert(1)</script>" tone="success" isDisabled onOpen={open} openLabel="Edit" />);
 fireEvent.click(screen.getByRole("button",{name:"Edit"})); expect(open).not.toHaveBeenCalled(); expect(container.querySelector("script")).toBeNull(); expect(container.querySelector('[data-bubble="draft"]')).toHaveAttribute("data-tone","success");
});
