// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { Tooltip } from "./tooltip";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Tooltip", () => {
  // First: tooltips share a global warm-up state, so an earlier open would skip the delay.
  it("waits 500ms on hover before opening", () => {
    vi.useFakeTimers();
    render(
      <Tooltip content="Archive">
        <Button>Archive item</Button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Archive item" });
    fireEvent.pointerMove(button, { pointerType: "mouse" });
    fireEvent.pointerEnter(button, { pointerType: "mouse" });
    fireEvent.mouseEnter(button);
    act(() => vi.advanceTimersByTime(400));
    expect(screen.queryByRole("tooltip")).toBeNull();
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });

  it("renders a tooltip on the popover layer with shortcut keys", () => {
    render(
      <Tooltip content="Search" shortcut={["⌘", "K"]} defaultOpen>
        <Button size="icon" aria-label="Search">
          S
        </Button>
      </Tooltip>,
    );
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("Search⌘K");
    expect(tooltip.className).toContain("z-popover");
    // react-aria's inline z-index is dropped so the Kit tier applies.
    expect(tooltip.style.zIndex).toBe("");
    expect(tooltip.className).toContain("bg-foreground");
    expect(tooltip.querySelector('[data-slot="tooltip-shortcut"]')?.children).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Search" })).toHaveAttribute("aria-describedby", tooltip.id);
  });

  it("opens on keyboard focus and closes on Escape", () => {
    render(
      <Tooltip content="Archive">
        <Button>Archive item</Button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "Archive item" });
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => button.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Archive");
    fireEvent.keyDown(button, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
