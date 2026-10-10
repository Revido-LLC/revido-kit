// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { FilterBar, isFilterActive, type FilterField, type FilterValue } from "./filter-bar";

beforeAll(() => {
  // cmdk keeps the active item in view; jsdom has no layout.
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
afterEach(cleanup);

const FIELDS: FilterField[] = [
  {
    id: "status",
    label: "Status",
    group: "Properties",
    options: [
      { value: "todo", label: "Todo", count: 2 },
      { value: "doing", label: "In progress", count: 5 },
      { value: "done", label: "Done", count: 9 },
    ],
  },
  {
    id: "priority",
    label: "Priority",
    group: "Properties",
    multiple: false,
    negatable: false,
    options: [
      { value: "high", label: "High" },
      { value: "low", label: "Low" },
    ],
  },
];

function Harness({ initial = {}, onChange }: { initial?: FilterValue; onChange?: (v: FilterValue) => void }) {
  const [value, setValue] = useState<FilterValue>(initial);
  return (
    <FilterBar
      fields={FIELDS}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};
const option = (name: RegExp | string) => screen.getByRole("option", { name });
const fieldsPane = () => within(screen.getByPlaceholderText("Filter…").closest<HTMLElement>("[cmdk-root]")!);
const valuesPane = () => within(document.querySelector<HTMLElement>('[data-slot="filter-values"]')!);

describe("FilterBar", () => {
  it("shows fields on the left and the highlighted field's values on the right", () => {
    render(<Harness />);
    press(screen.getByRole("button", { name: "Filter" }));
    expect(fieldsPane().getByText("Properties")).toBeInTheDocument();
    // First field previewed without a click, with counts.
    expect(valuesPane().getByRole("option", { name: /In progress/ })).toHaveTextContent("5");
    // Hovering another field swaps the right pane.
    fireEvent.pointerMove(fieldsPane().getByRole("option", { name: /Priority/ }));
    expect(valuesPane().getByRole("option", { name: /High/ })).toBeInTheDocument();
  });

  it("multi-selects values in the right pane and keeps the picker open", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    press(screen.getByRole("button", { name: "Filter" }));
    fireEvent.click(valuesPane().getByRole("option", { name: /In progress/ }));
    fireEvent.click(valuesPane().getByRole("option", { name: /Todo/ }));
    expect(onChange).toHaveBeenLastCalledWith({ status: { operator: "is", values: ["doing", "todo"] } });
    expect(screen.getByText("2 selected in Status")).toBeInTheDocument();
    expect(fieldsPane().getByRole("option", { name: /Status/ })).toHaveTextContent("2");
    press(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenLastCalledWith({});
  });

  it("clears every filter from the picker footer", () => {
    const onChange = vi.fn();
    render(<Harness initial={{ status: { values: ["doing"] }, priority: { values: ["high"] } }} onChange={onChange} />);
    press(screen.getByRole("button", { name: "Filter, 2 active" }));
    press(screen.getByRole("button", { name: "Clear all filters (2)" }));
    expect(onChange).toHaveBeenLastCalledWith({});
    expect(screen.getByRole("button", { name: "Clear all filters" })).toBeDisabled();
  });

  it("moves between panes with the arrow keys", () => {
    render(<Harness />);
    press(screen.getByRole("button", { name: "Filter" }));
    const fieldsInput = screen.getByPlaceholderText("Filter…");
    fireEvent.keyDown(fieldsInput, { key: "ArrowRight" });
    const valuesInput = screen.getByPlaceholderText("Search status…");
    expect(valuesInput).toHaveFocus();
    fireEvent.keyDown(valuesInput, { key: "ArrowLeft" });
    expect(fieldsInput).toHaveFocus();
  });

  it("shows active filters as chips with an operator and a value summary", () => {
    render(<Harness initial={{ status: { values: ["doing", "todo", "done"] } }} />);
    const chip = screen.getByRole("group", { name: /Status is any of/ });
    expect(chip).toHaveTextContent("In progress, Todo +1");
    expect(screen.getByRole("button", { name: "Filter, 1 active" })).toBeInTheDocument();
  });

  it("switches a chip to 'is not' from its operator menu", () => {
    const onChange = vi.fn();
    render(<Harness initial={{ status: { values: ["doing"] } }} onChange={onChange} />);
    press(within(screen.getByRole("group", { name: /Status is/ })).getByRole("button", { name: "is" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "is not" }));
    expect(onChange).toHaveBeenLastCalledWith({ status: { values: ["doing"], operator: "is-not" } });
  });

  it("keeps a single-select field to one value and shows a fixed operator", () => {
    const onChange = vi.fn();
    render(<Harness initial={{ priority: { values: ["high"] } }} onChange={onChange} />);
    const chip = screen.getByRole("group", { name: /Priority is High/ });
    expect(within(chip).queryByRole("button", { name: "is" })).toBeNull();
    press(within(chip).getByRole("button", { name: "High" }));
    fireEvent.click(option(/Low/));
    expect(onChange).toHaveBeenLastCalledWith({ priority: { operator: "is", values: ["low"] } });
  });

  it("removes one filter, or clears all", () => {
    const onChange = vi.fn();
    render(<Harness initial={{ status: { values: ["doing"] }, priority: { values: ["high"] } }} onChange={onChange} />);
    press(screen.getByRole("button", { name: "Remove Status filter" }));
    expect(onChange).toHaveBeenLastCalledWith({ priority: { values: ["high"] } });
    press(screen.getByRole("button", { name: "Clear filters" }));
    expect(onChange).toHaveBeenLastCalledWith({});
    expect(screen.queryByRole("group", { name: "Active filters" })).toBeNull();
  });

  it("searches values across fields from the first step", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    press(screen.getByRole("button", { name: "Filter" }));
    fireEvent.change(screen.getByPlaceholderText("Filter…"), { target: { value: "progress" } });
    fireEvent.click(fieldsPane().getByRole("option", { name: /In progress/ }));
    expect(onChange).toHaveBeenLastCalledWith({ status: { operator: "is", values: ["doing"] } });
  });

  it("returns to the fields with Backspace in an empty value search", () => {
    render(<Harness />);
    press(screen.getByRole("button", { name: "Filter" }));
    const valuesInput = screen.getByPlaceholderText("Search status…");
    valuesInput.focus();
    fireEvent.keyDown(valuesInput, { key: "Backspace" });
    expect(screen.getByPlaceholderText("Filter…")).toHaveFocus();
  });

  it("treats a field without values as inactive", () => {
    expect(isFilterActive(undefined)).toBe(false);
    expect(isFilterActive({ values: [] })).toBe(false);
    expect(isFilterActive({ values: ["x"] })).toBe(true);
  });
});
