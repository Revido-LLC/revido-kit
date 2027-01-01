// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./data-table.examples";

afterEach(cleanup);

describe("DataTable examples", () => {
  it("provides a compact, focused gallery preview", () => {
    render(<>{meta.preview!()}</>);
    const grid = screen.getByRole("grid", { name: "Team preview" });
    expect(within(grid).getAllByRole("columnheader")).toHaveLength(3);
    expect(within(grid).getAllByRole("row")).toHaveLength(4);
    expect(within(grid).getByText("Nora")).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("publishes the documented examples", () => {
    expect(examples.map(({ name }) => name)).toEqual([
      "Team members and roles",
      "Sortable + paginated",
      "As a list on a phone",
      "Rows named by another column",
      "Cells with several lines",
      "In a card",
      "Selectable",
      "Column widths and external selection count",
      "Sticky totals, row presses and loading",
      "URL-controlled rows",
      "Links and bold in cells",
    ]);
  });

  it("names the Selectable example's row checkboxes from getRowLabel, not the row id", () => {
    const selectable = examples.find(({ name }) => name === "Selectable")!;
    render(<>{selectable.render()}</>);
    expect(screen.getByRole("checkbox", { name: "Select nora@trailhead.example Nora Lind — client portal engineering" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select priya@trailhead.example Priya Nair" })).toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: /^Select [0-9] / })).not.toBeInTheDocument();
  });

  it("renders every example without app context", () => {
    for (const example of examples) {
      expect(() => render(<>{example.render()}</>), example.name).not.toThrow();
      cleanup();
    }
  });
});
