// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PropertyField, PropertyGrid } from "./property-field";
import { PropertyNumber } from "./property-number";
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
  it("renders a borderless chip with the current value and changes on pick", () => {
    const onChange = vi.fn();
    render(<PropertySelect label="Priority" value="high" onChange={onChange}
      options={[{ id: "low", label: "Low" }, { id: "high", label: "High" }]} />);
    const chip = screen.getByRole("button", { name: /Priority/ });
    expect(chip.closest('[data-slot="property-select"]')).toHaveAttribute("data-layout", "chip");
    expect(chip).toHaveTextContent("High");
    expect(chip.className).not.toMatch(/(^|\s)border(\s|$)/);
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
      return <PropertySelect label="Assignee" options={[{ id: "ana", label: "Ana", avatar: { name: "Ana" } }]} value={value} onChange={setValue} allowNone noneLabel="Unassigned" />;
    }
    render(<C />);
    press(screen.getByRole("button", { name: /Assignee/ }));
    expect(screen.queryByRole("searchbox")).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: "Unassigned" }));
    expect(screen.getByRole("button", { name: /Assignee/ })).toHaveTextContent("Unassigned");
  });

  it("shows a field label and placeholder, opens from the keyboard and dismisses with Escape", () => {
    render(<PropertySelect label="Status" layout="field" placeholder="Choose status" value={null} options={[{ id: "done", label: "Done" }]} onChange={vi.fn()} />);
    const chip = screen.getByRole("button", { name: /Status/ });
    expect(chip).toHaveTextContent("Status");
    expect(chip).toHaveTextContent("Choose status");
    expect(chip.className).toContain("w-full");
    fireEvent.keyDown(chip, { key: "Enter" });
    fireEvent.keyUp(chip, { key: "Enter" });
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
  it("labels its control (real label association)", () => {
    render(<PropertyGrid columns={2}><PropertyField label="Estimate"><PropertyNumber label="Estimate" value={3.5} onChange={vi.fn()} suffix="SP" /></PropertyField></PropertyGrid>);
    const input = screen.getByRole("textbox", { name: "Estimate" });
    expect(input).toHaveValue("3.5");
    expect(screen.getByText("Estimate", { selector: "label" })).toHaveAttribute("for", input.id);
    expect(screen.getByLabelText("Estimate", { selector: "input" })).toBe(input);
    expect(screen.getByText("SP")).toBeInTheDocument();
  });

  it("supports an explicit control id, row layout, label adornment and spanning", () => {
    render(<PropertyGrid columns={2}><PropertyField label="Reference" htmlFor="reference" layout="row" span={2} labelAdornment={<span>Optional</span>}><input id="reference" /></PropertyField></PropertyGrid>);
    expect(screen.getByLabelText("Reference Optional")).toHaveAttribute("id", "reference");
    expect(screen.getByText("Reference", { selector: "label" }).parentElement).toHaveClass("col-span-2");
  });

  it("associates labels with selectable and toggle properties", () => {
    render(<PropertyGrid>
      <PropertyField label="Priority"><PropertySelect label="Priority" value="high" options={[{ id: "high", label: "High" }]} onChange={vi.fn()} /></PropertyField>
      <PropertyField label="Billing"><PropertyToggle label="Billable" isSelected onChange={vi.fn()} /></PropertyField>
    </PropertyGrid>);
    expect(screen.getByLabelText("Priority", { selector: "button" })).toHaveTextContent("High");
    expect(screen.getByLabelText("Billing", { selector: "button" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("PropertyGrid", () => {
  it("uses one or two token-spaced columns", () => {
    const { container, rerender } = render(<PropertyGrid>One column</PropertyGrid>);
    expect(container.firstElementChild).toHaveClass("grid-cols-1", "gap-x-2", "gap-y-3");
    rerender(<PropertyGrid columns={2}>Two columns</PropertyGrid>);
    expect(container.firstElementChild).toHaveClass("grid-cols-2");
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
  it("toggles with aria-pressed", () => {
    const onChange = vi.fn();
    render(<PropertyToggle label="Billable" isSelected={false} onChange={onChange} />);
    const toggle = screen.getByRole("button", { name: "Billable" });
    expect(toggle.closest('[data-slot="property-toggle"]')).toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    press(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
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
});

describe("PropertyValue", () => {
  it("renders a quiet read-only value with tabular numerals and a decorative icon", () => {
    render(<PropertyValue icon={<svg data-testid="icon" />}>12.5 SP</PropertyValue>);
    expect(screen.getByText("12.5 SP").closest('[data-slot="property-value"]')).toHaveClass("h-control-compact", "rounded-control", "bg-background-sunken", "tabular-nums");
    expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("button")).toBeNull();
  });
});
