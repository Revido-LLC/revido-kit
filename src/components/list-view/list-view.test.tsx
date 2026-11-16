// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ListRow, ListRowGroup, ListView } from "./list-view";

afterEach(cleanup);

const ITEMS = [
  { id: "1", title: "Alpha" },
  { id: "2", title: "Beta" },
];

describe("ListView", () => {
  it("renders a status leading through the option renderer without duplicating its selection mark", () => {
    render(<ListView aria-label="Tasks" selectedKeys={["1"]}><ListRow id="1" title="Alpha" subtitle="Work has started" leading={{ kind: "status", category: "in-progress" }} /></ListView>);
    const row = screen.getByRole("row");
    expect(row.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
    expect(row.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(row.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "status");
    expect(row.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    expect(row.querySelector('[data-slot="option-description"]')).toHaveTextContent("Work has started");
    expect(row.querySelectorAll('[data-slot="option-selection"]')).toHaveLength(1);
  });

  it("renders rows and reports selection", () => {
    const onSelectionChange = vi.fn();
    render(
      <ListView aria-label="Tasks" items={ITEMS} onSelectionChange={onSelectionChange}>
        {(item) => <ListRow id={item.id} title={item.title} />}
      </ListView>,
    );
    expect(screen.getByRole("grid", { name: "Tasks" })).toBeTruthy();
    fireEvent.click(screen.getByText("Alpha"));
    expect(onSelectionChange).toHaveBeenCalled();
  });

  it("grows two-line rows instead of clipping them into a fixed 36px height", () => {
    render(
      <ListView aria-label="Tasks" items={ITEMS}>
        {(item) => <ListRow id={item.id} title={item.title} subtitle={item.id === "1" ? "REV-412" : undefined} />}
      </ListView>,
    );
    const [twoLine, oneLine] = screen.getAllByRole("row") as [HTMLElement, HTMLElement];
    expect(twoLine.getAttribute("data-lines")).toBe("2");
    expect(twoLine.className).toMatch(/\bmin-h-row\b/);
    expect(twoLine.className).toMatch(/\bpy-2\b/);
    expect(twoLine.className).not.toMatch(/(^|\s)h-row(\s|$)/);
    expect(twoLine.querySelector('[data-slot="option-item-content"]')).toHaveClass("items-start");
    expect(oneLine.querySelector('[data-slot="option-item-content"]')).toHaveClass("items-center");
    expect(oneLine.getAttribute("data-lines")).toBe("1");
  });

  it("renders a group heading", () => {
    render(<ListRowGroup label="Done" count={4} />);
    expect(screen.getByText("Done")).toBeTruthy();
    expect(screen.getByText("4")).toBeTruthy();
  });
});
