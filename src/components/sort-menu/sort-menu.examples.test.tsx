// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./sort-menu.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: /Sort/ }));
    expect(screen.getByRole("menuitemradio", { name: "Priority" })).toBeInTheDocument();
  });

  it("keeps the full comparison in an accessible matrix", () => {
    render(examples.find((example) => example.name === "Default vs applied")!.render());
    const matrix = screen.getByRole("table", { name: "SortMenu states" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["Default", "Applied"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(2);
    const applied = within(matrix).getByRole("button", { name: "Sort: Priority, Highest first" });
    fireEvent.click(applied);
    fireEvent.click(screen.getByRole("menuitem", { name: "Reset to default" }));
    expect(applied).toHaveAccessibleName("Sort: default order");
  });
});
