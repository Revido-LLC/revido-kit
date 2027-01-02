// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { useState } from "react";
import type { Key } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { touchTarget } from "../../lib/control-styles";
import { Button } from "../button/button";
import { Popover, PopoverTrigger } from "../popover/popover";
import { Select, SelectItem, SelectSection, type SelectItems } from "./select";

afterEach(cleanup);

const STATUSES: SelectItems = [
  {
    id: "open",
    title: "Open",
    items: [
      { id: "todo", label: "To do", leading: { kind: "status", category: "todo" } },
      { id: "doing", label: "In progress", leading: { kind: "status", category: "in-progress" }, description: "Someone is on it" },
    ],
  },
  { id: "closed", title: "Closed", items: [{ id: "done", label: "Done", leading: { kind: "status", category: "done" } }] },
];

function open(name: string) {
  const trigger = screen.getByRole("button", { name: new RegExp(name) });
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  fireEvent.keyUp(trigger, { key: "ArrowDown" });
  return screen.getByRole("listbox");
}

describe("Select", () => {
  it.each(["mouse", "touch"])("commits a real %s press exactly once", (pointerType) => {
    const onSelectionChange = vi.fn();
    render(<Select label="Status" items={[{ id: "doing", label: "Doing" }]} onSelectionChange={onSelectionChange} />);
    open("Status");
    expect(onSelectionChange).not.toHaveBeenCalled();
    const option = screen.getByRole("option", { name: "Doing" });
    const init = { pointerType, pointerId: 1, button: 0, buttons: 1, width: 1, height: 1, clientX: 1, clientY: 1 };
    fireEvent.pointerDown(option, init);
    fireEvent.pointerUp(option, { ...init, buttons: 0 });
    fireEvent.click(option, { ...init, detail: 1, buttons: 0 });
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith("doing");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("forwards role metadata to list rows and omits it from the selected value", () => {
    render(<Select label="Owner" defaultSelectedKey="ada" items={[{ id: "ada", label: "Ada", meta: "QA" }]} />);
    expect(screen.queryByText("QA")).toBeNull();
    const option = within(open("Owner")).getByRole("option", { name: "Ada" });
    expect(option).toHaveAccessibleDescription("QA");
    const chip = option.querySelector('[data-slot="badge"]');
    expect(chip).toHaveTextContent("QA");
    expect(chip).toHaveAttribute("aria-hidden", "true");
  });

  it("announces the role exactly once beside existing option descriptions", () => {
    render(<Select label="Owner" items={[{ id: "ada", label: "Ada", meta: "QA", description: "ada@revido.co", isDisabled: true, disabledReason: "Unavailable this week" }]} />);
    const option = within(open("Owner")).getByRole("option", { name: "Ada" });
    expect(option).toHaveAccessibleDescription("ada@revido.co Unavailable this week QA");
    const describedBy = option.getAttribute("aria-describedby")!.split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    expect(describedBy.match(/QA/g)).toHaveLength(1);
  });
  it("uses the same status leading in its selected value and option, with one trailing check", () => {
    render(<Select label="Status" items={STATUSES} defaultSelectedKey="doing" />);
    const trigger = screen.getByRole("button", { name: /Status/ });
    const triggerLead = trigger.querySelector('[data-slot="option-leading"]');
    expect(triggerLead).toHaveClass("size-(--size-step-4)");
    expect(triggerLead).toHaveAttribute("data-kind", "status");
    expect(triggerLead?.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    const item = within(open("Status")).getByRole("option", { name: /In progress/ });
    const content = item.querySelector('[data-slot="option-item-content"]');
    const leading = content?.querySelector('[data-slot="option-leading"]');
    expect(leading).toHaveClass("size-(--size-step-4)");
    expect(leading).toHaveAttribute("data-kind", "status");
    expect(leading?.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    expect(content?.querySelector('[data-slot="option-description"]')).toHaveTextContent("Someone is on it");
    expect(content?.querySelectorAll('[data-slot="option-selection"]')).toHaveLength(1);
    const selection = content?.querySelector('[data-slot="option-selection"]');
    expect(selection).toHaveAttribute("data-mode", "single");
    expect(selection?.previousElementSibling).not.toBeNull();
    expect(content?.lastElementChild).toBe(selection);
  });

  it("explains a disabled option and prevents it being selected", () => {
    const onSelectionChange = vi.fn();
    render(<Select label="Status" items={[{ id: "blocked", label: "Blocked", leading: { kind: "status", category: "blocked" }, isDisabled: true, disabledReason: "Resolve dependencies first" }]} onSelectionChange={onSelectionChange} />);
    const option = within(open("Status")).getByRole("option", { name: /Blocked/ });
    expect(option).toHaveAttribute("aria-disabled", "true");
    expect(option).toHaveAccessibleDescription("Resolve dependencies first");
    fireEvent.click(option);
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("exposes the reason when the parent disables an otherwise enabled option", () => {
    const onSelectionChange = vi.fn();
    render(<Select label="Status" disabledKeys={["done"]} items={[
      { id: "todo", label: "To do" },
      { id: "done", label: "Done", isDisabled: false, disabledReason: "Complete the tasks first" },
    ]} onSelectionChange={onSelectionChange} />);
    const done = within(open("Status")).getByRole("option", { name: "Done" });
    expect(done).toHaveAttribute("aria-disabled", "true");
    expect(done).toHaveAccessibleDescription("Complete the tasks first");
    fireEvent.click(done);
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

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
    expect(screen.getByRole("button", { name: /Status/ }).querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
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
          <SelectItem id="high" leading={{ kind: "priority", level: "high" }}>High</SelectItem>
          <SelectItem id="low" leading={{ kind: "priority", level: "low" }}>Low</SelectItem>
        </SelectSection>
      </Select>,
    );
    expect(screen.getByRole("button", { name: /Priority/ })).toHaveTextContent("High");
    expect(screen.getByRole("button", { name: /Priority/ }).className).toContain("h-control-height-sm");
    expect(screen.getByRole("button", { name: /Priority/ }).querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "priority");
    const selected = within(open("Priority")).getByRole("option", { name: "High" });
    expect(selected.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "priority");
  });

  it("accepts shared option sections with label and options", () => {
    render(<Select label="Status" items={[{ id: "active", label: "Active", options: [{ id: "doing", label: "In progress", leading: { kind: "status", category: "in-progress" } }] }]} />);
    const listbox = open("Status");
    expect(within(listbox).getByRole("group", { name: "Active" })).toBeInTheDocument();
    expect(within(listbox).getByRole("option", { name: "In progress" }).querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
  });

  it("gives the trigger an open surface cue and keeps the invalid border while open", () => {
    const { rerender } = render(<Select label="Status" items={STATUSES} />);
    const trigger = screen.getByRole("button", { name: /Status/ });
    expect(trigger).toHaveClass(
      "group-data-[open]/select:bg-background-hover",
      "group-data-[open]/select:border-ring",
      "group-data-[invalid]/select:border-destructive",
      "group-data-[invalid]/select:group-data-[open]/select:border-destructive",
      "duration-(--duration-fast)",
      "motion-reduce:transition-none",
    );
    const root = trigger.closest('[data-slot="select"]');
    expect(root).not.toHaveAttribute("data-open");
    open("Status");
    expect(root).toHaveAttribute("data-open", "true");
    rerender(<Select label="Status" items={STATUSES} isInvalid />);
    expect(root).toHaveAttribute("data-open", "true");
    expect(root).toHaveAttribute("data-invalid", "true");
    expect(trigger).toHaveClass("group-data-[invalid]/select:group-data-[open]/select:border-destructive");
  });
});

describe("Select shape", () => {
  it("trigger is control by default and pill on request", () => {
    const { container, rerender } = render(<Select aria-label="Status" items={STATUSES} />);
    expect(container.querySelector("[data-slot=select-trigger]")).toHaveClass("rounded-control");
    rerender(<Select aria-label="Status" items={STATUSES} shape="pill" />);
    expect(container.querySelector("[data-slot=select-trigger]")).toHaveClass("rounded-pill");
    expect(container.querySelector("[data-slot=select-trigger]")).not.toHaveClass("rounded-control");
  });
});

/** A real mouse press on `target`, as React Aria sees it: pointer down, up, click. */
function pressOn(target: Element) {
  const init = { pointerId: 1, pointerType: "mouse", button: 0, buttons: 1, width: 1, height: 1, clientX: 1, clientY: 1 };
  fireEvent.pointerDown(target, init);
  fireEvent.pointerUp(target, { ...init, buttons: 0 });
  fireEvent.click(target, { ...init, buttons: 0, detail: 1 });
}

const LAYOUTS: SelectItems = [
  { id: "board", label: "Board" },
  { id: "list", label: "List" },
];

describe("Select outside press", () => {
  it("closes the open list on a press outside it", async () => {
    render(<Select label="Layout" items={LAYOUTS} />);
    open("Layout");
    pressOn(document.body);
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  });

  it("closes inside a Popover and leaves the Popover for the next outside press", async () => {
    render(
      <PopoverTrigger>
        <Button>Display</Button>
        <Popover aria-label="Display options">
          <Select label="Layout" items={LAYOUTS} />
        </Popover>
      </PopoverTrigger>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Display" }));
    open("Layout");

    pressOn(document.body);
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    expect(screen.getByRole("dialog", { name: "Display options" })).toBeInTheDocument();

    pressOn(document.body);
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Display options" })).toBeNull());
  });

  it("leaves its own trigger to toggle the list", async () => {
    render(<Select label="Layout" items={LAYOUTS} />);
    open("Layout");
    // Like a menu, an open list is all there is for assistive tech.
    pressOn(screen.getByRole("button", { name: /Layout/, hidden: true }));
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  });
});

it("has 44px to press on touch screens, without a larger look", () => {
  render(<Select aria-label="Status" size="compact" items={STATUSES} />);
  expect(screen.getByRole("button")).toHaveClass("relative", ...touchTarget.split(" "), "h-control-height-sm");
});

it("documents its key props as the ones to use, not as deprecated", () => {
  const props = readFileSync("src/generated/docs/select.md", "utf8").split("\n").filter((line) => /^\| `(selectedKey|defaultSelectedKey|onSelectionChange)`/.test(line));
  expect(props).toHaveLength(3);
  for (const line of props) expect(line).not.toContain("Deprecated");
});

it("can leave out the mark of a required field, which stays required", () => {
  const field = (more: { hideRequiredMark?: boolean }) => <Select label="Plan" isRequired {...more} items={[{ id: "a", label: "A" }]} />;
  const { container, rerender } = render(field({}));
  const label = () => container.querySelector('[data-slot="field-label"]');
  expect(label()).toHaveClass("group-data-[required]/field:after:content-['*']");
  rerender(field({ hideRequiredMark: true }));
  expect(label()).not.toHaveClass("group-data-[required]/field:after:content-['*']");
  expect(label()).toHaveClass("group-data-[required]/field:after:content-none");
  expect(container.querySelector('[data-slot="select"]')).toHaveAttribute("data-required", "true");
});
