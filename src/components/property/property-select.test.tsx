// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { personOption, type OptionLeading } from "../option/option";
import { PropertySelect } from "./property-select";
import { PropertyGrid } from "./property-field";
import { PropertyRailContext } from "../../lib/property-context";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });
// React Aria distinguishes real pointer presses from virtual clicks.
const pointerPress = (element: HTMLElement, pointerType: "mouse" | "touch" = "mouse") => {
  const init = { pointerType, pointerId: 1, button: 0, buttons: 1, width: 1, height: 1, clientX: 1, clientY: 1 };
  fireEvent.pointerDown(element, init);
  fireEvent.pointerUp(element, { ...init, buttons: 0 });
  fireEvent.click(element, { ...init, buttons: 0, detail: 1 });
};
const keyPress = (element: HTMLElement, key: string) => {
  fireEvent.keyDown(element, { key });
  fireEvent.keyUp(element, { key });
};
const open = (button: HTMLElement) => {
  fireEvent.keyDown(button, { key: "Enter" });
  fireEvent.keyUp(button, { key: "Enter" });
};

describe("PropertySelect", () => {
  it("sets empty state on the field and trigger from the selected value", () => {
    const props = { label: "QA", options: [{ id: "ready", label: "Ready" }], onChange: vi.fn() };
    const { container, rerender } = render(<PropertySelect {...props} value={null} layout="field" />);
    expect(container.querySelector('[data-slot="property-select"]')).toHaveAttribute("data-empty", "true");
    expect(screen.getByRole("button", { name: "QA: Select…" })).toHaveAttribute("data-empty", "true");
    rerender(<PropertySelect {...props} value="ready" layout="field" />);
    expect(container.querySelector('[data-slot="property-select"]')).not.toHaveAttribute("data-empty");
    expect(screen.getByRole("button", { name: "QA: Ready" })).not.toHaveAttribute("data-empty");
  });
  it("keeps wrapped rail pickers and their error messages on the shared grid tracks", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertyGrid><div className="flex flex-col gap-1"><PropertySelect label="Reviewer" layout="field" value={null} options={[]} allowNone noneLabel="Unassigned" onChange={vi.fn()} /><p role="alert">Couldn&apos;t save the reviewer.</p></div></PropertyGrid></PropertyRailContext.Provider>);
    const grid = container.querySelector('[data-slot="property-grid"]')!;
    expect(grid).toHaveClass("[&>div:has(>[data-slot=property-select])]:grid", "[&>div:has(>[data-slot=property-select])]:grid-cols-subgrid", "[&>div>[data-slot=property-select]~p]:col-span-full", "[&>div>p:has(~[data-slot=property-select])]:col-span-full");
    expect(screen.getByRole("button", { name: "Reviewer: Unassigned" })).toHaveAttribute("title", "Reviewer: Unassigned");
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't save the reviewer.");
  });

  const statuses = [{ id: "triage", label: "Triage" }, { id: "doing", label: "In Progress" }, { id: "locked", label: "Locked", isDisabled: true }];

  it("reveals the complete selected value in its title instead of only the field label", () => {
    const options = [
      personOption({ id: "alex", name: "Alexandria Benjamin-Rodriguez" }),
      personOption({ id: "ana", name: "Ana Costa" }),
    ];
    const { rerender } = render(<PropertySelect label="Reviewer" layout="field" value="alex" options={options} onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Reviewer: Alexandria Benjamin-Rodriguez" })).toHaveAttribute("title", "Reviewer: Alexandria Benjamin-Rodriguez");
    rerender(<PropertySelect label="Reviewer" layout="field" value="ana" options={options} onChange={vi.fn()} />);
    const trigger = screen.getByRole("button", { name: "Reviewer: Ana Costa" });
    expect(trigger).toHaveAttribute("title", "Reviewer: Ana Costa");
    expect(trigger).not.toHaveAttribute("title", "Reviewer");
  });

  it("reveals complete empty and unassigned value labels in the trigger title", () => {
    const { rerender } = render(<PropertySelect label="Client" layout="field" value={null} options={[]} onChange={vi.fn()} placeholder="Add company" />);
    expect(screen.getByRole("button", { name: "Client: Add company" })).toHaveAttribute("title", "Client: Add company");
    rerender(<PropertySelect label="Milestone" layout="field" value={null} options={[]} onChange={vi.fn()} allowNone noneLabel="No milestone assigned" />);
    const trigger = screen.getByRole("button", { name: "Milestone: No milestone assigned" });
    expect(trigger).toHaveAttribute("title", "Milestone: No milestone assigned");
    expect(trigger).not.toHaveAttribute("title", "Milestone");
  });

  it("reveals all selected labels when the closed multiple-value chip shows overflow", () => {
    render(<PropertySelect label="Labels" selectionMode="multiple" value={["review", "checks"]} options={[{ id: "review", label: "Review discrepancy before QA" }, { id: "checks", label: "Eight checks remaining" }]} onChange={vi.fn()} />);
    const trigger = screen.getByRole("button", { name: "Labels: Review discrepancy before QA, Eight checks remaining" });
    expect(trigger).toHaveTextContent("Review discrepancy before QA+1");
    expect(trigger).toHaveAttribute("title", "Labels: Review discrepancy before QA, Eight checks remaining");
  });

  it("uses the shared rail tracks for a direct field select and caps its label", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertyGrid><PropertySelect label="Reviewer" layout="field" value={null} options={[]} onChange={vi.fn()} allowNone noneLabel="Unassigned" /></PropertyGrid></PropertyRailContext.Provider>);
    const select = container.querySelector('[data-slot="property-select"]')!;
    const label = select.querySelector('[data-slot="property-label"]')!;
    expect(select).toHaveClass("grid", "grid-cols-subgrid", "col-span-full");
    expect(select).not.toHaveClass("flex");
    expect(label).toHaveClass("max-w-(--size-step-28)", "min-w-0");
    expect(label).not.toHaveClass("w-(--size-step-32)");
    expect(label).toHaveAttribute("for", screen.getByRole("button", { name: "Reviewer: Unassigned" }).id);
    expect(screen.getByRole("button", { name: "Reviewer: Unassigned" })).toHaveAttribute("title", "Reviewer: Unassigned");
  });

  it("uses two independent rail tracks for a direct field select without a PropertyGrid", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertySelect label="Reviewer" layout="field" value={null} options={[]} onChange={vi.fn()} allowNone noneLabel="Unassigned" /></PropertyRailContext.Provider>);
    const select = container.querySelector('[data-slot="property-select"]')!;
    expect(select).toHaveClass("grid");
    expect(select).not.toHaveClass("grid-cols-subgrid");
    expect(select).toHaveStyle({ gridTemplateColumns: "var(--record-label-width, var(--size-step-28)) minmax(0, 1fr)" });
    expect(select.querySelector('[data-slot="property-label"]')).toHaveClass("max-w-(--size-step-28)");
  });

  it("shows only the 14px selected status in an xs icon trigger and preserves the picker", () => {
    const onChange = vi.fn();
    const { container } = render(<PropertySelect label="Status" presentation="icon" size="xs" value="doing" onChange={onChange} options={[
      { id: "doing", label: "In progress", leading: { kind: "status", category: "in-progress", progress: 0.25 } },
      { id: "done", label: "Done", leading: { kind: "status", category: "done" } },
    ]} />);
    const trigger = screen.getByRole("button", { name: "Status: In progress" });
    expect(container.querySelector('[data-slot="property-select"]')).toHaveAttribute("data-presentation", "icon");
    expect(trigger).toHaveClass("size-control-height-sm", "p-0", "justify-center");
    expect(trigger).toHaveClass("border", "border-transparent");
    expect(trigger).not.toHaveClass("border-input");
    expect(trigger).not.toHaveClass("w-fit");
    expect(trigger.querySelector('[data-slot="option-label"]')).toBeNull();
    expect(trigger.querySelector(".lucide-chevron-down")).toBeNull();
    expect(trigger.querySelector('[data-slot="status-icon"]')).toHaveAttribute("width", "14");
    expect(trigger.querySelector('[data-slot="status-icon"]')).toHaveStyle({ "--status-progress": "0.25" });
    expect(trigger).toHaveAttribute("title", "Status: In progress");
    open(trigger);
    pointerPress(screen.getByRole("option", { name: "Done" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("done");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("shows a 20px person avatar or a 14px priority glyph without text or field labels", () => {
    const { rerender } = render(<PropertySelect label="Assignee" layout="field" presentation="icon" size="xs" value="ana" onChange={vi.fn()} options={[personOption({ id: "ana", name: "Ana Costa" })]} />);
    let trigger = screen.getByRole("button", { name: "Assignee: Ana Costa" });
    expect(trigger.querySelector('[data-slot="avatar"]')).toHaveClass("size-(--size-step-5)");
    expect(trigger.querySelector('[data-slot="option-label"]')).toBeNull();
    expect(screen.queryByText("Assignee")).toBeNull();
    rerender(<PropertySelect label="Priority" presentation="icon" size="xs" value="high" onChange={vi.fn()} options={[{ id: "high", label: "High", leading: { kind: "priority", level: "high" } }]} />);
    trigger = screen.getByRole("button", { name: "Priority: High" });
    expect(trigger.querySelector('[data-slot="property-icon-value"]')).toHaveClass("size-(--size-step-3-5)", "[&_svg]:size-(--size-step-3-5)");
    expect(trigger.querySelector('[data-slot="priority-icon"]')).toHaveAttribute("data-level", "high");
    expect(within(trigger).queryByText("High")).toBeNull();
  });

  it("retains an accessible empty fallback and disabled reason in icon presentation", () => {
    render(<PropertySelect label="Assignee" presentation="icon" size="xs" value={null} options={[]} onChange={vi.fn()} allowNone noneLabel="Unassigned" isDisabled disabledReason="Assignment locked" />);
    const trigger = screen.getByRole("button", { name: "Assignee: Unassigned" });
    expect(trigger.querySelector("svg")).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-disabled", "true");
    expect(trigger).toHaveAccessibleDescription("Assignment locked");
    expect(trigger).toHaveAttribute("title", "Assignee: Unassigned — Assignment locked");
    open(trigger);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("uses the property icon for an unassigned icon trigger while None stays neutral in the list", () => {
    render(<PropertySelect label="Assignee" presentation="icon" size="xs" icon={<svg data-testid="person-fallback" />} value={null} options={[]} onChange={vi.fn()} allowNone noneLabel="Unassigned" />);
    const trigger = screen.getByRole("button", { name: "Assignee: Unassigned" });
    expect(within(trigger).getByTestId("person-fallback")).toBeInTheDocument();
    open(trigger);
    expect(within(screen.getByRole("option", { name: "Unassigned" })).queryByTestId("person-fallback")).toBeNull();
  });

  it.each([false, true])("commits one mouse press with search=%s", (searchable) => {
    const onChange = vi.fn();
    render(<PropertySelect label="Status" options={statuses} value="triage" onChange={onChange} searchable={searchable} />);
    open(screen.getByRole("button", { name: "Status: Triage" }));
    expect(onChange).not.toHaveBeenCalled();
    pointerPress(screen.getByRole("option", { name: "In Progress" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("doing");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it.each([false, true])("commits one touch tap with search=%s", (searchable) => {
    const onChange = vi.fn();
    render(<PropertySelect label="Status" options={statuses} value="triage" onChange={onChange} searchable={searchable} />);
    open(screen.getByRole("button", { name: "Status: Triage" }));
    pointerPress(screen.getByRole("option", { name: "In Progress" }), "touch");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("doing");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it.each(["Enter", " "])("commits %s only after keyboard focus navigation", async (key) => {
    const onChange = vi.fn();
    render(<PropertySelect label="Status" options={statuses} value="triage" onChange={onChange} />);
    open(screen.getByRole("button", { name: "Status: Triage" }));
    await waitFor(() => expect(screen.getByRole("option", { name: "Triage" })).toHaveFocus());
    expect(onChange).not.toHaveBeenCalled();
    keyPress(screen.getByRole("option", { name: "Triage" }), "ArrowDown");
    await waitFor(() => expect(screen.getByRole("option", { name: "In Progress" })).toHaveFocus());
    expect(onChange).not.toHaveBeenCalled();
    keyPress(screen.getByRole("option", { name: "In Progress" }), key);
    expect(onChange).toHaveBeenCalledExactlyOnceWith("doing");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("navigates virtual focus in search without committing until Enter", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Status" options={statuses} value="triage" onChange={onChange} searchable />);
    open(screen.getByRole("button", { name: "Status: Triage" }));
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "In Progress" } });
    keyPress(search, "ArrowDown");
    expect(search).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
    keyPress(search, "Enter");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("doing");
  });

  it("closes a press on the selected option without saving it again", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Status" options={statuses} value="triage" onChange={onChange} />);
    open(screen.getByRole("button", { name: "Status: Triage" }));
    pointerPress(screen.getByRole("option", { name: "Triage" }));
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each(["mouse", "touch", "Enter", " "])("never commits disabled options via %s", (input) => {
    const onChange = vi.fn();
    render(<PropertySelect label="Status" options={statuses} value="triage" onChange={onChange} />);
    open(screen.getByRole("button", { name: "Status: Triage" }));
    const locked = screen.getByRole("option", { name: "Locked" });
    if (input === "mouse" || input === "touch") pointerPress(locked, input);
    else keyPress(locked, input);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("always searches people, autofocuses search, and filters grouped choices by email and role", async () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Assignee" searchable value="sam" onChange={onChange} allowNone noneLabel="Unassigned" options={[
      { id: "project", label: "In this project", options: [personOption({ id: "ada", name: "Ada", email: "ada@revido.co", role: "QA" })] },
      { id: "other", label: "Other people", options: [personOption({ id: "sam", name: "Sam", email: "sam@revido.co", role: "Sales" })] },
    ]} />);
    const chip = screen.getByRole("button", { name: "Assignee: Sam" });
    expect(within(chip).queryByText("Sales")).toBeNull();
    act(() => chip.focus());
    open(chip);
    const search = screen.getByRole("searchbox", { name: "Search assignee" });
    await waitFor(() => expect(search).toHaveFocus());
    expect(screen.getAllByRole("option")[0]).toHaveAccessibleName("Unassigned");
    expect(screen.getByRole("group", { name: "In this project" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Other people" })).toBeInTheDocument();
    expect(screen.getAllByText("In this project")).toHaveLength(1);
    expect(screen.getByRole("option", { name: "Ada" })).toHaveAccessibleDescription("QA");
    expect(screen.getByText("QA", { selector: '[data-slot="badge"]' })).toHaveAttribute("aria-hidden", "true");
    fireEvent.change(search, { target: { value: "sam@" } });
    expect(screen.getByRole("option", { name: /Sam/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Ada/ })).toBeNull();
    fireEvent.change(search, { target: { value: "qa" } });
    expect(screen.getByRole("option", { name: /Ada/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Sam/ })).toBeNull();
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyUp(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "Enter" });
    fireEvent.keyUp(search, { key: "Enter" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith("ada");
    expect(screen.queryByRole("listbox")).toBeNull();
    await waitFor(() => expect(chip).toHaveFocus());
  });

  it("aligns rail labels in a fixed single-line column and keeps the value chip to its content", () => {
    render(<PropertySelect label="Planned progress" layout="field" value="core" options={[{ id: "core", label: "Core" }]} onChange={vi.fn()} />);
    const chip = screen.getByRole("button", { name: "Planned progress: Core" });
    const field = chip.closest('[data-slot="property-select"]')!;
    const label = field.querySelector('[data-slot="property-label"]');
    expect(label).toHaveClass("w-(--size-step-32)", "shrink-0", "h-control-height-sm", "text-xs");
    expect(label).not.toHaveClass("uppercase", "tracking-wide");
    expect(label).toHaveAttribute("title", "Planned progress");
    expect(label?.querySelector("span")).toHaveClass("truncate");
    expect(chip).toHaveClass("w-fit", "justify-start");
    expect(chip).not.toHaveClass("w-full", "justify-between");
    expect(chip).toHaveClass("bg-transparent", "hover:bg-background-hover");
    expect(chip).not.toHaveClass("border", "border-input");
  });

  it("closes each independently opened picker when the same choice is picked again", () => {
    vi.spyOn(Date, "now").mockReturnValue(1000);
    const onChange = vi.fn();
    render(<PropertySelect label="Owner" value="ada" options={[personOption({ id: "ada", name: "Ada" })]} onChange={onChange} searchable />);
    const chip = screen.getByRole("button", { name: "Owner: Ada" });
    act(() => chip.focus());
    open(chip);
    pointerPress(screen.getByRole("option", { name: "Ada" }));
    expect(screen.queryByRole("listbox")).toBeNull();
    open(chip);
    pointerPress(screen.getByRole("option", { name: "Ada" }));
    expect(screen.queryByRole("listbox")).toBeNull();
    // Reopening and picking the current value must never repeat persistence.
    expect(onChange).not.toHaveBeenCalled();
  });
  const visuals: OptionLeading[] = [
    { kind: "status", category: "in-progress", color: "var(--warning)" },
    { kind: "avatar", name: "Ana Costa" },
    { kind: "priority", level: "high" },
    { kind: "color", color: "var(--success)" },
    { kind: "icon", icon: <svg data-testid="custom-icon" />, tone: "danger" },
    { kind: "avatar", name: "Revido", shape: "company" },
  ];

  it.each(visuals)("keeps $kind leading in the selected chip and list with identical metrics", (leading) => {
    render(<PropertySelect label="Property" icon={<svg data-testid="property-icon" />} value="selected" options={[{ id: "selected", label: "Selected", leading }]} onChange={vi.fn()} />);
    const chip = screen.getByRole("button", { name: "Property: Selected" });
    const visual = chip.querySelector('[data-slot="option-leading"]');
    expect(visual).toHaveClass("size-(--size-step-4)");
    expect(visual).toHaveAttribute("data-kind", leading.kind);
    expect(within(chip).queryByTestId("property-icon")).toBeNull();
    open(chip);
    const row = screen.getByRole("option", { name: "Selected" });
    expect(row.querySelector('[data-slot="option-leading"]')?.innerHTML).toBe(visual?.innerHTML);
    expect(row.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
  });

  it("shows the property's icon and placeholder when empty", () => {
    render(<PropertySelect label="Due date" icon={<svg data-testid="calendar" />} placeholder="Set due date" value={null} options={[]} onChange={vi.fn()} />);
    const chip = screen.getByRole("button", { name: "Due date: Set due date" });
    expect(within(chip).getByTestId("calendar").closest('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(chip).toHaveTextContent("Set due date");
    expect(chip).toHaveClass("border", "border-input", "h-control-height-sm", "rounded-button");
    expect(chip.querySelector('[data-slot="option-label"]')).toHaveClass("leading-4");
  });

  it("keeps avatar initials inside the same centred 16px leading box as icons", () => {
    render(<PropertySelect label="Assignee" value="ana" options={[personOption({ id: "ana", name: "Ana Costa" })]} onChange={vi.fn()} />);
    const chip = screen.getByRole("button", { name: "Assignee: Ana Costa" });
    expect(chip.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)", "items-center", "justify-center");
    expect(chip.querySelector('[data-slot="avatar"]')).toHaveClass("size-(--size-step-4)", "items-center", "justify-center");
    expect(chip.querySelector('[data-slot="avatar-fallback"]')).toHaveClass("leading-none", "items-center", "justify-center");
    expect(chip.querySelector('[data-slot="option-label"]')).toHaveClass("leading-4");
  });

  it("names an empty chip with the property icon, also when None is a choice", () => {
    render(<PropertySelect label="Assignee" icon={<svg data-testid="property-icon" />} value={null} options={[]} onChange={vi.fn()} allowNone noneLabel="Unassigned" />);
    const chip = screen.getByRole("button", { name: "Assignee: Unassigned" });
    expect(within(chip).getByTestId("property-icon")).toBeInTheDocument();
  });

  it("shows the property icon of an empty field once, beside its label", () => {
    render(<PropertySelect layout="field" label="Assignee" icon={<svg data-testid="property-icon" />} value={null} options={[]} onChange={vi.fn()} allowNone noneLabel="Unassigned" />);
    expect(screen.getAllByTestId("property-icon")).toHaveLength(1);
    expect(screen.getByTestId("property-icon").closest('[data-slot="property-label"]')).toBeInTheDocument();
  });

  it("uses a neutral None visual in both the chip and list without a property icon", () => {
    render(<PropertySelect label="Assignee" value={null} options={[]} onChange={vi.fn()} allowNone noneLabel="Unassigned" />);
    const chip = screen.getByRole("button", { name: "Assignee: Unassigned" });
    expect(chip.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
    expect(chip.querySelector('[data-slot="option-leading"] svg')).toHaveClass("text-foreground-tertiary");
    open(chip);
    expect(screen.getByRole("option", { name: "Unassigned" }).querySelector('[data-slot="option-leading"]')?.innerHTML).toBe(chip.querySelector('[data-slot="option-leading"]')?.innerHTML);
  });

  it("keeps the property icon in field labels and the selected visual beside the value", () => {
    render(<PropertySelect label="Status" layout="field" icon={<svg data-testid="property-icon" />} value="doing" options={[{ id: "doing", label: "In progress", leading: { kind: "status", category: "in-progress" } }]} onChange={vi.fn()} />);
    const chip = screen.getByRole("button", { name: "Status: In progress" });
    const label = screen.getByTestId("property-icon").closest('[data-slot="property-label"]');
    expect(label).toHaveTextContent("Status");
    expect(label).toHaveAttribute("for", chip.id);
    expect(chip.querySelector('[data-slot="option-leading"][data-kind="status"]')).toBeInTheDocument();
  });

  it("toggles multiple labels without closing, shows +2 overflow and announces every selected label", () => {
    function Demo() {
      const [value, setValue] = useState(["design"]);
      return <PropertySelect label="Labels" selectionMode="multiple" value={value} onChange={setValue} options={["design", "frontend", "billing"].map((id) => ({ id, label: id, leading: { kind: "color", color: "var(--primary)" } }))} />;
    }
    render(<Demo />);
    const chip = screen.getByRole("button", { name: "Labels: design" });
    open(chip);
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
    fireEvent.click(screen.getByRole("option", { name: "frontend" }));
    fireEvent.click(screen.getByRole("option", { name: "billing" }));
    expect(chip).toHaveTextContent("design+2");
    expect(chip).toHaveAccessibleName("Labels: design, frontend, billing");
    expect(screen.getByRole("option", { name: "frontend" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("option", { name: "design" }));
    expect(chip).toHaveTextContent("frontend+1");
    expect(chip.querySelector('[data-slot="option-color"]')).toBeInTheDocument();
  });

  it("clears multiple selection to [] using None and restores its neutral visual", () => {
    const onChange = vi.fn();
    function Demo() {
      const [value, setValue] = useState(["design"]);
      return <PropertySelect label="Labels" selectionMode="multiple" value={value} onChange={(next) => { onChange(next); setValue(next); }} options={[{ id: "design", label: "Design" }]} allowNone />;
    }
    render(<Demo />);
    open(screen.getByRole("button", { name: "Labels: Design" }));
    fireEvent.click(screen.getByRole("option", { name: "None" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith([]);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("option", { name: "None" }), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Labels: None" }).querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
  });

  it("preserves selected order when adding values that precede the first value in the option list", () => {
    function Demo() {
      const [value, setValue] = useState(["frontend"]);
      return <PropertySelect label="Labels" selectionMode="multiple" value={value} onChange={setValue} options={[{ id: "design", label: "Design" }, { id: "frontend", label: "Frontend" }]} />;
    }
    render(<Demo />);
    const chip = screen.getByRole("button", { name: "Labels: Frontend" });
    open(chip);
    fireEvent.click(screen.getByRole("option", { name: "Design" }));
    expect(chip).toHaveAccessibleName("Labels: Frontend, Design");
    expect(chip).toHaveTextContent("Frontend+1");
  });

  it("supports empty multiple values, disabled choices and keyboard selection", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Labels" selectionMode="multiple" value={[]} onChange={onChange} placeholder="Add labels" icon={<svg data-testid="tag" />} options={[{ id: "design", label: "Design" }, { id: "locked", label: "Locked", isDisabled: true }]} />);
    const chip = screen.getByRole("button", { name: "Labels: Add labels" });
    expect(within(chip).getByTestId("tag")).toBeInTheDocument();
    open(chip);
    fireEvent.click(screen.getByRole("option", { name: "Locked" }));
    expect(onChange).not.toHaveBeenCalled();
    const option = screen.getByRole("option", { name: "Design" });
    fireEvent.keyDown(option, { key: " " });
    fireEvent.keyUp(option, { key: " " });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(["design"]);
  });
});
