// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ContextMeter } from "./context-meter";

afterEach(cleanup);

describe("ContextMeter", () => {
  it("keeps the ring visible and reveals the label only from warning when requested", () => {
    const { rerender } = render(<ContextMeter value={79} label="21k left" showLabel="from-warning" tooltipText="79% used" />);
    expect(screen.queryByText("21k left")).toBeNull();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "79");
    rerender(<ContextMeter value={85} label="~21k left" showLabel="from-warning" tooltipText="85% used" />);
    expect(screen.getByText("~21k left")).toHaveClass("text-warning");
  });
  it("draws a visible full track and a clockwise value arc from 12 o'clock", () => {
    const { container } = render(<ContextMeter value={12} label="21k left" accessibleLabel="Context used" tooltipText="3k used of 24k" />);
    expect(screen.getByRole("progressbar", { name: "Context used" })).toHaveAttribute("aria-valuenow", "12");
    const track = container.querySelector('[data-slot="context-meter-track"]')!;
    expect(track).toHaveClass("stroke-border-strong");
    expect(track).toHaveAttribute("cx", "9");
    expect(track).toHaveAttribute("cy", "9");
    expect(track).toHaveAttribute("r", "7");
    expect(container.querySelector("svg")).toHaveAttribute("width", "18");
    expect(container.querySelector("svg")).toHaveAttribute("height", "18");
    const ring = container.querySelector('[data-slot="context-meter-value"]')!;
    expect(ring).toHaveAttribute("d", "M 9 2 A 7 7 0 1 1 9 16 A 7 7 0 1 1 9 2");
    expect(ring).not.toHaveAttribute("transform");
    expect(ring).toHaveAttribute("stroke-linecap", "round");
    expect(Number(ring.getAttribute("stroke-dashoffset"))).toBeCloseTo(2 * Math.PI * 7 * .88);
  });
  it("shows the optional label in the matching warning or danger tone", () => {
    const { container, rerender } = render(<ContextMeter value={80} label="5k left" accessibleLabel="Context used" tooltipText="80%" />);
    expect(screen.getByRole("progressbar", { name: "Context used" })).toHaveAttribute("aria-valuenow", "80");
    expect(screen.getByText("5k left")).toHaveClass("text-xs", "tabular-nums", "text-warning");
    expect(container.querySelector('[data-slot="context-meter-value"]')).toHaveClass("stroke-warning");
    rerender(<ContextMeter value={95} label="1k left" accessibleLabel="Context used" tooltipText="95%" />);
    expect(screen.getByText("1k left")).toHaveClass("text-destructive");
    expect(container.querySelector('[data-slot="context-meter-value"]')).toHaveClass("stroke-destructive");
  });
  it("keeps an unlabelled known meter still and accessible", () => {
    const { container } = render(<ContextMeter value={25} tooltipText="6k used of 24k" />);
    expect(screen.getByRole("progressbar", { name: "Context used" })).toHaveAttribute("aria-valuenow", "25");
    expect(container.querySelector('[data-slot="context-meter-label"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="context-meter-value"]')).toHaveClass("stroke-primary");
    expect(container.querySelector("svg")?.className.baseVal).not.toMatch(/animate|rotate|transition/);
    expect(container.querySelector('[data-slot="context-meter-value"]')?.getAttribute("class")).not.toMatch(/animate|rotate|transition/);
  });
  it("shows supplied tooltip and estimating text", async () => {
    const { rerender } = render(<ContextMeter value={30} label="Context used" tooltipText="~2.1k used of 24k" />);
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => screen.getByRole("progressbar").focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("~2.1k used of 24k");
    rerender(<ContextMeter value={null} loading label="Context used" tooltipText="" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "Estimating…");
    expect(screen.getByRole("progressbar").querySelector('[data-slot="context-meter-label"]')).toHaveClass("text-xs", "tabular-nums", "text-foreground-tertiary");
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
    expect(screen.getByRole("progressbar").querySelector('[data-slot="context-meter-value"]')).not.toBeInTheDocument();
  });
});
