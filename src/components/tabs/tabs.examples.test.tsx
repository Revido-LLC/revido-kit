// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./tabs.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(screen.queryByRole("tabpanel")).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: "Activity" }));
    expect(screen.getByRole("tab", { name: "Activity" })).toHaveAttribute("aria-selected", "true");
  });

  it("keeps the full comparison in an accessible matrix", () => {
    render(examples.find((example) => example.name === "Sizes and icons")!.render());
    const matrix = screen.getByRole("table", { name: "Tabs sizes and icons" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["sm", "md"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(2);
    const compact = within(matrix).getByRole("tablist", { name: "Layout sm" });
    fireEvent.click(within(compact).getByRole("tab", { name: "Board" }));
    expect(within(compact).getByRole("tab", { name: "Board" })).toHaveAttribute("aria-selected", "true");
    expect(within(matrix).getByRole("tablist", { name: "Layout md" })).toHaveTextContent("List Board");
  });
});
