// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DisplayOptions, type DisplayValue } from "./display-options";

import { KitProvider } from "../../providers/kit-provider";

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
const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};
const open = () => press(screen.getByRole("button", { name: /^Display/ }));
const panel = () => within(screen.getByRole("dialog", { name: "Display options" }));
/** Opens a setting's Select and picks an option. */
const pick = (setting: RegExp, option: string) => {
  press(panel().getByRole("button", { name: setting }));
  fireEvent.click(screen.getByRole("option", { name: option }));
};

describe("DisplayOptions", () => {
  it("localizes the customised trigger and popover accessible names", () => {
    render(<KitProvider motion={false} locale="nl-NL" messages={{ "{label}, customised": "{label}, aangepast", "Display options": "Weergaveopties", "Grouping": "Groepering", "Reset to default": "Standaard herstellen" }}>
      <DisplayOptions label="Weergave" groupOptions={[{ id: "status", label: "Status" }]} value={{ groupBy: "status", properties: [] }} defaultValue={{ properties: [] }} onChange={vi.fn()} />
    </KitProvider>);
    press(screen.getByRole("button", { name: "Weergave, aangepast" }));
    const dialog = within(screen.getByRole("dialog", { name: "Weergaveopties" }));
    expect(dialog.getByRole("button", { name: /Groepering/ })).toBeInTheDocument();
    expect(dialog.getByRole("button", { name: "Standaard herstellen" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Display options" })).toBeNull();
  });
  it("preserves the leading kind in setting dropdowns and property chips", () => {
    const current: DisplayValue = { layout: "board", properties: ["labels"] };
    render(<DisplayOptions
      layouts={[{ id: "board", label: "Board", leading: { kind: "icon", icon: <svg data-testid="board-icon" /> } }, { id: "list", label: "List" }]}
      properties={[{ id: "labels", label: "Labels", leading: { kind: "color", color: "var(--primary)" } }]}
      value={current}
      defaultValue={current}
      onChange={vi.fn()}
    />);
    open();
    const layout = panel().getByRole("button", { name: /Layout/ });
    expect(layout.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(layout.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
    const property = panel().getByRole("button", { name: "Labels", pressed: true });
    expect(property.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
    expect(property.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(property.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "color");
    press(layout);
    const board = screen.getByRole("option", { name: "Board" });
    expect(board.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
    expect(board.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
  });

  it("shows every setting as one labelled row with its current value", () => {
    render(<Harness />);
    open();
    expect(panel().getByRole("button", { name: /Grouping/ })).toHaveTextContent("Status");
    expect(panel().getByRole("button", { name: "Assignee", pressed: true })).toBeInTheDocument();
    expect(panel().getByRole("button", { name: "Labels", pressed: false })).toBeInTheDocument();
    // Nothing to reset while the view is at its defaults.
    expect(panel().queryByRole("button", { name: "Reset to default" })).toBeNull();
  });

  it("toggles row properties and marks the view customised", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Display" })).not.toHaveAttribute("data-active");
    open();
    fireEvent.click(panel().getByRole("button", { name: "Labels" }));
    expect(onChange).toHaveBeenLastCalledWith({ groupBy: "status", properties: ["assignee", "points", "labels"] });
    // The open panel hides the page from assistive tech, the trigger included.
    expect(screen.getByRole("button", { name: "Display, customised", hidden: true })).toHaveAttribute("data-active", "true");
  });

  it("changes grouping, offers empty groups only while grouped, and resets", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    open();
    expect(panel().getByRole("switch", { name: "Show empty groups" })).toBeInTheDocument();
    pick(/Grouping/, "No grouping");
    expect(onChange).toHaveBeenLastCalledWith({ groupBy: undefined, properties: ["assignee", "points"] });
    expect(panel().queryByRole("switch", { name: "Show empty groups" })).toBeNull();
    press(panel().getByRole("button", { name: "Reset to default" }));
    expect(onChange).toHaveBeenLastCalledWith(DEFAULT);
  });

  it("never leaves a phantom indent on switch rows: icon-led or flush-left", () => {
    render(
      <DisplayOptions
        groupOptions={[{ id: "status", label: "Status" }]}
        toggles={[{ id: "archived", label: "Archived" }]}
        value={{ groupBy: "status", properties: [] }}
        defaultValue={{ groupBy: "status", properties: [] }}
        onChange={() => {}}
      />,
    );
    open();
    const empty = panel().getByRole("switch", { name: "Show empty groups" }).closest("[data-slot=switch]")!;
    const archived = panel().getByRole("switch", { name: "Archived" }).closest("[data-slot=switch]")!;
    expect(empty.querySelector("svg")).not.toBeNull();
    expect(archived.querySelector("svg")).toBeNull();
    for (const row of [empty, archived]) {
      expect(row.className).toContain("px-3");
      expect(row.className).not.toContain("pl-9");
    }
  });

  it("treats property order as irrelevant", () => {
    render(<Harness initial={{ groupBy: "status", properties: ["points", "assignee"] }} />);
    expect(screen.getByRole("button", { name: "Display" })).not.toHaveAttribute("data-active");
  });

  it("switches the layout from its dropdown (same control as every setting) and shows only the given settings", () => {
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
    open();
    expect(panel().queryByRole("radiogroup")).toBeNull();
    expect(panel().getByRole("button", { name: /Layout/ })).toHaveTextContent("Board");
    pick(/Layout/, "List");
    expect(onChange).toHaveBeenLastCalledWith({ layout: "list", properties: [] });
    expect(panel().queryByRole("button", { name: /Grouping/ })).toBeNull();
    expect(panel().queryByRole("button", { name: /Ordering/ })).toBeNull();
  });

  it("orders by a field and flips the direction with one button", () => {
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
    open();
    expect(panel().getByRole("button", { name: /Ordering/ })).toHaveTextContent("Updated");
    pick(/Ordering/, "Value");
    expect(onChange).toHaveBeenLastCalledWith({ properties: [], ordering: { field: "value", direction: "desc" } });
    press(panel().getByRole("button", { name: "Descending" }));
    expect(onChange).toHaveBeenLastCalledWith({ properties: [], ordering: { field: "value", direction: "asc" } });
    expect(panel().getByRole("button", { name: "Ascending" })).toBeInTheDocument();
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
    open();
    fireEvent.click(panel().getByRole("switch", { name: "Show archived" }));
    expect(onChange).toHaveBeenLastCalledWith({ properties: [], options: ["archived"] });
  });

  it("can name the layout row (e.g. View) and require a grouping", () => {
    function NamedHarness() {
      const [value, setValue] = useState<DisplayValue>({ layout: "feature", groupBy: "member", properties: [] });
      return (
        <DisplayOptions
          layoutLabel="View"
          layouts={[{ id: "feature", label: "Feature SP" }, { id: "qa", label: "QA SP" }]}
          groupOptions={[{ id: "member", label: "Member" }, { id: "feature", label: "Feature" }]}
          groupingRequired
          value={value}
          defaultValue={{ layout: "feature", groupBy: "member", properties: [] }}
          onChange={setValue}
        />
      );
    }
    render(<NamedHarness />);
    open();
    expect(panel().getByRole("button", { name: /View/ })).toHaveTextContent("Feature SP");
    press(panel().getByRole("button", { name: /Grouping/ }));
    expect(screen.queryByRole("option", { name: "No grouping" })).toBeNull();
    expect(screen.getByRole("option", { name: "Feature" })).toBeInTheDocument();
  });

  it("has no direction button for orderings that already imply one (Manual order)", () => {
    function ManualHarness() {
      const [value, setValue] = useState<DisplayValue>({ properties: [], ordering: { field: "manual", direction: "asc" } });
      return (
        <DisplayOptions
          orderings={[
            { id: "manual", label: "Manual order", directional: false },
            { id: "created", label: "Created" },
          ]}
          value={value}
          defaultValue={{ properties: [], ordering: { field: "manual", direction: "asc" } }}
          onChange={setValue}
        />
      );
    }
    render(<ManualHarness />);
    open();
    expect(panel().queryByRole("button", { name: /^(Ascending|Descending)$/ })).toBeNull();
    pick(/Ordering/, "Created");
    expect(panel().getByRole("button", { name: "Ascending" })).toBeInTheDocument();
  });

  it("adds extra dropdown settings (e.g. Zoom) that count towards customised", () => {
    const onChange = vi.fn();
    function SettingsHarness() {
      const [value, setValue] = useState<DisplayValue>({ properties: [], settings: { zoom: "week" } });
      return (
        <DisplayOptions
          settings={[
            { id: "zoom", label: "Zoom", options: [{ id: "week", label: "Week" }, { id: "month", label: "Month" }] },
          ]}
          value={value}
          defaultValue={{ properties: [], settings: { zoom: "week" } }}
          onChange={(next) => { setValue(next); onChange(next); }}
        />
      );
    }
    render(<SettingsHarness />);
    open();
    expect(panel().getByRole("button", { name: /Zoom/ })).toHaveTextContent("Week");
    pick(/Zoom/, "Month");
    expect(onChange).toHaveBeenLastCalledWith({ properties: [], settings: { zoom: "month" } });
    expect(screen.getByRole("button", { name: "Display, customised", hidden: true })).toBeInTheDocument();
  });
});

describe("DisplayOptions size", () => {
  it("is sm by default and follows size", () => {
    const { rerender } = render(<Harness />);
    expect(screen.getByRole("button", { name: /Display/ })).toHaveClass("h-control-height-sm");
    rerender(<DisplayOptions size="md" value={DEFAULT} defaultValue={DEFAULT} onChange={() => undefined} />);
    expect(screen.getByRole("button", { name: /Display/ })).toHaveClass("h-control-height-md");
  });
});
