// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StackedBarChart } from "./stacked-bar-chart";

const months = [
  { label: "Aug", values: { profit: 33_000, expenses: 1_000 } },
  { label: "Sep", values: { profit: 38_000, expenses: 4_000 } },
  { label: "Oct", values: { profit: 16_000, expenses: 2_000 } },
];

const series = [
  { id: "profit", label: "Profit", tone: 1 as const },
  { id: "expenses", label: "Expenses", tone: 4 as const },
];

const money = (value: number) => `$${value}`;

afterEach(cleanup);

describe("StackedBarChart", () => {
  it("renders a legend and an accessible table with each bar's total", () => {
    render(
      <StackedBarChart data={months} series={series} aria-label="Revenue split" valueFormat={money} />,
    );

    expect(screen.getAllByText("Profit").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Expenses").length).toBeGreaterThan(0);
    expect(screen.getByRole("table", { name: "Revenue split data" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Total" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "$42000" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Sep: Profit \$38000, Expenses \$4000, total \$42000/ })).toBeInTheDocument();
  });

  it("exposes each segment to assistive tech", () => {
    render(<StackedBarChart data={months} series={series} valueFormat={money} />);
    expect(screen.getByRole("button", { name: "Sep · Profit: $38000" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sep · Expenses: $4000" })).toBeInTheDocument();
  });

  it("sizes segments against a shared axis so parts add up to the bar", () => {
    render(<StackedBarChart data={months} series={series} orientation="horizontal" valueFormat={money} />);
    // Largest total is 42,000, so the axis tops out at 60,000.
    const profit = screen.getByRole("button", { name: "Sep · Profit: $38000" });
    const expenses = screen.getByRole("button", { name: "Sep · Expenses: $4000" });
    expect(profit.style.width).toBe("63.33333333333333%");
    expect(expenses.style.width).toBe("6.666666666666667%");
  });

  it("stacks upward from the baseline when vertical", () => {
    render(<StackedBarChart data={months} series={series} valueFormat={money} />);
    const profit = screen.getByRole("button", { name: "Sep · Profit: $38000" });
    expect(profit.style.height).toBe("63.33333333333333%");
    expect(profit.parentElement?.className).toMatch(/flex-col-reverse/);
  });

  it("shows the total at the end of each bar", () => {
    const { container } = render(
      <StackedBarChart data={months} series={series} orientation="horizontal" valueFormat={money} />,
    );
    const totals = [...container.querySelectorAll('[data-slot="stacked-bar-chart-total"]')].map(
      (node) => node.textContent,
    );
    expect(totals).toEqual(["$34000", "$42000", "$18000"]);
  });

  it("puts a horizontal total right after its own bar, not in a column at the axis end", () => {
    const { container } = render(
      <StackedBarChart data={months} series={series} orientation="horizontal" valueFormat={money} />,
    );
    for (const total of container.querySelectorAll('[data-slot="stacked-bar-chart-total"]')) {
      const row = total.parentElement?.parentElement;
      const lastSegment = [...(row?.querySelectorAll('[data-slot="stacked-bar-chart-target"]') ?? [])].at(-1);
      // Same flex container as the segments, and after the last one in document order.
      expect(lastSegment?.parentElement).toBe(row);
      expect(lastSegment?.compareDocumentPosition(total) ?? 0).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    }
  });

  it("draws a negative part as zero but reports the real figure", () => {
    render(
      <StackedBarChart
        data={[{ label: "Nov", values: { profit: -1500, expenses: 9000 } }]}
        series={series}
        valueFormat={money}
      />,
    );
    expect(screen.queryByRole("button", { name: "Nov · Profit: $-1500" })).not.toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "$-1500" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Profit \$-1500/ })).toBeInTheDocument();
    // The bar is only the expenses, so its total is the expenses; the table says both.
    expect(screen.getAllByRole("cell", { name: "$9000" })).toHaveLength(2);
  });

  it("dims every bar except the highlighted one", () => {
    const { container } = render(<StackedBarChart data={months} series={series} highlight="Oct" />);
    const dimmed = (label: string) =>
      [...container.querySelectorAll('[data-slot="stacked-bar-chart-category"]')]
        .find((node) => node.textContent?.includes(label))
        ?.querySelector('[data-slot="stacked-bar-chart-bar"]')
        ?.hasAttribute("data-dimmed");
    expect(dimmed("Oct")).toBe(false);
    expect(dimmed("Sep")).toBe(true);
  });

  it("keeps every bar solid when nothing is highlighted", () => {
    const { container } = render(<StackedBarChart data={months} series={series} />);
    expect(container.querySelector("[data-dimmed]")).toBeNull();
  });

  it("notifies when a segment is pressed", () => {
    const onCategoryPress = vi.fn();
    render(
      <StackedBarChart data={months} series={series} onCategoryPress={onCategoryPress} valueFormat={money} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Oct · Expenses: $2000" }));
    expect(onCategoryPress).toHaveBeenCalledWith("Oct");
  });

  it("shows the empty state when every part is zero", () => {
    render(
      <StackedBarChart
        data={[{ label: "Aug", values: { profit: 0, expenses: 0 } }]}
        series={series}
      />,
    );
    expect(screen.getByText("No data to display")).toBeInTheDocument();
  });

  it("renders values from a JSON-shaped spec with series ids", () => {
    render(
      <StackedBarChart
        aria-label="Spec"
        data={[{ label: "Oct", values: { a: 3, b: 1 } }]}
        series={[{ id: "a", label: "A" }, { id: "b", label: "B" }]}
      />,
    );
    expect(screen.getByRole("cell", { name: "4" })).toBeInTheDocument();
  });
});
