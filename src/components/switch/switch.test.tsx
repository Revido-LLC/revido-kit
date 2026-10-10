// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Switch, switchTrackClassName } from "./switch";

afterEach(cleanup);

describe("Switch", () => {
  it("fills the unchecked track on hover", () => {
    expect(switchTrackClassName({ isSelected: false, isHovered: true, isFocusVisible: false, isDisabled: false })).toContain(
      "bg-foreground-quaternary",
    );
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
});
