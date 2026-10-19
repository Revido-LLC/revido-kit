// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./status-icon.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("compares all fifteen workflow statuses in both colour modes", () => {
    render(examples.find((example) => example.name === "Workflow positions")!.render());
    for (const mode of ["Light", "Dark"]) {
      const group = screen.getByRole("group", { name: `${mode} workflow statuses` });
      expect(group).toHaveClass(mode.toLowerCase());
      const icons = group.querySelectorAll('[data-slot="status-icon"]');
      expect(icons).toHaveLength(15);
      expect(within(group).getByText("Blocked")).toBeInTheDocument();
      expect(within(group).getByText("Deployed")).toBeInTheDocument();
      expect(within(group).getByText("Cancelled")).toBeInTheDocument();
      expect(new Set([...icons].map((icon) => icon.getAttribute("style"))).size).toBe(15);
    }
  });

  it("provides a compact, meaningful preview", () => {
    const { container } = render(meta.preview!());
    expect(screen.getByText("Todo")).toBeInTheDocument();
    expect(screen.getByText("In progress")).toBeInTheDocument();
    expect(screen.getByText("Done")).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="status-icon"]')).toHaveLength(3);
  });

  it("keeps the full comparison in an accessible matrix", () => {
    render(examples.find((example) => example.name === "Categories")!.render());
    const matrix = screen.getByRole("table", { name: "StatusIcon categories" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["Backlog", "Todo", "In progress", "In review", "Done", "Cancelled", "Blocked"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(7);
    expect(matrix.querySelectorAll('[data-slot="status-icon"]')).toHaveLength(7);
    expect(matrix.querySelector('[data-category="blocked"]')).toBeInTheDocument();
  });
});
