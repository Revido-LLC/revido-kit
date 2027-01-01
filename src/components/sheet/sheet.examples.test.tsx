// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./sheet.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Open sheet" }));
    expect(screen.getByRole("dialog", { name: "Client details" })).toHaveAttribute("data-side", "right");
    expect(screen.getByText("Willow Clinic")).toBeInTheDocument();
  });

  it("keeps the full comparison in an accessible matrix", () => {
    render(examples.find((example) => example.name === "Sides")!.render());
    const matrix = screen.getByRole("table", { name: "Sheet sides" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["right", "left", "bottom"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(3);
    fireEvent.click(within(matrix).getByRole("button", { name: "bottom" }));
    expect(screen.getByRole("dialog", { name: "From the bottom" })).toHaveAttribute("data-side", "bottom");
  });
});
