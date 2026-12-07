// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SortMenu, type SortOption, type SortValue } from "./sort-menu";

afterEach(cleanup);

const OPTIONS: SortOption[] = [
  { id: "updated", label: "Updated", directionLabels: ["Oldest first", "Newest first"] as [string, string] },
  { id: "priority", label: "Priority", leading: { kind: "priority", level: "high" } },
];
const DEFAULT: SortValue = { field: "updated", direction: "desc" };

function Harness({ initial = DEFAULT, onChange }: { initial?: SortValue; onChange?: (v: SortValue) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <SortMenu
      options={OPTIONS}
      value={value}
      defaultValue={DEFAULT}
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

describe("SortMenu", () => {
  it("renders each field, direction and reset action with the shared item layout", () => {
    render(<Harness />);
    press(screen.getByRole("button", { name: /Sort/ }));
    const priority = screen.getByRole("menuitemradio", { name: "Priority" });
    expect(priority.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(priority.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "priority");
    for (const name of ["Oldest first", "Newest first"]) {
      const direction = screen.getByRole("menuitemradio", { name });
      expect(direction.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
      expect(direction.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
    }
    const reset = screen.getByRole("menuitem", { name: "Reset to default" });
    expect(reset).toHaveAttribute("aria-disabled", "true");
    expect(reset.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
  });

  it("reads as a quiet Sort while the default order applies", () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Sort: default order" });
    expect(trigger).toHaveTextContent("Sort");
    expect(trigger).not.toHaveAttribute("data-active");
  });

  it("shows the applied field and direction once changed", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    press(screen.getByRole("button", { name: /Sort/ }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Priority" }));
    expect(onChange).toHaveBeenLastCalledWith({ field: "priority", direction: "desc" });
    const trigger = screen.getByRole("button", { name: "Sort: Priority, Descending" });
    expect(trigger).toHaveAttribute("data-active", "true");
    expect(trigger).toHaveTextContent("Priority");
  });

  it("uses field-specific direction words and resets to the default", () => {
    const onChange = vi.fn();
    render(<Harness initial={{ field: "updated", direction: "asc" }} onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Sort: Updated, Oldest first" })).toBeInTheDocument();
    press(screen.getByRole("button", { name: /Sort/ }));
    expect(screen.getByRole("menuitemradio", { name: "Newest first" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("menuitem", { name: "Reset to default" }));
    expect(onChange).toHaveBeenLastCalledWith(DEFAULT);
  });
});

describe("SortMenu size", () => {
  it("is sm by default and follows size", () => {
    const { rerender } = render(<SortMenu options={OPTIONS} value={DEFAULT} defaultValue={DEFAULT} onChange={() => undefined} />);
    expect(screen.getByRole("button", { name: /Sort/ })).toHaveClass("h-control-height-sm");
    rerender(<SortMenu size="md" options={OPTIONS} value={DEFAULT} defaultValue={DEFAULT} onChange={() => undefined} />);
    expect(screen.getByRole("button", { name: /Sort/ })).toHaveClass("h-control-height-md");
  });
});
