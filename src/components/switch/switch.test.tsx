// @vitest-environment jsdom
import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { touchTarget, touchTargetBlock } from "../../lib/control-styles";
import { Switch, switchTrackClassName } from "./switch";
import { PropertyField } from "../property/property-field";
import { PropertyRailContext } from "../../lib/property-context";

afterEach(cleanup);

function pressLabel(label: HTMLElement) {
  // A click without pointer events is virtual; React Aria ignores virtual label presses.
  for (const phase of ["Down", "Up"] as const) {
    if (typeof PointerEvent !== "undefined") {
      fireEvent(label, createEvent[`pointer${phase}`](label, {
        pointerId: 1, pointerType: "mouse", button: 0, width: 1, height: 1, isPrimary: true,
      }));
    }
    fireEvent[`mouse${phase}`](label, { button: 0 });
  }
  fireEvent.click(label, { detail: 1 });
}

describe("Switch", () => {
  it("occupies a property value cell while the field owns its muted label", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertyField label="Public"><Switch aria-label="Public" /></PropertyField></PropertyRailContext.Provider>);
    expect(container.querySelector('[data-slot="property-field"]')).toHaveAttribute("data-rail", "true");
    expect(container.querySelector('[data-slot="property-control"] [data-slot="switch"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="property-control"]')).toContainElement(screen.getByRole("switch", { name: "Public" }));
  });
  it("offers a small labelled switch with a compact track and a usable focus target", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<Switch size="sm" onChange={onChange}>Billable</Switch>);
    expect(container.querySelector('[data-slot="switch-track"]')).toHaveClass("h-(--size-step-4)", "w-(--size-step-7)");
    expect(container.querySelector('[data-slot="switch-thumb"]')).toHaveClass("size-(--size-step-3)");
    expect(container.querySelector('[data-slot="switch"]')).toHaveClass("min-h-control-height-sm", "text-xs");
    fireEvent.click(screen.getByRole("switch", { name: "Billable" }));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(container.querySelector('[data-slot="switch-thumb"]')).toHaveClass("translate-x-3");
    rerender(<Switch size="sm" isDisabled onChange={onChange}>Billable</Switch>);
    const disabled = screen.getByRole("switch", { name: "Billable" });
    disabled.click();
    expect(disabled).toBeChecked();
    expect(onChange).toHaveBeenCalledOnce();
  });
  it("fills the unchecked track on hover", () => {
    expect(switchTrackClassName({ isSelected: false, isHovered: true, isFocusVisible: false, isDisabled: false })).toContain(
      "bg-foreground-quaternary",
    );
  });
  it.each([
    [true, "brightness-90"],
    [false, "bg-foreground-tertiary"],
  ])("uses a visibly distinct pressed fill when selected is %s", (isSelected, fill) => {
    const state = { isSelected, isHovered: true, isPressed: true, isFocusVisible: false, isDisabled: false };
    const pressed = switchTrackClassName(state, "sm");
    const hoverState = { ...state, isPressed: false };
    const hovered = switchTrackClassName(hoverState, "sm");
    expect(pressed).toContain(fill);
    expect(pressed).not.toBe(hovered);
  });

  it("lets the visible label toggle the switch and gives keyboard focus a ring", () => {
    const onChange = vi.fn();
    const { container } = render(<Switch size="sm" onChange={onChange}>Visible to client</Switch>);
    const toggle = screen.getByRole("switch", { name: "Visible to client" });
    pressLabel(screen.getByText("Visible to client"));
    expect(toggle).toBeChecked();
    expect(onChange).toHaveBeenCalledWith(true);
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => toggle.focus());
    expect(toggle).toHaveFocus();
    expect(container.querySelector('[data-slot="switch-track"]')).toHaveClass("ring-2", "ring-ring");
  });

  it("keeps a disabled label from changing the checked state", () => {
    const onChange = vi.fn();
    render(<Switch size="sm" isDisabled onChange={onChange}>Billable</Switch>);
    pressLabel(screen.getByText("Billable"));
    expect(screen.getByRole("switch", { name: "Billable" })).not.toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
  });
  it("is a switch that toggles and reports through onChange and onCheckedChange", () => {
    const onChange = vi.fn();
    const onCheckedChange = vi.fn();
    render(
      <Switch onChange={onChange} onCheckedChange={onCheckedChange}>
        Record calls
      </Switch>,
    );
    const toggle = screen.getByRole("switch", { name: "Record calls" });
    expect(toggle).not.toBeChecked();
    fireEvent.click(toggle);
    expect(toggle).toBeChecked();
    expect(onChange).toHaveBeenCalledWith(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(document.querySelector('[data-slot="switch"]')).toHaveAttribute("data-state", "checked");
  });

  it("supports the Radix controlled API", () => {
    function Controlled() {
      const [on, setOn] = useState(true);
      return <Switch aria-label="Active" checked={on} onCheckedChange={setOn} data-testid="active" />;
    }
    render(<Controlled />);
    const toggle = screen.getByRole("switch", { name: "Active" });
    expect(toggle).toBeChecked();
    fireEvent.click(toggle);
    expect(toggle).not.toBeChecked();
    expect(screen.getByTestId("active")).toHaveAttribute("data-state", "unchecked");
  });

  it("honours disabled and an external label", () => {
    render(
      <>
        <Switch id="notify" disabled defaultChecked />
        <label htmlFor="notify">Notify me</label>
      </>,
    );
    const toggle = screen.getByRole("switch", { name: "Notify me" });
    expect(toggle).toBeDisabled();
    expect(toggle).toBeChecked();
  });
  it("keeps a bare toggle on the shared control height while preserving its compact visual track", () => {
    const { container } = render(<Switch aria-label="Active" size="lg" />);
    expect(container.querySelector('[data-slot="switch"]')).toHaveClass("h-control-height-lg");
    expect(container.querySelector('[data-slot="switch-track"]')).toHaveClass("h-(--size-step-4-5)");
  });
});

describe("Switch thumb", () => {
  it.each(["sm", "md"] as const)("moves to the other end in right-to-left text at size %s", (size) => {
    const { container } = render(<Switch size={size} aria-label="Active" defaultSelected />);
    const thumb = container.querySelector('[data-slot="switch-thumb"]')!;
    const step = size === "sm" ? "translate-x-3" : "translate-x-3.5";
    expect(thumb).toHaveClass(step, `rtl:-${step}`);
  });

  it("takes the text color of the brand only on the brand fill", () => {
    const { container } = render(<Switch aria-label="Active" />);
    const thumb = container.querySelector('[data-slot="switch-thumb"]')!;
    expect(thumb).not.toHaveClass("bg-primary-foreground");
    fireEvent.click(screen.getByRole("switch"));
    expect(thumb).toHaveClass("bg-primary-foreground");
  });
});

it("starts on the line of the fields above it, with its help under its label", () => {
  const { container, rerender } = render(<Switch description="Help">Active</Switch>);
  const root = () => container.querySelector('[data-slot="switch"]')!;
  expect(root()).not.toHaveClass("px-1");
  expect(root().className).not.toMatch(/(^| )ps-/);
  // Track and gap: 32 + 8, and 28 + 8 for the small track.
  expect(screen.getByText("Help")).toHaveClass("ps-10");
  for (const size of ["sm", "compact"] as const) {
    rerender(<Switch size={size} description="Help">Active</Switch>);
    expect(screen.getByText("Help")).toHaveClass("ps-9");
  }
});

it("has 44px to press on touch screens with a label, and keeps the links in its description above that", () => {
  const { container } = render(<Switch description={<a href="#more">More</a>}>Active</Switch>);
  expect(container.querySelector('[data-slot="switch"]')).toHaveClass("relative", ...touchTargetBlock.split(" "));
  expect(container.querySelector('[slot="description"]')).toHaveClass("pointer-coarse:[&_:is(a,button)]:relative");
});
it("has 44px to press on touch screens without a label", () => {
  const { container } = render(<Switch aria-label="Active" size="sm" />);
  expect(container.querySelector('[data-slot="switch"]')).toHaveClass("relative", ...touchTarget.split(" "));
});
