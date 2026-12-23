// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { StatGroup } from "./stat-group";
import { examples } from "./stat-group.examples";

afterEach(cleanup);

describe("StatGroup", () => {
  it("renders semantic label/value rows with an empty marker", () => {
    const { container } = render(<StatGroup layout="rows" items={[{ label: "Steps", value: 3 }, { label: "Hours", value: null }]} />);
    const group = container.querySelector('[data-slot="stat-group"]')!;
    expect(group.tagName).toBe("DL");
    expect(group).toHaveAttribute("data-layout", "rows");
    expect(container.querySelectorAll("dt, dd")).toHaveLength(4);
    expect(container.querySelector('[data-slot="stat-group-item"][data-empty="true"]')).toHaveTextContent("Hours—");
  });
  it("keeps units quiet, includes them in the full-value hint, and omits them for missing values", async () => {
    const { container } = render(<StatGroup items={[{ label: "Estimate", value: "4–7", unit: "SP" }, { label: "Recorded", value: null, unit: "SP" }]} />);
    const unit = container.querySelector('[data-slot="stat-group-unit"]');
    expect(unit).toHaveTextContent("SP");
    expect(unit).toHaveClass("text-foreground-tertiary", "font-normal", "text-2xs");
    expect(container.querySelectorAll('[data-slot="stat-group-unit"]')).toHaveLength(1);
    const tile = screen.getByRole("group", { name: "Estimate" });
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => tile.focus());
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Estimate: 4–7 SP");
  });
  it("shows a pressed state while Space is held on a metric tile", () => {
    render(<StatGroup items={[{ label: "Completed", value: "7 SP", hint: "Completed delivery work." }]} />);
    const tile = screen.getByRole("group", { name: "Completed" });
    act(() => tile.focus());
    fireEvent.keyDown(tile, { key: " " });
    expect(tile).toHaveAttribute("data-pressed", "true");
    fireEvent.keyUp(tile, { key: " " });
    expect(tile).not.toHaveAttribute("data-pressed");
  });
  it("provides rail fixtures with editable local state and disabled settings", () => {
    render(<>{examples.find(example => example.name === "Tracking rail states")!.render()}</>);
    const enabled = within(screen.getByTestId("tracking-rail-enabled"));
    const disabled = within(screen.getByTestId("tracking-rail-disabled"));
    const billable = enabled.getByRole("switch", { name: "Billable" });
    fireEvent.click(billable);
    expect(billable).not.toBeChecked();
    expect(disabled.getByRole("switch", { name: "Billable" })).toBeDisabled();
    expect(disabled.getByRole("button", { name: "Dates" })).toBeDisabled();
    expect(enabled.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "11");
  });
  it("includes long values in the whole tile tooltip", async () => {
    render(<StatGroup items={[{ label: "Estimate", value: <span>120–180 <span>SP</span></span>, valueText: "120–180 SP", hint: "Edit task estimates." }]} />);
    const tile = screen.getByRole("group", { name: "Estimate" });
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => tile.focus());
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Estimate: 120–180 SP. Edit task estimates.");
  });
  it("pairs numbers with labels on one divided surface, preserving zero and empty values", () => {
    const { container } = render(<StatGroup aria-label="Tracking metrics" items={[
      { label: "Estimate", value: null }, { label: "Recorded", value: 0 }, { label: "Completed", value: "7 SP" },
    ]} />);
    expect(screen.getByRole("group", { name: "Tracking metrics" }).tagName).toBe("DIV");
    // Each tile is a named group; a `dl` may not contain groups, and `dt`/`dd` may not live outside one.
    expect(container.querySelector("dl, dt, dd")).toBeNull();
    const tiles = container.querySelectorAll('[data-slot="stat-group-item"]');
    expect(tiles).toHaveLength(3);
    expect(tiles.item(0).querySelector('[data-slot="stat-group-value"]')).toHaveTextContent("—");
    expect(tiles.item(1).querySelector('[data-slot="stat-group-value"]')).toHaveTextContent("0");
    expect(tiles.item(2).querySelector('[data-slot="stat-group-value"]')).toHaveTextContent("7 SP");
    for (const tile of tiles) expect(tile).toHaveClass("grow", "min-w-0", "after:bg-border-subtle", "before:bg-border-subtle");
    expect(tiles.item(0).querySelector('[data-slot="stat-group-label"]')).toHaveClass("text-2xs", "order-last");
    expect(tiles.item(0).querySelector('[data-slot="stat-group-value"]')).toHaveClass("text-sm", "tabular-nums", "whitespace-nowrap");
    expect(tiles.item(0).querySelector('[data-slot="stat-group-value"]')).not.toHaveClass("truncate");
  });

  it("wraps labels instead of cutting them off and exposes the hint from the whole tile", () => {
    const { container } = render(<StatGroup items={[
      { label: "Estimate", value: "4 SP", hint: "Edit the tasks to change this estimate." },
      { label: "Recorded", value: "3 SP", hint: "Time recorded against the tasks." },
      { label: "Completed", value: "2 SP", hint: "Confirmed completed story points." },
    ]} />);
    const tiles = container.querySelectorAll<HTMLElement>('[data-slot="stat-group-item"]');
    for (const tile of tiles) {
      expect(tile.tagName).toBe("DIV");
      expect(tile).toHaveAttribute("tabindex", "0");
      expect(tile).toHaveClass("grow", "min-w-0");
      const label = tile.querySelector('[data-slot="stat-group-label"]')!;
      expect(label).toHaveClass("text-balance");
      expect(label.className).not.toMatch(/(?:^|\s)(?:truncate|whitespace-nowrap)(?:\s|$)/);
      expect(tile.querySelector('[data-slot="stat-group-value"]')).toHaveClass("text-sm", "font-medium", "tabular-nums");
      expect(tile).toHaveClass("hover:bg-background-hover", "active:bg-background-active", "focus-visible:ring-2", "focus-visible:ring-ring");
    }
    expect(screen.queryByRole("button")).toBeNull();
    expect(tiles.item(0)).toHaveAttribute("role", "group");
    expect(tiles.item(0)).toHaveAttribute("aria-label", "Estimate");
  });

  it("fits its container: one row when there is room, two per row when not, with dividers between neighbours", () => {
    const { container } = render(<StatGroup items={[
      { label: "Fee so far", value: "$1,417.50" }, { label: "If they finish their list", value: "$1,417.50" },
      { label: "Funding", value: "100%" }, { label: "Carried in", value: "0" },
    ]} />);
    expect(container.querySelector('[data-slot="stat-group"]')).toHaveClass("@container/stat-group", "flex-wrap");
    const tiles = [...container.querySelectorAll<HTMLElement>('[data-slot="stat-group-item"]')];
    // Narrow: two per row. The left tile of each pair rules off its neighbour; only the first row is underlined.
    expect(tiles.map((tile) => tile.classList.contains("basis-1/2"))).toEqual([true, true, true, true]);
    expect(tiles.map((tile) => tile.classList.contains("after:block"))).toEqual([true, false, true, false]);
    expect(tiles.map((tile) => tile.classList.contains("before:block"))).toEqual([true, true, false, false]);
    // From the four-tile breakpoint: one row, a rule before every next tile, no underlines.
    expect(tiles.map((tile) => tile.classList.contains("@md/stat-group:basis-0"))).toEqual([true, true, true, true]);
    expect(tiles.map((tile) => tile.classList.contains("@md/stat-group:after:block"))).toEqual([true, true, true, false]);
    for (const tile of tiles) expect(tile).toHaveClass("@md/stat-group:before:hidden");
    // Inset hairlines: a tile's rounded hover surface never bends a divider.
    for (const tile of tiles) expect(tile).not.toHaveClass("border-r");
  });

  it("lets an odd last tile fill the final row alone, and keeps two tiles side by side", () => {
    const { container } = render(<StatGroup items={[{ label: "Estimate", value: "4 SP" }, { label: "Recorded", value: "3 SP" }, { label: "Completed", value: "2 SP" }]} />);
    const three = [...container.querySelectorAll<HTMLElement>('[data-slot="stat-group-item"]')];
    expect(three.map((tile) => tile.classList.contains("after:block"))).toEqual([true, false, false]);
    expect(three.map((tile) => tile.classList.contains("before:block"))).toEqual([true, true, false]);
    expect(three.map((tile) => tile.classList.contains("@sm/stat-group:after:block"))).toEqual([true, true, false]);
    cleanup();
    const { container: pair } = render(<StatGroup items={[{ label: "Estimate", value: "4 SP" }, { label: "Recorded", value: "3 SP" }]} />);
    const two = [...pair.querySelectorAll<HTMLElement>('[data-slot="stat-group-item"]')];
    expect(two.map((tile) => [tile.classList.contains("basis-0"), tile.classList.contains("after:block")])).toEqual([[true, true], [true, false]]);
  });

  it("exposes the source hint on tile keyboard focus and dismisses with Escape", async () => {
    const { container } = render(<StatGroup items={[{ label: "Estimate", value: "4 SP", hint: "Edit the tasks to change this estimate." }]} />);
    const tile = container.querySelector<HTMLElement>('[data-slot="stat-group-item"]')!;
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => tile.focus());
    expect(tile).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Edit the tasks to change this estimate.");
    expect(tile).toHaveClass("bg-background-selected");
    expect(tile).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
    fireEvent.keyDown(tile, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(tile).not.toHaveClass("bg-background-selected");
  });

  it("allows an editable value without nesting controls in a clickable tile", () => {
    const edit = vi.fn();
    render(<StatGroup items={[{ label: "Recorded", value: <Button variant="ghost" onPress={edit}>7 SP</Button> }]} />);
    fireEvent.click(screen.getByRole("button", { name: "7 SP" }));
    expect(edit).toHaveBeenCalledOnce();
  });

  it("keeps an editable value independent from its focusable hint tile", async () => {
    const edit = vi.fn();
    const { container } = render(<StatGroup items={[{
      label: "Recorded",
      value: <Button variant="ghost" onPress={edit}>7 SP</Button>,
      hint: "Record time to update the recorded measurement.",
    }]} />);
    const tile = container.querySelector<HTMLElement>('[data-slot="stat-group-item"]')!;
    const value = screen.getByRole("button", { name: "7 SP" });
    expect(tile.tagName).toBe("DIV");
    expect(tile).not.toHaveAttribute("role", "button");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => tile.focus());
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Record time to update the recorded measurement.");
    expect(edit).not.toHaveBeenCalled();
    fireEvent.click(value);
    expect(edit).toHaveBeenCalledOnce();
  });
});
