// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommentVisibilityBadge } from "./comment-visibility-badge";
afterEach(cleanup);
describe("CommentVisibilityBadge", () => {
  it("uses identical locked warning visuals for static and interactive internal comments", () => {
    const onPress = vi.fn();
    const { container } = render(<><CommentVisibilityBadge isInternal onPress={onPress} /><CommentVisibilityBadge isInternal inherited /></>);
    const badges = container.querySelectorAll('[data-slot="comment-visibility-badge"]');
    expect(badges).toHaveLength(2);
    for (const badge of badges) {
      expect(badge).toHaveClass("h-(--size-step-5)", "text-2xs", "bg-warning-subtle", "text-warning");
      expect(badge.querySelector('.lucide-lock')).toBeInTheDocument();
      expect(badge).not.toHaveClass("aria-pressed:bg-background-active");
    }
    const toggle = screen.getByRole("button", { name: "Internal" });
    expect(toggle).toHaveAccessibleDescription("Internal — click to share with the client");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(toggle);
    expect(onPress).toHaveBeenCalledOnce();
    expect(badges[1]).toHaveAttribute("title", "Internal because the parent comment is internal");
  });
  it("does not offer a toggle for an inherited reply", () => {
    render(<CommentVisibilityBadge isInternal inherited onPress={vi.fn()} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("shows nothing for client-visible static comments", () => {
    const { container } = render(<CommentVisibilityBadge isInternal={false} />);
    expect(container).toBeEmptyDOMElement();
  });
  it("keeps sharing reversible for the author and blocks a busy toggle", () => {
    const onPress = vi.fn();
    const { rerender } = render(<CommentVisibilityBadge isInternal={false} onPress={onPress} />);
    fireEvent.click(screen.getByRole("button", { name: "Shared" }));
    expect(onPress).toHaveBeenCalledOnce();
    rerender(<CommentVisibilityBadge isInternal onPress={onPress} isDisabled />);
    fireEvent.click(screen.getByRole("button", { name: "Internal" }));
    expect(onPress).toHaveBeenCalledOnce();
  });
});
