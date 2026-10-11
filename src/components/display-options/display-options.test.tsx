// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DisplayOptions, type DisplayValue } from "./display-options";

afterEach(cleanup);

const DEFAULT: DisplayValue = { groupBy: "status", properties: ["assignee", "points"] };

function Harness({ initial = DEFAULT, onChange }: { initial?: DisplayValue; onChange?: (v: DisplayValue) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <DisplayOptions
      groupOptions={[{ id: "status", label: "Status" }, { id: "assignee", label: "Assignee" }]}
      properties={[{ id: "assignee", label: "Assignee" }, { id: "points", label: "Story points" }, { id: "labels", label: "Labels" }]}
      value={value}
      defaultValue={DEFAULT}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}
const section = (name: RegExp) => screen.getByRole("option", { name });
const choice = (name: string) =>
  within(document.querySelector<HTMLElement>('[data-slot="display-choices"]')!).getByRole("option", { name });
const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};

describe("DisplayOptions", () => {
  it("lists sections on the left with their current setting, choices on the right", () => {
    render(<Harness />);
    press(screen.getByRole("button", { name: "Display" }));
    expect(section(/Grouping/)).toHaveTextContent("Status");
    expect(section(/Properties/)).toHaveTextContent("2 of 3");
    expect(choice("Status")).toHaveAttribute("aria-checked", "true");
    fireEvent.pointerMove(section(/Properties/));
    expect(choice("Labels")).toHaveAttribute("aria-checked", "false");
  });

  it("toggles row properties (multi-select) and marks the view customised", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Display" })).not.toHaveAttribute("data-active");
    press(screen.getByRole("button", { name: "Display" }));
    fireEvent.pointerMove(section(/Properties/));
    fireEvent.click(choice("Labels"));
    expect(onChange).toHaveBeenLastCalledWith({ groupBy: "status", properties: ["assignee", "points", "labels"] });
    // The open panel hides the page from assistive tech, the trigger included.
    expect(screen.getByRole("button", { name: "Display, customised", hidden: true })).toHaveAttribute("data-active", "true");
  });

  it("changes grouping, offers empty groups only while grouped, and resets", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    press(screen.getByRole("button", { name: "Display" }));
    expect(screen.getByRole("switch", { name: "Show empty groups" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset to default" })).toBeDisabled();
    fireEvent.click(choice("No grouping"));
    expect(onChange).toHaveBeenLastCalledWith({ groupBy: undefined, properties: ["assignee", "points"] });
    expect(screen.queryByRole("switch", { name: "Show empty groups" })).toBeNull();
    press(screen.getByRole("button", { name: "Reset to default" }));
    expect(onChange).toHaveBeenLastCalledWith(DEFAULT);
  });

  it("treats property order as irrelevant", () => {
    render(<Harness initial={{ groupBy: "status", properties: ["points", "assignee"] }} />);
    expect(screen.getByRole("button", { name: "Display" })).not.toHaveAttribute("data-active");
  });
  it("switches the layout from the segment at the top and counts it as customised", () => {
    const onChange = vi.fn();
    function LayoutHarness() {
      const [value, setValue] = useState<DisplayValue>({ layout: "board", properties: [] });
      return (
        <DisplayOptions
          layouts={[{ id: "board", label: "Board" }, { id: "list", label: "List" }]}
          value={value}
          defaultValue={{ layout: "board", properties: [] }}
          onChange={(next) => { setValue(next); onChange(next); }}
        />
      );
    }
    render(<LayoutHarness />);
    press(screen.getByRole("button", { name: "Display" }));
    const layout = screen.getByRole("radiogroup", { name: "Layout" });
    fireEvent.click(within(layout).getByRole("radio", { name: "List" }));
    expect(onChange).toHaveBeenLastCalledWith({ layout: "list", properties: [] });
    // No grouping/properties given → no such sections.
    expect(screen.queryByRole("option", { name: /Grouping/ })).toBeNull();
    expect(screen.queryByRole("option", { name: /Properties/ })).toBeNull();
  });

  it("orders by a field with a direction, and shows it in the section summary", () => {
    const onChange = vi.fn();
    function OrderHarness() {
      const [value, setValue] = useState<DisplayValue>({ properties: [], ordering: { field: "updated", direction: "desc" } });
      return (
        <DisplayOptions
          orderings={[{ id: "updated", label: "Updated" }, { id: "value", label: "Value" }]}
          value={value}
          defaultValue={{ properties: [], ordering: { field: "updated", direction: "desc" } }}
          onChange={(next) => { setValue(next); onChange(next); }}
        />
      );
    }
    render(<OrderHarness />);
    press(screen.getByRole("button", { name: "Display" }));
    expect(section(/Ordering/)).toHaveTextContent("Updated ↓");
    fireEvent.click(choice("Value"));
    expect(onChange).toHaveBeenLastCalledWith({ properties: [], ordering: { field: "value", direction: "desc" } });
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Direction" })).getByRole("radio", { name: "Ascending" }));
    expect(onChange).toHaveBeenLastCalledWith({ properties: [], ordering: { field: "value", direction: "asc" } });
  });

  it("turns view options on and off (e.g. Show archived)", () => {
    const onChange = vi.fn();
    function OptionsHarness() {
      const [value, setValue] = useState<DisplayValue>({ properties: [], options: [] });
      return (
        <DisplayOptions
          toggles={[{ id: "archived", label: "Show archived" }]}
          value={value}
          defaultValue={{ properties: [], options: [] }}
          onChange={(next) => { setValue(next); onChange(next); }}
        />
      );
    }
    render(<OptionsHarness />);
    press(screen.getByRole("button", { name: "Display" }));
    expect(section(/Options/)).toHaveTextContent("0 on");
    fireEvent.click(choice("Show archived"));
    expect(onChange).toHaveBeenLastCalledWith({ properties: [], options: ["archived"] });
  });
});
