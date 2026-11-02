// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProgressPill } from "./progress-pill";

afterEach(cleanup);

describe("ProgressPill", () => {
  it("shares a descriptive value with assistive technology and its visible label", () => {
    render(<ProgressPill value={11} valueText="11% of items" variant="ghost" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "11% of items");
    expect(screen.getByText("11% of items")).toBeInTheDocument();
  });
  it("exposes React Aria focus visibility for the keyboard tooltip trigger", () => {
    render(<ProgressPill value={42} tooltip />);
    const bar = screen.getByRole("progressbar");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => bar.focus());
    expect(bar).toHaveAttribute("data-focus-visible", "true");
    expect(screen.getByRole("tooltip")).toHaveTextContent("42%");
    act(() => bar.blur());
    expect(bar).not.toHaveAttribute("data-focus-visible");
  });
  it("automatically reveals descriptive valueText on focus and can opt out", () => {
    const { rerender } = render(<ProgressPill value={42} valueText="42% of planned SP complete" />);
    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("tabindex", "0");
    fireEvent.focus(bar);
    expect(screen.getByRole("tooltip")).toHaveTextContent("42% of planned SP complete");
    rerender(<ProgressPill value={42} valueText="42% of planned SP complete" tooltip={false} />);
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("tabindex");
  });

  it("does not add a tooltip for valueText that is just the visible percentage", () => {
    render(<ProgressPill value={42} valueText="42%" />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("tabindex");
  });
  it("can explicitly show a tooltip for the default percentage", () => {
    render(<ProgressPill value={42} tooltip />);
    fireEvent.focus(screen.getByRole("progressbar"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("42%");
  });
  it("uses a chip-less ghost track when composed inside a rail value", () => {
    render(<ProgressPill value={11} variant="ghost" />);
    expect(screen.getByRole("progressbar")).not.toHaveClass("border", "border-input");
    expect(screen.getByRole("progressbar")).toHaveClass("h-control-compact");
  });
  it("exposes progress and shows detail on focus", async () => {
    render(<ProgressPill value={42} label="Progress" detail="5 of 12 features done" />);
    const bar = screen.getByRole("progressbar", { name: "Progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "42");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(bar).toHaveClass("tabular-nums", "h-control-compact", "border", "border-input", "rounded-pill", "items-center");
    fireEvent.focus(bar);
    expect(await screen.findByText("5 of 12 features done")).toBeInTheDocument();
    expect(screen.getByRole("tooltip")).toHaveTextContent("5 of 12 features done");
    expect(bar).toHaveAccessibleDescription("5 of 12 features done");
    fireEvent.keyDown(bar, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it.each([[-8, 0], [140, 100]])("clamps %s to %s for both visual and spoken progress", (value, expected) => {
    const { container } = render(<ProgressPill value={value} />);
    const bar = screen.getByRole("progressbar", { name: "Progress" });
    expect(bar).toHaveAttribute("aria-valuenow", String(expected));
    expect(bar).toHaveTextContent(`${expected}%`);
    expect(container.querySelector('[data-slot="progress-pill-fill"]')).toHaveStyle({ width: `${expected}%` });
  });

  it("uses a semantic tone and shows detail on hover", async () => {
    const { container } = render(<ProgressPill value={100} tone="success" detail="All features done" />);
    expect(container.querySelector('[data-slot="progress-pill-fill"]')).toHaveClass("bg-success");
    fireEvent.mouseEnter(screen.getByRole("progressbar"));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("All features done");
    fireEvent.mouseLeave(screen.getByRole("progressbar"));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("adds no extra tab stop when there is no detail", () => {
    render(<ProgressPill value={0} />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("tabindex");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("uses a borderless ghost treatment in a rail while preserving progress semantics", () => {
    render(<ProgressPill value={11} label="Planned progress" variant="ghost" />);
    const bar = screen.getByRole("progressbar", { name: "Planned progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "11");
    expect(bar).toHaveClass("bg-transparent", "hover:bg-background-hover", "h-control-compact", "items-center", "leading-4");
    expect(bar).not.toHaveClass("border", "border-input");
    expect(bar).toHaveTextContent("11%");
  });

  it("keeps the detail open while focused when the pointer leaves", () => {
    render(<ProgressPill value={42} detail="5 of 12 features done" />);
    const bar = screen.getByRole("progressbar");
    fireEvent.focus(bar);
    fireEvent.mouseEnter(bar);
    fireEvent.mouseLeave(bar);
    expect(screen.getByRole("tooltip")).toHaveTextContent("5 of 12 features done");
    fireEvent.blur(bar);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
