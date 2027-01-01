// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PropertyField, PropertyGrid } from "./property-field";
import { PropertyRailContext } from "../../lib/property-context";
import { PropertyNumber } from "./property-number";
import { PropertyLink } from "./property-link";
import { PropertySelect } from "./property-select";
import { PropertyToggle } from "./property-toggle";
import { PropertyValue } from "./property-value";

afterEach(cleanup);
const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};

describe("PropertySelect", () => {
  it("uses a control fallback only while empty, so a plain option matches its list row", () => {
    const options = [{ id: "plain", label: "Plain" }];
    const { rerender } = render(<PropertySelect label="Category" icon={<svg data-testid="fallback" />} options={options} value="plain" onChange={vi.fn()} />);
    const trigger = screen.getByRole("button", { name: "Category: Plain" });
    expect(trigger.querySelector('[data-slot="option-leading"]')).toBeNull();
    rerender(<PropertySelect label="Category" icon={<svg data-testid="fallback" />} options={options} value={null} onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Category: Select…" }).querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
  });

  it("uses the same status icon for the chip and its selected option", () => {
    render(<PropertySelect label="Status" value="doing" onChange={vi.fn()} options={[{ id: "doing", label: "In progress", leading: { kind: "status", category: "in-progress" } }]} />);
    const chip = screen.getByRole("button", { name: /Status/ });
    const chipLeading = chip.querySelector('[data-slot="option-leading"]');
    expect(chipLeading).toHaveClass("size-(--size-step-4)");
    expect(chipLeading).toHaveAttribute("data-kind", "status");
    expect(chipLeading?.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    press(chip);
    const option = screen.getByRole("option", { name: "In progress" });
    expect(option).toHaveAttribute("aria-selected", "true");
    expect(option.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
    expect(option.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(option.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
  });

  it("explains a disabled option while allowing the other values to be selected", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Status" value={null} onChange={onChange} options={[
      { id: "todo", label: "To do", leading: { kind: "status", category: "todo" } },
      { id: "done", label: "Done", leading: { kind: "status", category: "done" }, isDisabled: true, disabledReason: "Complete the tasks first" },
    ]} />);
    press(screen.getByRole("button", { name: /Status/ }));
    const done = screen.getByRole("option", { name: "Done" });
    expect(done).toHaveAttribute("aria-disabled", "true");
    expect(done).toHaveAccessibleDescription("Complete the tasks first");
    fireEvent.click(done);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("option", { name: "To do" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("todo");
  });

  it("renders a bordered compact chip with the current value and changes on pick", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Priority" value="high" onChange={onChange}
      options={[{ id: "low", label: "Low" }, { id: "high", label: "High" }]} />);
    const chip = screen.getByRole("button", { name: /Priority/ });
    expect(chip.closest('[data-slot="property-select"]')).toHaveAttribute("data-layout", "chip");
    expect(chip).toHaveTextContent("High");
    expect(chip).toHaveClass("border", "border-input", "rounded-button", "h-control-height-sm", "items-center");
    expect(chip.querySelector('[data-slot="option-label"]')).toHaveClass("leading-4");
    expect(chip.querySelector(".lucide-chevron-down")).toHaveClass("size-(--size-step-3)");
    press(chip);
    expect(screen.getByRole("option", { name: "High" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("option", { name: "Low" }));
    expect(onChange).toHaveBeenCalledWith("low");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("offers None and searches past the threshold", () => {
    const options = Array.from({ length: 9 }, (_, i) => ({ id: `u${i}`, label: `User ${i}` }));
    render(<PropertySelect label="Assignee" value={null} allowNone noneLabel="Unassigned" options={options} onChange={vi.fn()} />);
    press(screen.getByRole("button", { name: /Assignee/ }));
    expect(screen.getByRole("option", { name: "Unassigned" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "User 7" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["User 7"]);
  });

  it("matches alternate search terms without keeping unrelated options", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Status" value={null} searchThreshold={0} onChange={onChange} options={[
      { id: "doing", label: "In progress", keywords: ["underway", "active"] },
      { id: "done", label: "Done", keywords: ["closed", "finished"] },
      { id: "todo", label: "To do" },
    ]} />);
    press(screen.getByRole("button", { name: /Status/ }));
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "nder" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option", { name: "In progress" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Done" })).toBeNull();
    expect(screen.queryByRole("option", { name: "To do" })).toBeNull();
    fireEvent.change(search, { target: { value: "unrelated" } });
    expect(screen.getByRole("listbox").querySelectorAll('[data-slot="select-item"]')).toHaveLength(0);
    expect(screen.getByText("No options found.")).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "active" } });
    fireEvent.click(screen.getByRole("option", { name: "In progress" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("doing");
  });

  it("keeps keyword matches scoped to the option when two options share a label", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Assignee" value={null} searchThreshold={0} onChange={onChange} options={[
      { id: "engineering", label: "Alex", keywords: ["engineering"] },
      { id: "finance", label: "Alex", keywords: ["finance"] },
    ]} />);
    press(screen.getByRole("button", { name: /Assignee/ }));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "engineering" } });
    expect(screen.getAllByRole("option", { name: "Alex" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("option", { name: "Alex" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("engineering");
  });

  it("explains why it is disabled and blocks presses while staying focusable", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Reviewer" value={null} options={[]} onChange={onChange} isDisabled disabledReason="Only PMs can change the reviewer" />);
    const chip = screen.getByRole("button", { name: /Reviewer/ });
    expect(chip).toHaveAttribute("aria-disabled", "true");
    expect(chip).toHaveAccessibleDescription("Only PMs can change the reviewer");
    expect(chip).not.toBeDisabled();
    act(() => chip.focus());
    expect(chip).toHaveFocus();
    press(chip);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("clears to null through the None option and reflects the controlled value", () => {
    function C() {
      const [value, setValue] = useState<string | null>("ana");
      return <PropertySelect label="Assignee" options={[{ id: "ana", label: "Ana", leading: { kind: "avatar", name: "Ana" } }]} value={value} onChange={setValue} allowNone noneLabel="Unassigned" />;
    }
    render(<C />);
    press(screen.getByRole("button", { name: /Assignee/ }));
    expect(screen.queryByRole("searchbox")).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: "Unassigned" }));
    expect(screen.getByRole("button", { name: /Assignee/ })).toHaveTextContent("Unassigned");
  });

  it("shows a field label and placeholder, opens from the keyboard and dismisses with Escape", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Status" layout="field" placeholder="Choose status" value={null} options={[{ id: "done", label: "Done" }]} onChange={onChange} />);
    const chip = screen.getByRole("button", { name: /Status/ });
    expect(screen.getByText("Status", { selector: "label span" })).toBeInTheDocument();
    expect(chip).toHaveTextContent("Choose status");
    expect(chip).toHaveClass("w-fit", "justify-start");
    act(() => chip.focus());
    fireEvent.keyDown(chip, { key: "Enter" });
    fireEvent.keyUp(chip, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();
    const option = screen.getByRole("option", { name: "Done" });
    fireEvent.keyDown(option, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("picks a filtered option with the keyboard and returns focus to the chip", async () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Assignee" value={null} onChange={onChange} options={Array.from({ length: 9 }, (_, i) => ({ id: `u${i}`, label: `User ${i}` }))} />);
    const chip = screen.getByRole("button", { name: /Assignee/ });
    act(() => chip.focus());
    fireEvent.keyDown(chip, { key: "Enter" });
    fireEvent.keyUp(chip, { key: "Enter" });
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "User 7" } });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyUp(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "Enter" });
    fireEvent.keyUp(search, { key: "Enter" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith("u7");
    expect(screen.queryByRole("listbox")).toBeNull();
    await waitFor(() => expect(chip).toHaveFocus());
  });

  it.each([[7, 7, false], [8, 7, true], [3, 2, true]])("searches %s options with threshold %s: %s", (count, threshold, searchable) => {
    render(<PropertySelect label="Status" value={null} onChange={vi.fn()} searchThreshold={threshold} options={Array.from({ length: count }, (_, i) => ({ id: String(i), label: `Status ${i}` }))} />);
    press(screen.getByRole("button", { name: /Status/ }));
    expect(Boolean(screen.queryByRole("searchbox"))).toBe(searchable);
  });

  it("keeps an option called none distinct from the null choice", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Owner" value={null} allowNone options={[{ id: "none", label: "None team" }]} onChange={onChange} />);
    press(screen.getByRole("button", { name: /Owner/ }));
    fireEvent.click(screen.getByRole("option", { name: "None team" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("none");
  });
});

describe("PropertyField", () => {
  it("uses a single-line label column and left-aligned value row by default", () => {
    const { container } = render(<PropertyField label="Planned progress"><PropertyValue>Core</PropertyValue></PropertyField>);
    expect(container.querySelector('[data-slot="property-field"]')).toHaveAttribute("data-layout", "row");
    expect(screen.getByTitle("Planned progress")).toHaveClass("w-(--size-step-32)", "h-control-height-sm", "text-xs", "text-foreground-tertiary");
    expect(screen.getByText("Planned progress", { selector: "label span" })).toHaveClass("truncate");
    expect(screen.getByTitle("Planned progress")).not.toHaveClass("uppercase", "tracking-wide");
    expect(container.querySelector('[data-slot="property-control"]')).toHaveClass("justify-start");
  });
  it("truncates rail labels on one line with their full text available", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertyField label="Video recording link"><PropertyValue>Add link</PropertyValue></PropertyField></PropertyRailContext.Provider>);
    const label = container.querySelector("label")!;
    expect(label).toHaveAttribute("title", "Video recording link");
    expect(label).toHaveClass("max-w-(--size-step-28)", "h-control-height-sm");
    expect(label).not.toHaveClass("w-(--size-step-32)");
    expect(label).not.toHaveClass("whitespace-normal");
    expect(label.querySelector("span")).toHaveClass("truncate");
  });

  it("aligns a multi-line rail value to the label's first control line", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertyField label="Steps"><div><p>Open the portal</p><p>Choose a project</p></div></PropertyField></PropertyRailContext.Provider>);
    expect(container.querySelector('[data-slot="property-field"]')).toHaveClass("items-start");
    expect(container.querySelector('[data-slot="property-field"]')).not.toHaveClass("min-h-control-height-sm");
    expect(container.querySelector('[data-slot="property-field"]')).not.toHaveClass("items-center");
    expect(container.querySelector("label")).toHaveClass("h-control-height-sm", "items-center");
    expect(container.querySelector('[data-slot="property-control"]')).toHaveClass("items-start");
  });
  it("keeps a decorative property icon beside the associated label", () => {
    render(<PropertyField label="Estimate" icon={<svg data-testid="estimate-icon" />}><PropertyNumber label="Estimate" value={2} onChange={vi.fn()} /></PropertyField>);
    expect(screen.getByTestId("estimate-icon").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Estimate", { selector: "label span" }).closest("label")).toContainElement(screen.getByTestId("estimate-icon"));
    expect(screen.getByLabelText("Estimate", { selector: "input" })).toHaveValue("2");
  });
  it("labels its control (real label association)", () => {
    render(<PropertyGrid columns={2}><PropertyField label="Estimate"><PropertyNumber label="Estimate" value={3.5} onChange={vi.fn()} suffix="SP" /></PropertyField></PropertyGrid>);
    const input = screen.getByRole("textbox", { name: "Estimate" });
    expect(input).toHaveValue("3.5");
    expect(screen.getByText("Estimate", { selector: "label span" }).closest("label")).toHaveAttribute("for", input.id);
    expect(screen.getByLabelText("Estimate", { selector: "input" })).toBe(input);
    expect(screen.getByText("SP")).toBeInTheDocument();
  });

  it("supports an explicit control id, row layout, label adornment and spanning", () => {
    render(<PropertyGrid columns={2}><PropertyField label="Reference" htmlFor="reference" layout="row" span={2} labelAdornment={<span>Optional</span>}><input id="reference" /></PropertyField></PropertyGrid>);
    expect(screen.getByLabelText("Reference Optional")).toHaveAttribute("id", "reference");
    expect(screen.getByText("Reference", { selector: "label span" }).closest("label")?.parentElement).toHaveClass("col-span-2");
  });

  it("associates labels with selectable and toggle properties", () => {
    render(<PropertyGrid>
      <PropertyField label="Priority"><PropertySelect label="Priority" value="high" options={[{ id: "high", label: "High" }]} onChange={vi.fn()} /></PropertyField>
      <PropertyField label="Billing"><PropertyToggle label="Billable" isSelected onChange={vi.fn()} /></PropertyField>
    </PropertyGrid>);
    expect(screen.getByLabelText("Priority", { selector: "button" })).toHaveTextContent("High");
    expect(screen.getByRole("switch", { name: "Billable" })).toBeChecked();
  });

  it("lets nested selects inherit ghost field styling without repeating the label", () => {
    const { container } = render(<PropertyField label="Reviewer"><PropertySelect label="Reviewer" value="ana" onChange={vi.fn()} options={[{ id: "ana", label: "Ana" }]} /></PropertyField>);
    const control = screen.getByRole("button", { name: "Reviewer: Ana" });
    expect(control.closest('[data-slot="property-select"]')).toHaveAttribute("data-layout", "field");
    expect(container.querySelectorAll("label")).toHaveLength(1);
    expect(control).toHaveClass("bg-transparent", "hover:bg-background-hover", "h-control-height-sm");
    expect(control).not.toHaveClass("border", "border-input");
    expect(screen.getByLabelText("Reviewer", { selector: "button" })).toBe(control);
  });
});

describe("PropertyGrid", () => {
  it("uses one or two token-spaced columns", () => {
    const { container, rerender } = render(<PropertyGrid>One column</PropertyGrid>);
    expect(container.firstElementChild).toHaveClass("grid-cols-1", "gap-x-2", "gap-y-0.5");
    rerender(<PropertyGrid columns={2}>Two columns</PropertyGrid>);
    // As many as fit, each at least half of the grid: two, or one in a narrow container.
    expect(container.firstElementChild!.className).toContain("grid-cols-[repeat(auto-fill,");
    expect(container.firstElementChild).not.toHaveClass("grid-cols-1");
  });
});

describe("PropertyNumber", () => {
  it("accepts a decimal comma in nl-NL", () => {
    const onChange = vi.fn();
    render(<I18nProvider locale="nl-NL"><PropertyNumber label="Actual" value={null} onChange={onChange} /></I18nProvider>);
    const input = screen.getByRole("textbox", { name: "Actual" });
    fireEvent.change(input, { target: { value: "2,5" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(2.5);
  });

  it("maps empty input to null and preserves zero", () => {
    const onChange = vi.fn();
    render(<PropertyNumber label="Estimate" value={0} onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Estimate" });
    expect(input).toHaveValue("0");
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("uses an explicit locale and clamps typed input to its bounds", () => {
    const onChange = vi.fn();
    render(<PropertyNumber label="Hours" value={null} onChange={onChange} locale="nl-NL" min={0} max={8} step={0.5} />);
    const input = screen.getByRole("textbox", { name: "Hours" });
    fireEvent.change(input, { target: { value: "12,5" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(8);
  });

  it("steps from the keyboard and disables editing when requested", () => {
    const onChange = vi.fn();
    const { rerender } = render(<PropertyNumber label="Hours" value={2} onChange={onChange} step={0.5} />);
    const input = screen.getByRole("textbox", { name: "Hours" });
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith(2.5);
    rerender(<PropertyNumber label="Hours" value={2} onChange={onChange} isDisabled />);
    expect(input).toBeDisabled();
  });
});

describe("PropertyToggle", () => {
  it("renders a decorative icon without changing its accessible label or toggle behavior", () => {
    const onChange = vi.fn();
    render(<PropertyToggle label="Billable" icon={<svg data-testid="billable-icon" />} isSelected={false} onChange={onChange} />);
    const toggle = screen.getByRole("button", { name: "Billable" });
    expect(screen.getByTestId("billable-icon").parentElement).toHaveAttribute("aria-hidden", "true");
    press(toggle);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
  });
  it("toggles with aria-pressed", () => {
    const onChange = vi.fn();
    render(<PropertyToggle label="Billable" isSelected={false} onChange={onChange} />);
    const toggle = screen.getByRole("button", { name: "Billable" });
    expect(toggle.closest('[data-slot="property-toggle"]')).toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle).toHaveClass("border", "border-border", "h-control-height-sm", "rounded-control", "items-center");
    press(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("owns its state when defaultPressed is used, and still reports every change", () => {
    const onChange = vi.fn();
    render(<PropertyToggle label="Billable" defaultPressed onChange={onChange} />);
    const toggle = screen.getByRole("button", { name: "Billable" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    press(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(onChange).toHaveBeenLastCalledWith(false);
    press(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(onChange).toHaveBeenLastCalledWith(true);
  });

  it("reflects the changed state and supports the keyboard", () => {
    function C() {
      const [selected, setSelected] = useState(true);
      return <PropertyToggle label="Billable" isSelected={selected} onChange={setSelected} />;
    }
    render(<C />);
    const toggle = screen.getByRole("button", { name: "Billable" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(toggle, { key: " " });
    fireEvent.keyUp(toggle, { key: " " });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
  });

  it("announces a disabled reason and ignores presses", () => {
    const onChange = vi.fn();
    render(<PropertyToggle label="Billable" isSelected isDisabled disabledReason="Only finance can change billing" onChange={onChange} />);
    const toggle = screen.getByRole("button", { name: "Billable" });
    expect(toggle).toHaveAttribute("aria-disabled", "true");
    expect(toggle).toHaveAccessibleDescription("Only finance can change billing");
    press(toggle);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("shares Button's disabled-reason contract: no pressed state, never natively disabled, one reason node", () => {
    render(<PropertyToggle label="Billable" isSelected={false} isDisabled disabledReason="Only finance can change billing" onChange={() => {}} />);
    const toggle = screen.getByRole("button", { name: "Billable" });
    fireEvent.pointerDown(toggle, { pointerType: "mouse", button: 0 });
    expect(toggle).not.toHaveAttribute("data-pressed");
    fireEvent.pointerUp(toggle, { pointerType: "mouse", button: 0 });
    expect(toggle).not.toBeDisabled();
    expect(toggle).toHaveAttribute("type", "button");
    expect(screen.getAllByText("Only finance can change billing")).toHaveLength(1);
  });

  it("neutralises hover visuals while a reason explains the disabled toggle", () => {
    const { rerender } = render(<PropertyToggle label="Billable" isSelected={false} isDisabled disabledReason="Only finance can change billing" onChange={() => {}} />);
    const toggle = () => screen.getByRole("button", { name: "Billable" });
    expect(toggle()).toHaveClass("aria-disabled:hover:border-border", "aria-disabled:hover:bg-transparent");
    rerender(<PropertyToggle label="Billable" isSelected isDisabled disabledReason="Only finance can change billing" onChange={() => {}} />);
    expect(toggle()).toHaveClass("aria-disabled:hover:border-input-hover", "aria-disabled:hover:bg-primary-subtle");
    expect(toggle()).not.toHaveClass("aria-disabled:hover:bg-transparent");
    rerender(<PropertyToggle label="Billable" isSelected onChange={() => {}} />);
    expect(toggle().className).not.toMatch(/aria-disabled:hover:/);
  });

  it("renders an explicit field toggle as a Switch and saves keyboard changes once", () => {
    const onChange = vi.fn();
    function Example() {
      const [selected, setSelected] = useState(false);
      return <PropertyToggle layout="field" label="Visible" isSelected={selected} onChange={(next) => { onChange(next); setSelected(next); }} />;
    }
    render(<Example />);
    const toggle = screen.getByRole("switch", { name: "Visible" });
    expect(toggle).not.toBeChecked();
    expect(toggle.closest('[data-slot="switch"]')).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Visible" })).toBeNull();
    fireEvent.keyDown(toggle, { key: " " });
    // jsdom does not synthesize Space's native checkbox click; browsers do.
    fireEvent.click(toggle);
    fireEvent.keyUp(toggle, { key: " " });
    expect(toggle).toBeChecked();
    expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("keeps a nested disabled switch focusable with its reason and blocks pointer and keyboard edits", () => {
    const onChange = vi.fn();
    render(<PropertyField label="Billable"><PropertyToggle label="Billable" isSelected isDisabled disabledReason="Only finance can change billing" onChange={onChange} /></PropertyField>);
    const toggle = screen.getByRole("switch", { name: "Billable" });
    expect(toggle).toHaveAccessibleDescription("Only finance can change billing");
    expect(toggle).toHaveAttribute("aria-readonly", "true");
    expect(toggle).not.toBeDisabled();
    act(() => toggle.focus());
    expect(toggle).toHaveFocus();
    press(toggle);
    fireEvent.keyDown(toggle, { key: " " });
    fireEvent.keyUp(toggle, { key: " " });
    expect(toggle).toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("PropertyValue", () => {
  it("wraps a long read-only value instead of silently truncating it", () => {
    render(<PropertyValue>Review discrepancy before QA</PropertyValue>);
    expect(screen.getByText("Review discrepancy before QA")).toHaveClass("break-words", "whitespace-normal");
    expect(screen.getByText("Review discrepancy before QA")).not.toHaveClass("truncate");
  });
  it("uses a semantic leading visual before its fallback icon", () => {
    render(<PropertyValue icon={<svg data-testid="fallback" />} leading={{ kind: "avatar", name: "Ana Costa" }}>Ana Costa</PropertyValue>);
    expect(screen.queryByTestId("fallback")).toBeNull();
    expect(screen.getByText("Ana Costa").closest('[data-slot="property-value"]')?.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "avatar");
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("renders a quiet read-only value with tabular numerals and a decorative icon", () => {
    render(<PropertyValue icon={<svg data-testid="icon" />}>12.5 SP</PropertyValue>);
    const value = screen.getByText("12.5 SP").closest('[data-slot="property-value"]');
    expect(value).toHaveClass("py-1.5", "rounded-control", "bg-transparent", "tabular-nums");
    expect(value).not.toHaveClass("hover:bg-background-hover");
    expect(value).not.toHaveClass("h-control-height-sm");
    expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders a separate unit beside a computed value without inventing an interactive control", () => {
    render(<PropertyField label="Recorded actual"><PropertyValue unit="SP">7</PropertyValue></PropertyField>);
    const value = screen.getByText("7").closest('[data-slot="property-value"]')!;
    expect(value).toHaveTextContent("7 SP");
    expect(screen.getByText("SP")).toHaveClass("text-foreground-tertiary");
    expect(value).not.toHaveClass("border", "bg-background-sunken");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows the current value when ids arrive as numbers", () => {
    // Statuses come from the database as numeric ids; options carry string ids.
    render(<PropertySelect label="Status" value={37 as unknown as string} onChange={vi.fn()} options={[{ id: "37", label: "In Progress" }, { id: "38", label: "QA Review" }]} />);
    expect(screen.getByRole("button", { name: /Status/ })).toHaveTextContent("In Progress");
  });
});

describe("PropertyLink", () => {
  it("retains the complete URL in its native title while displaying the short URL", () => {
    const value = "https://preview.example.com/build/123/review-discrepancy/";
    const { rerender } = render(<PropertyField label="Preview link"><PropertyLink label="Preview link" value={value} onChange={vi.fn()} /></PropertyField>);
    const trigger = screen.getByRole("button", { name: "Edit Preview link" });
    expect(trigger).toHaveTextContent("preview.example.com/build/123/review-discrepancy");
    expect(trigger).toHaveAttribute("title", value);
    expect(trigger).not.toHaveAttribute("title", "Preview link");
    rerender(<PropertyField label="Credential"><PropertyLink label="Credential" value="" emptyLabel="Add credential" onChange={vi.fn()} /></PropertyField>);
    expect(screen.getByRole("button", { name: "Edit Credential" })).toHaveAttribute("title", "Add credential");
  });
});
