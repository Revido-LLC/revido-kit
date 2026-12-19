// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FilterBar, FilterButton, isFilterActive, type FilterField, type FilterValue } from "./filter-bar";

afterEach(cleanup);

const FIELDS: FilterField[] = [
  {
    id: "status",
    label: "Status",
    group: "Properties",
    options: [
      { value: "todo", label: "Todo", count: 2, leading: { kind: "status", category: "todo" } },
      { value: "doing", label: "In progress", count: 5, leading: { kind: "status", category: "in-progress" } },
      { value: "done", label: "Done", count: 9, leading: { kind: "status", category: "done" } },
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
  it("disables triggers, chips and clear actions without emitting changes", () => {
    const onChange = vi.fn();
    render(<FilterBar fields={FIELDS} value={{ status: { values: ["doing"] } }} onChange={onChange} isDisabled />);
    for (const button of screen.getAllByRole("button")) {
      expect(button).toBeDisabled();
      fireEvent.click(button);
    }
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("disables an already-open picker when a request starts and blocks value changes", () => {
    const onChange = vi.fn();
    const value = { status: { values: ["doing"] } };
    const view = render(<FilterBar fields={FIELDS} value={value} onChange={onChange} />);
    press(screen.getByRole("button", { name: "Filter, 1 active" }));
    view.rerender(<FilterBar fields={FIELDS} value={value} onChange={onChange} isDisabled />);
    expect(screen.getByPlaceholderText("Filter…")).toBeDisabled();
    expect(screen.getByPlaceholderText("Search status…")).toBeDisabled();
    const todo = valuesPane().getByRole("option", { name: /Todo/ });
    expect(todo).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(todo);
    expect(onChange).not.toHaveBeenCalled();
  });
  it("keeps the status leading consistent in a chip and checked value row", () => {
    render(<Harness initial={{ status: { values: ["doing"] } }} />);
    const chip = screen.getByRole("group", { name: /Status is In progress/ });
    const chipLeading = within(chip).getByRole("button", { name: "In progress" }).querySelector('[data-slot="option-leading"]');
    expect(chipLeading).toHaveClass("size-(--size-step-4)");
    expect(chipLeading).toHaveAttribute("data-kind", "status");
    expect(chipLeading?.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    press(screen.getByRole("button", { name: "Filter, 1 active" }));
    const row = valuesPane().getByRole("option", { name: /In progress/ });
    expect(row).toHaveAttribute("aria-checked", "true");
    expect(row.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
    expect(row.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(row.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    expect(row.querySelectorAll('[data-slot="option-selection"]')).toHaveLength(1);
    expect(row.querySelector('[data-slot="option-item-content"]')?.firstElementChild).toHaveAttribute("data-slot", "option-selection");
    expect(row.querySelector('[data-slot="option-selection"]')).toHaveAttribute("data-mode", "multiple");
    expect(row).toHaveTextContent("5");
  });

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
  it("edits a free-value field with its own control and labels the chip with formatValue", () => {
    const onChange = vi.fn();
    const fields: FilterField[] = [
      {
        id: "minPoints",
        label: "Min points",
        options: [],
        renderValueControl: ({ value, onValueChange }) => (
          <input aria-label="Minimum points" value={value} onChange={(e) => onValueChange(e.target.value)} />
        ),
        formatValue: (v) => `≥ ${v} SP`,
      },
    ];
    function Free() {
      const [value, setValue] = useState<FilterValue>({});
      return <FilterBar fields={fields} value={value} onChange={(n) => { setValue(n); onChange(n); }} />;
    }
    render(<Free />);
    press(screen.getByRole("button", { name: "Filter" }));
    const valuePane = document.querySelector('[data-slot="filter-value-control"]');
    expect(valuePane).toHaveClass("border-0", "min-w-0", "shadow-none");
    fireEvent.change(screen.getByLabelText("Minimum points"), { target: { value: "5" } });
    expect(onChange).toHaveBeenLastCalledWith({ minPoints: { operator: "is", values: ["5"] } });
    expect(screen.getByRole("group", { name: /Min points is ≥ 5 SP/, hidden: true })).toBeInTheDocument();
  });

  it("does not count a field at its default values as an active filter", () => {
    const fields: FilterField[] = [{ ...FIELDS[0]!, defaultValues: ["todo", "doing"] }];
    render(<FilterBar fields={fields} value={{ status: { values: ["doing", "todo"] } }} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Filter" })).not.toHaveAttribute("data-active");
    expect(screen.queryByRole("group", { name: "Active filters" })).toBeNull();
  });

  it("pages remote search results and shows a search error", () => {
    const onNext = vi.fn();
    const fields: FilterField[] = [
      {
        id: "member",
        label: "Member",
        options: [{ value: "a", label: "Ana" }],
        onSearchChange: () => {},
        searchError: "Search is unavailable",
        pagination: { hasNext: true, hasPrevious: false, onNext, onPrevious: () => {} },
      },
    ];
    render(<FilterBar fields={fields} value={{}} onChange={() => {}} />);
    press(screen.getByRole("button", { name: "Filter" }));
    expect(valuesPane().getByRole("alert")).toHaveTextContent("Search is unavailable");
    expect(valuesPane().getByRole("button", { name: "Previous results" })).toBeDisabled();
    press(valuesPane().getByRole("button", { name: "Next results" }));
    expect(onNext).toHaveBeenCalled();
  });
});

describe("FilterButton size", () => {
  it("is sm by default and follows size, count badge included", () => {
    const { rerender } = render(<FilterButton fields={FIELDS} value={{}} onChange={() => undefined} />);
    expect(screen.getByRole("button", { name: "Filter" })).toHaveClass("h-control-height-sm");
    rerender(<FilterButton size="md" fields={FIELDS} value={{ status: { values: ["todo"] } }} onChange={() => undefined} />);
    const button = screen.getByRole("button", { name: /Filter, 1 active/ });
    expect(button).toHaveClass("h-control-height-md");
    expect(button).not.toHaveClass("h-control-height-sm");
    expect(within(button).getByText("1")).toHaveClass("text-xs");
  });
});

describe("FilterBar alignment", () => {
  it("keeps the field-row chevron at the end and vertically centered, with and without a count", () => {
    const { rerender } = render(<FilterBar fields={FIELDS} value={{}} onChange={() => undefined} />);
    press(screen.getByRole("button", { name: "Filter" }));
    const assertRow = (pill: string | null) => {
      const row = fieldsPane().getByRole("option", { name: /Status/ });
      const chevron = row.querySelector("svg")!;
      const label = within(row).getByText("Status");
      expect(label).toHaveClass("min-w-0", "flex-1", "truncate");
      expect(label.parentElement).toHaveClass("flex", "w-full", "min-w-0", "items-center", "gap-2");
      expect(chevron).toHaveClass("shrink-0");
      expect(chevron).not.toHaveClass("self-end");
      if (pill) expect(within(row).getByText(pill)).toBeInTheDocument();
    };
    assertRow(null);
    rerender(<FilterBar fields={FIELDS} value={{ status: { values: ["doing"] } }} onChange={() => undefined} />);
    assertRow("1");
  });

  it("pushes option counts to the end of the value row without bottom alignment", () => {
    render(<Harness />);
    press(screen.getByRole("button", { name: "Filter" }));
    const count = within(valuesPane().getByRole("option", { name: /In progress/ })).getByText("5");
    // The flex-1 label already consumes the free space, so the count sits at
    // the end without a margin and stays centered with the row.
    expect(count).toHaveClass("tabular-nums");
    expect(count).not.toHaveClass("self-end");
    expect(count.parentElement?.querySelector('[data-slot="option-text"]')).toHaveClass("flex-1");
  });

  it("keeps the footer selection text truncated and its buttons fixed", () => {
    render(<Harness initial={{ status: { values: ["doing"] } }} />);
    press(screen.getByRole("button", { name: "Filter, 1 active" }));
    const footer = document.querySelector<HTMLElement>('[data-slot="filter-picker-footer"]')!;
    const selected = within(footer).getByText("1 selected in Status");
    expect(selected).toHaveClass("min-w-0", "truncate", "tabular-nums");
    expect(selected).not.toHaveClass("self-end");
    // A flexible, end-aligned slot right-aligns the text without a margin and hides on narrow screens.
    expect(selected.parentElement).toHaveClass("flex", "min-w-0", "flex-1", "justify-end", "max-sm:hidden");
    expect(within(footer).getByRole("button", { name: "Clear all filters (1)" })).toHaveClass("shrink-0");
    expect(within(footer).getByRole("button", { name: "Clear" })).toHaveClass("shrink-0");
  });
});

/* jsdom has no layout engine: model the footer's flex row from the classes the
   component actually renders, then check the geometry invariants. */
const FOOTER_HEIGHT = 40;
const FOOTER_PADDING = 8;
const FOOTER_GAP = 8;

const classesOf = (el: Element) => new Set((el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean));
const hasClass = (el: Element, name: string) => classesOf(el).has(name);
const isHiddenAt = (el: Element, width: number) => hasClass(el, "hidden") || (width < 640 && hasClass(el, "max-sm:hidden"));
const intrinsicWidth = (el: HTMLElement) => (el.textContent ?? "").trim().length * 6 + 12;
const itemHeight = (el: HTMLElement) => (el.tagName === "BUTTON" ? 20 : 16);

function boxOf(el: HTMLElement, left: number, width: number): DOMRect {
  const height = itemHeight(el);
  // items-center centers every item; self-end aligns it to the row's bottom.
  const top = hasClass(el, "self-end") ? FOOTER_HEIGHT - height : (FOOTER_HEIGHT - height) / 2;
  return { x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON: () => ({}) } as DOMRect;
}

function footerBoxes(footer: HTMLElement, width: number): Map<HTMLElement, DOMRect> {
  const items = ([...footer.children] as HTMLElement[]).filter((el) => !isHiddenAt(el, width));
  const widths = items.map(intrinsicWidth);
  const available = width - FOOTER_PADDING * 2 - FOOTER_GAP * Math.max(0, items.length - 1);
  // Flex shrink: the text (min-w-0 truncate) gives way first, buttons only when
  // they lack shrink-0.
  let overflow = widths.reduce((sum, w) => sum + w, 0) - available;
  for (let i = 0; i < items.length && overflow > 0; i++) {
    if (hasClass(items[i]!, "shrink-0")) continue;
    const take = Math.min(overflow, widths[i]!);
    widths[i] = widths[i]! - take;
    overflow -= take;
  }
  let left = FOOTER_PADDING;
  return new Map(items.map((el, i) => {
    const box = boxOf(el, left, widths[i]!);
    left += widths[i]! + FOOTER_GAP;
    return [el, box] as const;
  }));
}

function expectVerticallyCentered(a: DOMRect, b: DOMRect) {
  expect(Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2)).toBeLessThanOrEqual(1);
}

function expectNoOverlap(a: DOMRect, b: DOMRect) {
  expect(a.right <= b.left || b.right <= a.left).toBe(true);
}

describe("FilterPicker footer geometry", () => {
  it.each([320, 640])("keeps the selection text centered and clear of the buttons at %ipx", (width) => {
    render(<Harness initial={{ status: { values: ["doing"] } }} />);
    press(screen.getByRole("button", { name: "Filter, 1 active" }));
    const footer = document.querySelector<HTMLElement>('[data-slot="filter-picker-footer"]')!;
    const boxes = footerBoxes(footer, width);
    const selected = within(footer).getByText("1 selected in Status");
    const buttons = within(footer).getAllByRole("button");

    for (const button of buttons) {
      const box = boxes.get(button)!;
      // Buttons keep their content width instead of being squeezed by the text.
      expect(box.width).toBeGreaterThanOrEqual(intrinsicWidth(button));
      expect(box.right).toBeLessThanOrEqual(width - FOOTER_PADDING);
    }
    for (let i = 0; i < buttons.length; i++) {
      for (let j = i + 1; j < buttons.length; j++) expectNoOverlap(boxes.get(buttons[i]!)!, boxes.get(buttons[j]!)!);
    }
    // Every visible item shares one vertical center (items-center, never self-end).
    const visible = [...boxes.values()];
    for (let i = 1; i < visible.length; i++) expectVerticallyCentered(visible[0]!, visible[i]!);

    if (width < 640) {
      // Phones hide the long text slot (and its flex gap) and keep the buttons.
      expect(isHiddenAt(selected.parentElement as HTMLElement, width)).toBe(true);
    } else {
      expect(isHiddenAt(selected.parentElement as HTMLElement, width)).toBe(false);
      const slot = boxes.get(selected.parentElement as HTMLElement)!;
      for (const button of buttons) {
        expectVerticallyCentered(slot, boxes.get(button)!);
        expectNoOverlap(slot, boxes.get(button)!);
      }
      expect(slot.right).toBeLessThanOrEqual(width - FOOTER_PADDING);
    }
  });
});

describe("FilterBar source guards", () => {
  it("has no self-end alignment in the field row or picker footer", () => {
    const source = readFileSync(resolve(process.cwd(), "src/components/filter-bar/filter-bar.tsx"), "utf8");
    expect(source).not.toMatch(/\bself-end\b/);
  });
});
