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

  it("keeps search, Filter and the view actions on the first line", () => {
    render(<ViewToolbar aria-label="Filters" actions={<span>View</span>}>Search</ViewToolbar>);
    const toolbar = screen.getByRole("group", { name: "Filters" });
    expect(toolbar.className).toContain("flex-wrap");
    const end = toolbar.querySelector('[data-slot="view-toolbar-actions"]')!;
    expect(end.className).toContain("shrink-0");
    expect(end.className).toContain("ml-auto");
    expect(end.className).toContain("order-1");
  });

  it("puts active filters on their own line across the whole toolbar width", () => {
    render(
      <ViewToolbar aria-label="Filters" actions={<span>View</span>} filters={<span>Owner is Ana</span>}>
        Search
      </ViewToolbar>,
    );
    const row = screen.getByText("Owner is Ana").closest('[data-slot="view-toolbar-filters"]')!;
    expect(row.className).toContain("basis-full");
    expect(row.className).toContain("order-2");
  });

  it("renders no end group without actions", () => {
    render(<ViewToolbar aria-label="Filters">Search</ViewToolbar>);
    expect(screen.getByRole("group", { name: "Filters" }).querySelector('[data-slot="view-toolbar-actions"]')).toBeNull();
  });
});
