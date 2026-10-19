// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./data-table.examples";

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
});
