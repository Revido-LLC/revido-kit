// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import type { Key } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Select, SelectItem, SelectSection, type SelectItems } from "./select";

afterEach(cleanup);

const STATUSES: SelectItems = [
  {
    id: "open",
    title: "Open",
    items: [
      { id: "todo", label: "To do", dot: "var(--foreground-tertiary)" },
      { id: "doing", label: "In progress", dot: "var(--warning)", description: "Someone is on it" },
    ],
  },
  { id: "closed", title: "Closed", items: [{ id: "done", label: "Done", dot: "var(--success)" }] },
];

function open(name: string) {
  const trigger = screen.getByRole("button", { name: new RegExp(name) });
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  fireEvent.keyUp(trigger, { key: "ArrowDown" });
  return screen.getByRole("listbox");
}

describe("Select", () => {
  it("shows the placeholder, opens a sectioned list and selects with the keyboard", () => {
    const onSelectionChange = vi.fn();
    render(<Select label="Status" items={STATUSES} onSelectionChange={onSelectionChange} />);
    expect(screen.getByRole("button", { name: /Status/ })).toHaveTextContent("Select…");
    const listbox = open("Status");
    expect(within(listbox).getAllByRole("group")).toHaveLength(2);
    // Layering comes from the z-popover token, not React Aria's inline z-index.
    expect((listbox.closest(".z-popover") as HTMLElement).style.zIndex).toBe("");
    expect(within(listbox).getByText("Someone is on it")).toBeInTheDocument();
    fireEvent.click(within(listbox).getByRole("option", { name: /In progress/ }));
    expect(onSelectionChange).toHaveBeenCalledWith("doing");
    expect(screen.getByRole("button", { name: /Status/ })).toHaveTextContent("In progress");
    expect(screen.getByRole("button", { name: /Status/ }).querySelector('[data-slot="select-dot"]')).not.toBeNull();
  });

  it("is controlled through selectedKey", () => {
    function Controlled() {
      const [key, setKey] = useState<Key | null>("done");
      return <Select aria-label="Status" items={STATUSES} selectedKey={key} onSelectionChange={setKey} />;
    }
    render(<Controlled />);
    expect(screen.getByRole("button", { name: /Status/ })).toHaveTextContent("Done");
    const listbox = open("Status");
    expect(within(listbox).getByRole("option", { name: /Done/ })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(within(listbox).getByRole("option", { name: /To do/ }));
    expect(screen.getByRole("button", { name: /Status/ })).toHaveTextContent("To do");
  });

  it("accepts hand-written SelectItem children", () => {
    render(
      <Select aria-label="Priority" defaultSelectedKey="high" size="compact">
        <SelectSection title="Priority">
          <SelectItem id="high">High</SelectItem>
          <SelectItem id="low">Low</SelectItem>
        </SelectSection>
      </Select>,
    );
    expect(screen.getByRole("button", { name: /Priority/ })).toHaveTextContent("High");
    expect(screen.getByRole("button", { name: /Priority/ }).className).toContain("h-control-compact");
  });
});
