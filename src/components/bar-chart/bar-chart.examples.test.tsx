// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./bar-chart.examples";

afterEach(cleanup);

describe("BarChart examples", () => {
  it("provides a compact, focused gallery preview", () => {
    render(<>{meta.preview!()}</>);
    expect(screen.getByRole("img", { name: "Weekly delivery. Mon: 12; Tue: 18; Wed: 15" })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(3);
  });
});

describe("BarChart orientation matrix", () => {
  it("keeps both orientations in labelled rows with the same measurements", () => {
    render(examples.find(({ name }) => name === "Orientations")!.render());
    const matrix = screen.getByRole("table", { name: "BarChart orientations" });
    expect(Array.from(matrix.querySelectorAll(':scope > [role="row"] > [role="rowheader"]'), (row) => row.textContent)).toEqual(["vertical", "horizontal"]);
    const cells = matrix.querySelectorAll<HTMLElement>(':scope > [role="row"] > [role="cell"]');
    expect(cells).toHaveLength(2);
    for (const [index, cell] of cells.entries()) {
      expect(cell.querySelector('[data-slot="bar-chart"]')).toHaveAttribute("data-orientation", index === 0 ? "vertical" : "horizontal");
      expect(within(cell).getAllByRole("button")).toHaveLength(4);
    }
  });
});
