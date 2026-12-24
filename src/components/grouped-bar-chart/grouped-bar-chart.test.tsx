// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GroupedBarChart } from "./grouped-bar-chart";

const months = [
  { label: "Aug", values: { revenue: 12000, profit: 4000 } },
  { label: "Sep", values: { revenue: 18000, profit: 6000 } },
  { label: "Oct", values: { revenue: 15000, profit: 5000 } },
];

const series = [
  { id: "revenue", label: "Revenue", tone: 1 as const },
  { id: "profit", label: "Profit", tone: 2 as const },
];

afterEach(cleanup);

describe("GroupedBarChart", () => {
  it("renders a legend and an accessible series table", () => {
    render(
      <GroupedBarChart
        data={months}
        series={series}
        aria-label="Revenue and profit by month"
        valueFormat={(value) => `$${value}`}
      />,
    );

    expect(screen.getAllByText("Revenue").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Profit").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("table", { name: "Revenue and profit by month data" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Revenue" })).toBeInTheDocument();
    expect(screen.getByRole("rowheader", { name: "Sep" })).toBeInTheDocument();
  });

  it("exposes each series bar to assistive tech", () => {
    render(
      <GroupedBarChart
        data={months}
        series={series}
        aria-label="Revenue and profit by month"
        valueFormat={(value) => `$${value}`}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Sep · Revenue: $18000" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sep · Profit: $6000" }),
    ).toBeInTheDocument();
  });

  it("clamps a loss bar to the baseline but reports the real figure", () => {
    render(
      <GroupedBarChart
        data={[{ label: "Nov", values: { revenue: 9000, profit: -1500 } }]}
        series={series}
        aria-label="Loss month"
        valueFormat={(value) => `$${value}`}
      />,
    );

    expect(screen.getByRole("cell", { name: "$-1500" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nov · Profit: $-1500" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Profit \$-1500/ })).toBeInTheDocument();
  });

  it("notifies when a category bar is pressed", () => {
    const onCategoryPress = vi.fn();
    render(
      <GroupedBarChart
        data={months}
        series={series}
        onCategoryPress={onCategoryPress}
        valueFormat={(value) => String(value)}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Oct · Revenue: 15000" }));
    expect(onCategoryPress).toHaveBeenCalledWith("Oct");
  });

  it("shows the empty state when every value is zero", () => {
    render(
      <GroupedBarChart
        data={[
          { label: "Aug", values: { revenue: 0, profit: 0 } },
          { label: "Sep", values: { revenue: 0, profit: 0 } },
        ]}
        series={series}
      />,
    );

    expect(screen.getByText("No data to display")).toBeInTheDocument();
  });

  it("marks the highlighted category", () => {
    const { container } = render(
      <GroupedBarChart data={months} series={series} highlight="Sep" />,
    );

    const highlighted = container.querySelector(
      '[data-slot="grouped-bar-chart-category"][data-highlighted]',
    );
    expect(highlighted).toHaveTextContent("Sep");
  });

  it("centers each category label under the bar group", () => {
    const { container } = render(<GroupedBarChart data={months} series={series} />);
    const category = container.querySelector('[data-slot="grouped-bar-chart-category"]');
    const label = container.querySelector('[data-slot="grouped-bar-chart-category-label"]');
    expect(category?.className).toMatch(/items-center/);
    expect(label?.className).toMatch(/w-full/);
    expect(label?.className).toMatch(/text-center/);
  });

  it.each(["vertical", "horizontal"] as const)("draws %s bars in the legend's colour, with and without a highlight", (orientation) => {
    const fill = (element: Element) => element.className.match(/bg-chart-\S+/)?.[0];
    for (const highlight of [undefined, "Sep"]) {
      const { container, unmount } = render(
        <GroupedBarChart data={months} series={series} orientation={orientation} highlight={highlight} />,
      );
      for (const { id, label, tone } of series) {
        const swatch = screen.getByText(label, { selector: "span" }).querySelector("span")!;
        expect(fill(swatch)).toBe(`bg-chart-${tone}`);
        const bars = Array.from(container.querySelectorAll(`[data-slot="grouped-bar-chart-bar"][data-series="${id}"]`), fill);
        expect(bars, `${id}, highlight ${highlight}`).toEqual(months.map(() => fill(swatch)));
      }
      unmount();
    }
  });
});
