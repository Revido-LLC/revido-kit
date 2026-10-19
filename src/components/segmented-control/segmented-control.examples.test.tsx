// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./segmented-control.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    fireEvent.click(screen.getByRole("radio", { name: "List" }));
    expect(screen.getByRole("radio", { name: "List" })).toHaveAttribute("aria-checked", "true");
  });

  it("keeps the full comparison in an accessible matrix", () => {
    render(examples.find((example) => example.name === "Sizes")!.render());
    const matrix = screen.getByRole("table", { name: "SegmentedControl sizes" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["sm", "md"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(2);
    const views = within(matrix).getAllByRole("radiogroup", { name: "Project view" });
    fireEvent.click(within(views[0]!).getByRole("radio", { name: "List" }));
    expect(within(views[0]!).getByRole("radio", { name: "List" })).toHaveAttribute("aria-checked", "true");
    expect(within(views[1]!).getByRole("radio", { name: "Board" })).toHaveAttribute("aria-checked", "true");
  });
});
