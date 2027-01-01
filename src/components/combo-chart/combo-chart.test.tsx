// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ComboChart, type ComboChartSeries } from "./combo-chart";

const months = [
  { label: "Aug", values: { revenue: 12_000, profit: 4_000, target: 10_000 } },
  { label: "Sep", values: { revenue: 18_000, profit: -2_000, target: 15_000 } },
  { label: "Oct", values: { revenue: 15_000, profit: 5_000, target: 14_000 } },
];

const series: ComboChartSeries[] = [
  { id: "revenue", label: "Revenue", mark: "bar", tone: 1 },
  { id: "profit", label: "Profit", mark: "both", tone: 2 },
  { id: "target", label: "Target", mark: "line", tone: 3, dashed: true },
];

afterEach(cleanup);

describe("ComboChart", () => {
  it("renders legend, role=img summary, and sr-only data table", () => {
    render(
      <ComboChart
        data={months}
        series={series}
        aria-label="Revenue, profit and target"
        valueFormat={(value) => `$${value}`}
      />,
    );

    expect(screen.getByRole("img", { name: /Revenue, profit and target/ })).toBeInTheDocument();
    expect(
      screen.getByRole("table", { name: "Revenue, profit and target data" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Revenue" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Profit" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Target" })).toBeInTheDocument();
    expect(screen.getByRole("rowheader", { name: "Sep" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "$-2000" })).toBeInTheDocument();
  });

  it("renders positive bars upward and negative bars downward with emphasized zero line", () => {
    const { container } = render(
      <ComboChart
        data={months}
        series={series}
        valueFormat={(value) => `$${value}`}
      />,
    );

    const zeroLine = container.querySelector('[data-slot="combo-chart-zero-line"]');
    expect(zeroLine).toBeInTheDocument();
    expect(zeroLine?.className).toContain("border-border-strong");

    const positiveBar = container.querySelector(
      '[data-slot="combo-chart-bar"][data-series="revenue"][data-sign="positive"]',
    );
    const negativeBar = container.querySelector(
      '[data-slot="combo-chart-bar"][data-series="profit"][data-sign="negative"]',
    );
    expect(positiveBar).toBeInTheDocument();
    expect(positiveBar?.className).toContain("rounded-t-sm");
    expect(negativeBar).toBeInTheDocument();
    expect(negativeBar?.className).toContain("rounded-b-sm");
  });

  it("renders SVG polylines and point dots for line and both series, supporting dashed", () => {
    const { container } = render(<ComboChart data={months} series={series} />);

    const polylines = container.querySelectorAll('polyline[data-slot="combo-chart-line"]');
    expect(polylines).toHaveLength(2);
    // Each line has a page-coloured edge below it, so it shows on a bar of a similar colour.
    expect(container.querySelectorAll('.stroke-background > [data-slot="combo-chart-line-edge"]')).toHaveLength(2);
    expect(container.querySelectorAll('.stroke-background > [data-slot="combo-chart-dot-edge"]')).toHaveLength(6);
    // The bars stand right to left in a right-to-left page, so the lines are mirrored with them.
    expect(container.querySelector('[data-slot="combo-chart-overlay"]')).toHaveClass("rtl:-scale-x-100");

    const profitLine = container.querySelector('polyline[data-series="profit"]');
    const targetLine = container.querySelector('polyline[data-series="target"]');
    expect(profitLine).toBeInTheDocument();
    expect(targetLine).toBeInTheDocument();
    expect(targetLine?.getAttribute("stroke-dasharray")).toBeTruthy();
    expect(profitLine?.getAttribute("stroke-dasharray")).toBeFalsy();

    const dots = container.querySelectorAll('circle[data-slot="combo-chart-dot"]');
    // 2 line series × 3 categories = 6 dots
    expect(dots).toHaveLength(6);
  });

  it("supports interactive legend toggling while keeping at least one series visible", () => {
    const { container } = render(<ComboChart data={months} series={series} />);

    const targetToggle = screen.getByRole("button", { name: "Target" });
    expect(targetToggle).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(targetToggle);
    expect(targetToggle).toHaveAttribute("aria-pressed", "false");
    expect(container.querySelector('polyline[data-series="target"]')).not.toBeInTheDocument();

    const profitToggle = screen.getByRole("button", { name: "Profit" });
    fireEvent.click(profitToggle);
    expect(profitToggle).toHaveAttribute("aria-pressed", "false");

    // Attempting to hide the last visible series ("Revenue") keeps it visible
    const revenueToggle = screen.getByRole("button", { name: "Revenue" });
    expect(revenueToggle).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(revenueToggle);
    expect(revenueToggle).toHaveAttribute("aria-pressed", "true");
  });

  it("exposes shared category targets with all visible values and deltaFormat, and fires onCategoryPress", () => {
    const onCategoryPress = vi.fn();
    render(
      <ComboChart
        data={months}
        series={series}
        valueFormat={(value) => `$${value}`}
        deltaFormat={(current, previous) =>
          previous === undefined ? null : `${current >= previous ? "+" : ""}${current - previous}`
        }
        onCategoryPress={onCategoryPress}
      />,
    );

    const sepTarget = screen.getByRole("button", {
      name: /Sep.*Revenue.*\$18000.*Profit.*\$-2000.*Target.*\$15000/,
    });
    expect(sepTarget).toBeInTheDocument();
    expect(sepTarget.getAttribute("aria-label")).toContain("+6000");

    fireEvent.click(sepTarget);
    expect(onCategoryPress).toHaveBeenCalledWith("Sep");
  });

  it("marks the highlighted category", () => {
    const { container } = render(
      <ComboChart data={months} series={series} highlight="Oct" />,
    );

    const highlighted = container.querySelector(
      '[data-slot="combo-chart-category"][data-highlighted]',
    );
    expect(highlighted).toHaveTextContent("Oct");
  });

  it("shows the empty state when all values are zero", () => {
    render(
      <ComboChart
        data={[
          { label: "Aug", values: { revenue: 0, profit: 0, target: 0 } },
          { label: "Sep", values: { revenue: 0, profit: 0, target: 0 } },
        ]}
        series={series}
      />,
    );

    expect(screen.getByText("No data to display")).toBeInTheDocument();
  });

  it.each([undefined, "Oct"])("draws a series in one colour: legend, bars and tooltip (highlight %s)", async (highlight) => {
    const { container } = render(<ComboChart data={months} series={series} highlight={highlight} />);
    const fill = (element: Element) => element.className.match(/bg-chart-\S+/)?.[0];
    const swatches = Array.from(container.querySelectorAll('[data-slot="combo-chart-legend"] [class*="bg-chart-"]'), fill);
    expect(swatches).toEqual(["bg-chart-1", "bg-chart-2"]);

    for (const [index, id] of ["revenue", "profit"].entries()) {
      const bars = Array.from(container.querySelectorAll(`[data-slot="combo-chart-bar"][data-series="${id}"]`), fill);
      expect(bars, id).toEqual(months.map(() => swatches[index]));
    }

    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => screen.getByRole("button", { name: /^Sep:/ }).focus());
    const markers = Array.from((await screen.findByRole("tooltip")).querySelectorAll('[class*="bg-chart-"]'), fill);
    expect(markers).toEqual([...swatches, "bg-chart-3"]);
  });
});
