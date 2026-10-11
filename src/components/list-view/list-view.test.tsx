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
    expect(oneLine.getAttribute("data-lines")).toBe("1");
  });

  it("renders a group heading", () => {
    render(<ListRowGroup label="Done" count={4} />);
    expect(screen.getByText("Done")).toBeTruthy();
    expect(screen.getByText("4")).toBeTruthy();
  });
});
