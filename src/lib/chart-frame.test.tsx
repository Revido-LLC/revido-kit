// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChartFrame, ChartLegend, HorizontalPlot, seriesSummary, VerticalPlot } from "./chart-frame";

afterEach(cleanup);

const series = [{ id: "a", label: "Sales" }, { id: "b", label: "Costs" }];
const data: { label: string; values: Record<string, number> }[] = [{ label: "May", values: { a: 5, b: -2 } }, { label: "June", values: { a: 1 } }];
const plain = (value: number) => String(value);
const slots = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)];

describe("ChartFrame", () => {
  const frame = (isEmpty: boolean) => (
    <ChartFrame slot="new-chart" name="Year" summary="May: 5" isEmpty={isEmpty} table={{ head: ["Month", "Sales"], rows: [{ label: "May", cells: ["5"] }] }}>
      <button>Bar</button>
    </ChartFrame>
  );

  it("names the chart and gives screen readers its figures in a table", () => {
    render(frame(false));
    expect(screen.getByRole("img", { name: "Year. May: 5" })).toBeInTheDocument();
    const table = screen.getByRole("table", { name: "Year data" });
    expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Month", "Sales"]);
    expect(within(table).getByRole("row", { name: "May 5" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bar" })).toBeInTheDocument();
  });

  it("replaces the plot by a message when there is nothing to draw", () => {
    render(frame(true));
    expect(slots("new-chart-empty")[0]).toHaveTextContent("No data to display");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("table", { name: "Year data" })).toBeInTheDocument();
  });

  it("frames every chart of the Kit", () => {
    const components = resolve(__dirname, "../components");
    const charts = readdirSync(components).filter((name) => name.endsWith("-chart"));
    expect(charts.length).toBeGreaterThanOrEqual(4);
    expect(charts.filter((name) => !readFileSync(`${components}/${name}/${name}.tsx`, "utf8").includes("<ChartFrame"))).toEqual([]);
  });
});

describe("seriesSummary", () => {
  it("says every real figure, and a total when asked", () => {
    expect(seriesSummary(data, series, plain)).toBe("May: Sales 5, Costs -2; June: Sales 1, Costs 0");
    expect(seriesSummary(data.slice(0, 1), series, plain, () => 5)).toBe("May: Sales 5, Costs -2, total 5");
  });
});

describe("ChartLegend", () => {
  it("shows plain names, or toggles that say which series are visible", () => {
    const { rerender } = render(<ChartLegend series={series} />);
    expect(screen.queryByRole("button")).toBeNull();
    const onToggle = vi.fn();
    rerender(<ChartLegend series={series} toggle={{ hiddenIds: new Set(["b"]), onToggle }} />);
    expect(screen.getByRole("button", { name: "Sales" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Costs" })).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(screen.getByRole("button", { name: "Costs" }));
    expect(onToggle).toHaveBeenCalledExactlyOnceWith("b");
  });
});

describe("plots", () => {
  it("spreads the ticks of a vertical plot over its height, above a baseline", () => {
    render(<VerticalPlot slot="new-chart" ticks={[0, 10, 20]} format={plain}>Bars</VerticalPlot>);
    expect([...slots("new-chart-axis")[0]!.children].map((tick) => [tick.textContent, (tick as HTMLElement).style.top])).toEqual([["20", "0%"], ["10", "50%"], ["0", "100%"]]);
    expect(slots("new-chart-gridline").map((line) => line.style.top)).toEqual(["0%", "50%"]);
    expect(slots("new-chart-baseline")).toHaveLength(1);
    expect(slots("new-chart-scroll")[0]).toHaveClass("overflow-x-auto", "scroll-fade-x");
  });

  it("draws the zero line of a signed axis at its own height", () => {
    render(<VerticalPlot slot="new-chart" ticks={[-10, 0, 10]} positionOf={(value) => (10 - value) / 20} format={plain}>Bars</VerticalPlot>);
    const [zero] = slots("new-chart-zero-line");
    expect(zero).toHaveStyle({ top: "50%" });
    expect(zero).toHaveClass("border-border-strong");
    expect(slots("new-chart-gridline").map((line) => line.style.top)).toEqual(["100%", "0%"]);
    expect(slots("new-chart-baseline")).toEqual([]);
  });

  it("spreads the gridlines of a horizontal plot over its width", () => {
    render(<HorizontalPlot slot="new-chart" ticks={[0, 10, 20]} gridInset="inset-0" format={plain}>Bars</HorizontalPlot>);
    expect(slots("new-chart-gridline").map((line) => line.style.left)).toEqual(["50%", "100%"]);
  });
});
