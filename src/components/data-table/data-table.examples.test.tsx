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
    expect(within(grid).getByText("Ada")).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("publishes the documented examples", () => {
    expect(examples.map(({ name }) => name)).toEqual([
      "Business columns",
      "Sticky header and pinned columns",
      "Drawer lines table",
      "Header pinned to the page",
      "Elevated appearance",
      "Literal rows and columns",
      "Sortable + paginated",
      "Phone columns",
      "Selectable",
      "Sticky totals, row presses and loading",
      "URL-controlled rows",
      "Links and bold in cells",
    ]);
  });

  it("renders every example without app context", () => {
    for (const example of examples) {
      expect(() => render(<>{example.render()}</>), example.name).not.toThrow();
      cleanup();
    }
    // The 300-row sticky example renders slowly in jsdom.
  }, 30_000);
});
