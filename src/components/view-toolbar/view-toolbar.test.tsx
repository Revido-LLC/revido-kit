// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ViewToolbar } from "./view-toolbar";

afterEach(cleanup);

describe("ViewToolbar", () => {
  it("names the region and splits filters (start) from view actions (end)", () => {
    render(
      <ViewToolbar aria-label="Deal filters" actions={<span>Board/List</span>}>
        <span>Search</span>
        <span>Filter</span>
      </ViewToolbar>,
    );
    const toolbar = screen.getByRole("group", { name: "Deal filters" });
    const start = toolbar.querySelector('[data-slot="view-toolbar-start"]')!;
    const end = toolbar.querySelector('[data-slot="view-toolbar-actions"]')!;
    expect(within(start as HTMLElement).getByText("Filter")).toBeInTheDocument();
    expect(within(end as HTMLElement).getByText("Board/List")).toBeInTheDocument();
  });

  it("lets only the start group wrap; the end group keeps its size on the first line", () => {
    render(<ViewToolbar aria-label="Filters" actions={<span>View</span>}>Search</ViewToolbar>);
    const toolbar = screen.getByRole("group", { name: "Filters" });
    expect(toolbar.className).toContain("items-start");
    expect(toolbar.className).not.toContain("flex-wrap");
    const start = toolbar.querySelector('[data-slot="view-toolbar-start"]')!;
    expect(start.className).toContain("flex-wrap");
    expect(start.className).toContain("min-w-0");
    const end = toolbar.querySelector('[data-slot="view-toolbar-actions"]')!;
    expect(end.className).toContain("shrink-0");
    expect(end.className).not.toContain("flex-wrap");
  });

  it("renders no end group without actions", () => {
    render(<ViewToolbar aria-label="Filters">Search</ViewToolbar>);
    expect(screen.getByRole("group", { name: "Filters" }).querySelector('[data-slot="view-toolbar-actions"]')).toBeNull();
  });
});
