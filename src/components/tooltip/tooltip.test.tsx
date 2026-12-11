// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import NextLink from "next/link";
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

  it("renders a tooltip on the highest layer with shortcut keys", () => {
    render(
      <Tooltip content="Search" shortcut={["⌘", "K"]} defaultOpen>
        <Button size="icon" aria-label="Search">
          S
        </Button>
      </Tooltip>,
    );
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("Search⌘K");
    expect(tooltip.className).toContain("z-tooltip");
    // react-aria's inline z-index is dropped so the Kit tier applies.
    expect(tooltip.style.zIndex).toBe("");
    expect(tooltip.className).toContain("bg-popover");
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
  it("makes clipped text keyboard-focusable without turning it into an action", () => {
    render(<Tooltip content="Complete document title"><span>Clipped title</span></Tooltip>);
    const trigger = screen.getByText("Clipped title");
    expect(trigger).toHaveAttribute("tabindex", "0");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => trigger.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Complete document title");
    expect(trigger).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
  });

  it("wires native/router-style link triggers while preserving href and navigation semantics", () => {
    render(<Tooltip content="Open the draft"><NextLink href="/draft" prefetch={false}>Draft</NextLink></Tooltip>);
    const link = screen.getByRole("link", { name: "Draft" });
    expect(link).toHaveAttribute("href", "/draft");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => link.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Open the draft");
  });

  // A Tooltip injects hover, focus, keyboard, tabIndex and ref props into its single child. Every Button form must
  // hand them to the element it renders, or the tooltip never shows (and React Aria warns the child isn't focusable).
  describe("around a Button", () => {
    const FORMS = {
      "button with onPress": <Button aria-label="Open PDF" onPress={() => {}}>PDF</Button>,
      "router link (href)": <Button aria-label="Open PDF" href="/x">PDF</Button>,
      "document link (href + reloadDocument)": <Button aria-label="Open PDF" href="/x" reloadDocument target="_blank">PDF</Button>,
      "asChild anchor": <Button aria-label="Open PDF" asChild><a href="/x">PDF</a></Button>,
    } as const;

    it.each(Object.entries(FORMS))("shows on keyboard focus and hover for a %s, without a Focusable warning", (_name, trigger) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      vi.useFakeTimers();
      render(<Tooltip content="Open PDF">{trigger}</Tooltip>);
      const control = screen.getByLabelText("Open PDF");
      expect(control).toHaveAttribute("tabindex");
      // Hover (the delay applies), then leave.
      fireEvent.pointerMove(control, { pointerType: "mouse" });
      fireEvent.pointerEnter(control, { pointerType: "mouse" });
      fireEvent.mouseEnter(control);
      act(() => vi.advanceTimersByTime(700));
      expect(screen.getByRole("tooltip")).toHaveTextContent("Open PDF");
      expect(control).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
      fireEvent.pointerLeave(control, { pointerType: "mouse" });
      fireEvent.mouseLeave(control);
      act(() => vi.advanceTimersByTime(100));
      expect(screen.queryByRole("tooltip")).toBeNull();
      // Keyboard focus opens immediately.
      fireEvent.keyDown(document.body, { key: "Tab" });
      act(() => control.focus());
      expect(screen.getByRole("tooltip")).toHaveTextContent("Open PDF");
      fireEvent.keyDown(control, { key: "Escape" });
      expect(screen.queryByRole("tooltip")).toBeNull();
      const focusableWarnings = [...warn.mock.calls, ...error.mock.calls].filter((call) => String(call[0]).includes("Focusable"));
      expect(focusableWarnings).toEqual([]);
      warn.mockRestore();
      error.mockRestore();
    });

    it("keeps a link Button's own press feedback and navigation attributes when the tooltip wires it", () => {
      render(<Tooltip content="Open PDF"><Button aria-label="Open PDF" href="/x" reloadDocument target="_blank" rel="nofollow">PDF</Button></Tooltip>);
      const link = screen.getByRole("link", { name: /Open PDF/ });
      expect(link).toHaveAttribute("href", "/x");
      expect(link).toHaveAttribute("target", "_blank");
      expect(link.getAttribute("rel")).toBe("nofollow noopener noreferrer");
      fireEvent.pointerDown(link, { button: 0 });
      expect(link).toHaveAttribute("data-pressed", "true");
    });
  });
});
