// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ViewToolbar } from "./view-toolbar";

afterEach(cleanup);

describe("ViewToolbar", () => {
  it("names the region and puts Display in its own slot right after the start controls", () => {
    render(
      <ViewToolbar aria-label="Deal filters" display={<button>Display</button>}>
        <span>Search</span>
        <button>Filter</button>
      </ViewToolbar>,
    );
    const toolbar = screen.getByRole("group", { name: "Deal filters" });
    const start = toolbar.querySelector('[data-slot="view-toolbar-start"]')!;
    const display = toolbar.querySelector('[data-slot="view-toolbar-display"]')!;
    expect(within(start as HTMLElement).getByText("Filter")).toBeInTheDocument();
    expect(within(display as HTMLElement).getByText("Display")).toBeInTheDocument();
    // Filter and Display are adjacent: Display follows the start group directly.
    expect(start.nextElementSibling).toBe(display);
  });

  it("does not push Display to the right edge, and never wraps it apart from the first line", () => {
    render(<ViewToolbar aria-label="Filters" display={<span>View</span>}>Search</ViewToolbar>);
    const toolbar = screen.getByRole("group", { name: "Filters" });
    expect(toolbar.className).toContain("flex-wrap");
    const display = toolbar.querySelector('[data-slot="view-toolbar-display"]')!;
    expect(display.className).toContain("shrink-0");
    expect(display.className).toContain("order-1");
    expect(display.className).toContain("shrink-0");
  });

  it("keeps trailing actions (Export…) on the right, after Display", () => {
    render(
      <ViewToolbar aria-label="Filters" display={<span>View</span>} actions={<button>Export</button>}>
        Search
      </ViewToolbar>,
    );
    const toolbar = screen.getByRole("group", { name: "Filters" });
    const display = toolbar.querySelector('[data-slot="view-toolbar-display"]')!;
    const actions = toolbar.querySelector('[data-slot="view-toolbar-actions"]')!;
    expect(within(actions as HTMLElement).getByText("Export")).toBeInTheDocument();
    expect(actions).toHaveClass("flex-1", "justify-end");
    expect(actions.className).toContain("shrink-0");
    expect(actions.className).toContain("order-1");
    expect(display.nextElementSibling).toBe(actions);
  });

  it("puts active filters on their own line across the whole toolbar width", () => {
    render(
      <ViewToolbar aria-label="Filters" display={<span>View</span>} filters={<span>Owner is Ana</span>}>
        Search
      </ViewToolbar>,
    );
    const row = screen.getByText("Owner is Ana").closest('[data-slot="view-toolbar-filters"]')!;
    expect(row.className).toContain("basis-full");
    expect(row.className).toContain("order-2");
  });

  it("renders no display or actions group when neither is given", () => {
    render(<ViewToolbar aria-label="Filters">Search</ViewToolbar>);
    const toolbar = screen.getByRole("group", { name: "Filters" });
    expect(toolbar.querySelector('[data-slot="view-toolbar-display"]')).toBeNull();
    expect(toolbar.querySelector('[data-slot="view-toolbar-actions"]')).toBeNull();
  });
});
