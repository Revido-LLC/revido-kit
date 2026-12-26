// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./search-field.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    const input = screen.getByRole("searchbox", { name: "Search tasks" });
    expect(input).toHaveValue("invoice");
    fireEvent.click(screen.getByRole("button", { name: /clear/i }));
    expect(input).toHaveValue("");
  });

  it("keeps the full comparison in an accessible matrix", () => {
    render(examples.find((example) => example.name === "Sizes")!.render());
    const matrix = screen.getByRole("table", { name: "SearchField sizes" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["md", "compact"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(2);
    expect(within(matrix).getAllByRole("searchbox")).toHaveLength(2);
  });
});

describe("SearchField toolbar example", () => {
  it("gives the fields the corners of the theme's buttons", () => {
    render(examples.find((example) => example.name === "Toolbar with matching corners")!.render());
    const toolbar = screen.getByRole("toolbar", { name: "Orders toolbar" });
    expect(within(toolbar).getByRole("searchbox", { name: "Search orders" })).toBeInTheDocument();
    expect(toolbar.querySelector("[data-slot=select-trigger]")).toHaveClass("rounded-button");
    expect(toolbar.querySelector("[data-slot=search-field] [role=group]")).toHaveClass("rounded-button");
  });
});

describe("SearchField toolbar example heights", () => {
  it("uses the md control height on fields and FilterButton, sm on the SegmentedControl (both 32px)", () => {
    render(examples.find((example) => example.name === "Toolbar with matching corners")!.render());
    const toolbar = screen.getByRole("toolbar", { name: "Orders toolbar" });
    expect(toolbar.querySelector("[data-slot=select-trigger]")).toHaveClass("h-control-height-md");
    expect(toolbar.querySelector("[data-slot=search-field] [role=group]")).toHaveClass("h-control-height-md");
    expect(within(toolbar).getByRole("button", { name: "Filter" })).toHaveClass("h-control-height-md");
  });
});
