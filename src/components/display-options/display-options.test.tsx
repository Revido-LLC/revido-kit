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
});
