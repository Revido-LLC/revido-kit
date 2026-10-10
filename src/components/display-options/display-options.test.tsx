// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};

describe("DisplayOptions", () => {
  it("toggles row properties as pills and marks the view customised", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Display" })).not.toHaveAttribute("data-active");
    press(screen.getByRole("button", { name: "Display" }));
    const labels = screen.getByRole("button", { name: "Labels" });
    expect(labels).toHaveAttribute("aria-pressed", "false");
    press(labels);
    expect(onChange).toHaveBeenLastCalledWith({ groupBy: "status", properties: ["assignee", "points", "labels"] });
    // The open panel hides the page from assistive tech, the trigger included.
    expect(screen.getByRole("button", { name: "Display, customised", hidden: true })).toHaveAttribute("data-active", "true");
  });

  it("treats property order as irrelevant and resets to the default", () => {
    const onChange = vi.fn();
    render(<Harness initial={{ groupBy: "status", properties: ["points", "assignee"] }} onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Display" })).toBeInTheDocument();
    press(screen.getByRole("button", { name: "Display" }));
    expect(screen.getByRole("button", { name: "Reset to default" })).toBeDisabled();
    press(screen.getByRole("button", { name: "Story points" }));
    press(screen.getByRole("button", { name: "Reset to default" }));
    expect(onChange).toHaveBeenLastCalledWith(DEFAULT);
  });

  it("offers empty groups only while grouped", () => {
    render(<Harness />);
    press(screen.getByRole("button", { name: "Display" }));
    expect(screen.getByRole("switch", { name: "Show empty groups" })).toBeInTheDocument();
  });
});
