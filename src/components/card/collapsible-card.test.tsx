// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CollapsibleCard } from "./collapsible-card";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("CollapsibleCard", () => {
  it("renders expanded by default with title, description, and body", () => {
    render(
      <CollapsibleCard title="Billing summary" description="Current cycle">
        <p>Invoice details</p>
      </CollapsibleCard>,
    );

    expect(screen.getByText("Billing summary")).toBeInTheDocument();
    expect(screen.getByText("Current cycle")).toBeInTheDocument();
    expect(screen.getByText("Invoice details")).toBeInTheDocument();

    const toggle = screen.getByRole("button", { name: "Hide details" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAttribute("aria-controls");
    const panelId = toggle.getAttribute("aria-controls")!;
    expect(document.getElementById(panelId)).toHaveTextContent("Invoice details");
  });

  it("collapses and unmounts body content on toggle click", () => {
    render(
      <CollapsibleCard title="Invoice lines">
        <button type="button">Edit line</button>
      </CollapsibleCard>,
    );

    expect(screen.getByRole("button", { name: "Edit line" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Hide details" }));

    expect(screen.queryByRole("button", { name: "Edit line" })).not.toBeInTheDocument();
    const expandBtn = screen.getByRole("button", { name: "Show details" });
    expect(expandBtn).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(expandBtn);
    expect(screen.getByRole("button", { name: "Edit line" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hide details" })).toHaveAttribute("aria-expanded", "true");
  });

  it("supports defaultExpanded={false}", () => {
    render(
      <CollapsibleCard title="Archived items" defaultExpanded={false}>
        <p>Hidden body</p>
      </CollapsibleCard>,
    );

    expect(screen.queryByText("Hidden body")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show details" })).toHaveAttribute("aria-expanded", "false");
  });

  it("supports controlled isExpanded and onExpandedChange", () => {
    const onExpandedChange = vi.fn();
    const { rerender } = render(
      <CollapsibleCard title="Controlled" isExpanded={false} onExpandedChange={onExpandedChange}>
        <p>Controlled body</p>
      </CollapsibleCard>,
    );

    expect(screen.queryByText("Controlled body")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show details" }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    // Still collapsed until parent updates prop
    expect(screen.queryByText("Controlled body")).not.toBeInTheDocument();

    rerender(
      <CollapsibleCard title="Controlled" isExpanded={true} onExpandedChange={onExpandedChange}>
        <p>Controlled body</p>
      </CollapsibleCard>,
    );
    expect(screen.getByText("Controlled body")).toBeInTheDocument();
  });

  it("persists expanded state in localStorage under kit:card:<key>", () => {
    const { unmount } = render(
      <CollapsibleCard title="Persistent" persistenceKey="billing-panel">
        <p>Persistent body</p>
      </CollapsibleCard>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Hide details" }));
    expect(window.localStorage.getItem("kit:card:billing-panel")).toBe("false");
    unmount();

    render(
      <CollapsibleCard title="Persistent" persistenceKey="billing-panel">
        <p>Persistent body</p>
      </CollapsibleCard>,
    );
    expect(screen.queryByText("Persistent body")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show details" })).toHaveAttribute("aria-expanded", "false");
  });

  it("handles localStorage access errors gracefully", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });

    render(
      <CollapsibleCard title="Private mode" persistenceKey="private-key">
        <p>Still works</p>
      </CollapsibleCard>,
    );

    expect(screen.getByText("Still works")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hide details" }));
    expect(screen.queryByText("Still works")).not.toBeInTheDocument();
  });

  it("renders summary beside the trailing chevron, which stays alone in CardAction", () => {
    const { container } = render(
      <CollapsibleCard title="Onboarding" summary={<span>3 of 5 done</span>}>
        <p>Steps</p>
      </CollapsibleCard>,
    );
    const action = container.querySelector<HTMLElement>('[data-slot="card-action"]')!;
    expect(within(action).getByRole("button", { name: "Hide details" })).toBeInTheDocument();
    // Two parts in the action slot move below the title together in a narrow card.
    expect(action).not.toHaveTextContent("3 of 5 done");
    expect(container.querySelector('[data-slot="collapsible-card-summary"]')).toHaveTextContent("3 of 5 done");
  });

  it("renders divider when divided is true (default) and omits when divided is false", () => {
    const { container, rerender } = render(
      <CollapsibleCard title="Divided">
        <p>Body</p>
      </CollapsibleCard>,
    );

    const content = container.querySelector('[data-slot="card-content"]') as HTMLElement;
    expect(content.className).toContain("border-t");
    expect(content.className).toContain("border-border-subtle");

    rerender(
      <CollapsibleCard title="Undivided" divided={false}>
        <p>Body</p>
      </CollapsibleCard>,
    );

    const undividedContent = container.querySelector('[data-slot="card-content"]') as HTMLElement;
    expect(undividedContent.className).not.toContain("border-t");
  });

  it("forwards titleSize and custom expand/collapse labels", () => {
    const { container } = render(
      <CollapsibleCard
        title="Section"
        titleSize="large"
        expandLabel="Open section"
        collapseLabel="Close section"
      >
        <p>Details</p>
      </CollapsibleCard>,
    );

    expect(container.querySelector('[data-slot="card-title"]')).toHaveAttribute("data-size", "large");
    fireEvent.click(screen.getByRole("button", { name: "Close section" }));
    expect(screen.getByRole("button", { name: "Open section" })).toBeInTheDocument();
  });
});
