// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BarChart } from "./bar-chart";

const data = [
  { label: "Sprint 1", value: 10 },
  { label: "Sprint 2", value: 20 },
  { label: "Sprint 3", value: 0 },
  { label: "Sprint 4", value: 5 },
];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("BarChart", () => {
  it.each(["vertical", "horizontal"] as const)("renders proportional %s bars anchored to zero", (orientation) => {
    const { container } = render(<BarChart data={data} orientation={orientation} title="Velocity" />);
    const bars = container.querySelectorAll<HTMLElement>('[data-slot="bar-chart-bar"]');
    const dimension = orientation === "vertical" ? "height" : "width";
    expect(Array.from(bars, (bar) => bar.style[dimension])).toEqual(["50%", "100%", "0%", "25%"]);
    expect(bars[0]).toHaveClass(orientation === "vertical" ? "max-w-(--size-step-8)" : "h-(--size-step-3)");
    expect(bars[0]).toHaveClass(orientation === "vertical" ? "rounded-t-sm" : "rounded-e-sm");
    expect(container.querySelector('[data-slot="bar-chart-baseline"]')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="bar-chart-gridline"]')).toHaveLength(4);
    expect(screen.getByRole("img", { name: /Velocity.*Sprint 1: 10.*Sprint 3: 0/ })).toBeInTheDocument();
  });

  it("emphasizes one bar in the same hue and directly labels only highlight, maximum and last", () => {
    const { container } = render(<BarChart data={data} highlight="Sprint 1" aria-label="Velocity" />);
    const bars = container.querySelectorAll('[data-slot="bar-chart-bar"]');
    expect(bars[0]).toHaveClass("bg-chart-1");
    expect(bars[1]).toHaveClass("bg-chart-1/45");
    expect(container.querySelectorAll('[data-slot="bar-chart-value"]')).toHaveLength(3);
    expect(container.querySelector('[data-slot="bar-chart-value"]')).toHaveClass("text-foreground-tertiary");
    const zero = screen.getByRole("button", { name: "Sprint 3: 0" });
    expect(zero).not.toBeDisabled();
    expect(zero).toHaveAttribute("tabindex", "0");
  });

  it("opens a formatted tooltip on keyboard focus and closes it with Escape", () => {
    render(<BarChart data={data} valueFormat={(value) => `${value} SP`} aria-label="Velocity" />);
    const target = screen.getByRole("button", { name: "Sprint 1: 10 SP" });
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => target.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Sprint 1: 10 SP");
    expect(target).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
    fireEvent.keyDown(target, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("opens a tooltip when hovering the larger hit target", () => {
    vi.useFakeTimers();
    render(<BarChart data={data} aria-label="Velocity" />);
    const target = screen.getByRole("button", { name: "Sprint 4: 5" });
    expect(target).toHaveClass("h-full", "min-w-(--size-step-8)");
    fireEvent.pointerMove(target, { pointerType: "mouse" });
    fireEvent.pointerEnter(target, { pointerType: "mouse" });
    fireEvent.mouseEnter(target);
    act(() => vi.advanceTimersByTime(600));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Sprint 4: 5");
  });

  it("exposes every label and formatted value in a screen-reader data table", () => {
    render(<BarChart data={data} valueFormat={(value) => `${value} SP`} title="Velocity" />);
    const table = screen.getByRole("table", { name: "Velocity data" });
    expect(table.parentElement).toHaveClass("sr-only");
    expect(within(table).getAllByRole("row")).toHaveLength(data.length + 1);
    expect(within(table).getByRole("row", { name: "Sprint 3 0 SP" })).toBeInTheDocument();
  });

  it("uses whole-number count ticks and reserves space for labels above the maximum", () => {
    const { container } = render(<BarChart data={[{ label: "Planning", value: 2 }, { label: "Building", value: 5 }]} title="Projects" />);
    const axis = container.querySelector('[data-slot="bar-chart-axis"]')!;
    expect(Array.from(axis.children, (tick) => tick.textContent)).toEqual(["8", "6", "4", "2", "0"]);
    expect(Array.from(axis.children, (tick) => (tick as HTMLElement).style.top)).toEqual(["0%", "25%", "50%", "75%", "100%"]);
    // Inside the scroller, which cuts off what is above it.
    expect(container.querySelector('[data-slot="bar-chart-scroll"]')).toHaveClass("pt-5");
    const bars = container.querySelectorAll<HTMLElement>('[data-slot="bar-chart-bar"]');
    expect(bars[1]?.style.height).toBe("62.5%");
    expect(screen.getByRole("button", { name: "Building: 5" })).toBeInTheDocument();
  });

  it.each([{ values: [] }, { values: [{ label: "Planning", value: 0 }, { label: "Building", value: 0 }] }])("renders a quiet empty line without axes for %j", ({ values }) => {
    const { container } = render(<BarChart data={values} aria-label="Projects by status" />);
    expect(screen.getByText("No data to display")).toHaveClass("text-foreground-tertiary");
    expect(container.querySelector('[data-slot="bar-chart-baseline"]')).toBeNull();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(values.length + 1);
  });
});
