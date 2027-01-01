// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmptyState } from "./empty-state";

afterEach(cleanup);

describe("EmptyState", () => {
  it("renders a registered icon name as a decorative glyph", () => {
    const { container } = render(<EmptyState icon="inbox" title="No deals" />);
    expect(container.querySelector("svg")).toHaveClass("lucide-inbox");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("heading", { name: "No deals" })).toBeInTheDocument();
  });
  it("renders icon, title, description and fires the action", () => {
    const onAction = vi.fn();
    render(
      <EmptyState
        icon={Inbox}
        title="No deals yet"
        description="Create a deal to start tracking your pipeline."
        actionLabel="New deal"
        onAction={onAction}
      />,
    );
    expect(screen.getByText("No deals yet")).toBeTruthy();
    expect(screen.getByText("Create a deal to start tracking your pipeline.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "New deal" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("omits the action when onAction is missing", () => {
    render(<EmptyState icon={Inbox} title="Empty" description="Nothing here." actionLabel="Add" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("stacks a compact state with a centered icon tile and tight section padding", () => {
    const { container } = render(
      <EmptyState icon={Inbox} title="Empty" description="Nothing here." density="compact" />,
    );
    expect(container.querySelector("[data-slot=empty-state]")?.getAttribute("data-density")).toBe("compact");
    expect(container.querySelector("[data-slot=empty-state]")).toHaveClass("flex-col", "items-center", "text-center", "py-4");
    expect(container.querySelector("[data-slot=empty-state]")).not.toHaveClass("flex-row", "py-16");
    expect(container.querySelector("svg")?.parentElement).toHaveClass("size-(--size-step-9)");
  });

  it("renders inline emptiness as a muted line without the icon tile", () => {
    const { container } = render(<EmptyState icon={Inbox} title="No dependencies" density="inline" />);
    const state = container.querySelector('[data-slot="empty-state"]')!;
    expect(state).toHaveAttribute("data-density", "inline");
    expect(state).toHaveTextContent("No dependencies");
    expect(state.querySelector("svg")).toBeNull();
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.getByText("No dependencies")).toHaveClass("text-xs", "text-foreground-tertiary");
    expect(state).not.toHaveClass("py-4", "py-16", "text-center");
  });

  it("supports an inline ghost action and still explains blocked creation", () => {
    const onAction = vi.fn();
    render(<EmptyState icon={Inbox} title="No links" density="inline" actionLabel="Add link" onAction={onAction} isActionDisabled actionDisabledReason="Only editors can add links" />);
    const action = screen.getByRole("button", { name: "Add link" });
    expect(action).toHaveAttribute("data-variant", "ghost");
    expect(action).toHaveAccessibleDescription("Only editors can add links");
    fireEvent.click(action);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("uses a quiet button and no empty paragraph for a one-line compact state", () => {
    const { container } = render(<EmptyState icon={Inbox} title="No links yet" density="compact" actionLabel="Add link" onAction={vi.fn()} actionVariant="secondary" />);
    expect(container.querySelector("p")).toBeNull();
    expect(screen.getByRole("button", { name: "Add link" })).toHaveAttribute("data-variant", "secondary");
  });

  it("explains a disabled action without invoking it", () => {
    const onAction = vi.fn();
    render(<EmptyState icon={Inbox} title="No evidence yet" density="compact" actionLabel="Add evidence" onAction={onAction} isActionDisabled actionDisabledReason="Only QA can add evidence" />);
    const action = screen.getByRole("button", { name: "Add evidence" });
    expect(action).toHaveAttribute("aria-disabled", "true");
    expect(action).toHaveAccessibleDescription("Only QA can add evidence");
    expect(action).not.toBeDisabled();
    fireEvent.click(action);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("takes the level of its heading, and is an h3 without one", () => {
    const { rerender } = render(<EmptyState icon={Inbox} title="No deals" description={null} />);
    expect(screen.getByRole("heading", { level: 3, name: "No deals" })).toBeInTheDocument();
    rerender(<EmptyState icon={Inbox} title="No deals" description={null} headingLevel={2} />);
    expect(screen.getByRole("heading", { level: 2, name: "No deals" })).toBeInTheDocument();
  });

  it("shows your own action in place of the built-in button", () => {
    render(<EmptyState icon={Inbox} title="No deals" description={null} actionLabel="New deal" onAction={() => {}} action={<a href="/import">Import deals</a>} />);
    expect(screen.getByRole("link", { name: "Import deals" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
