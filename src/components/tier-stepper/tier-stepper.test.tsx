// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TierStepper } from "./tier-stepper";

afterEach(cleanup);
const options = [
  { value: "tiny", label: "Tiny" },
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
] as const;

describe("TierStepper", () => {
  it("labels the spinbutton with the selected tier and visible lower limit", () => {
    render(<TierStepper label="Size" options={options} value="tiny" onChange={() => {}} minReason="Smallest size" maxReason="Largest size" description="was Medium · Changed" />);
    const spinbutton = screen.getByRole("spinbutton", { name: "Size" });
    expect(spinbutton).toHaveAttribute("aria-valuemin", "0");
    expect(spinbutton).toHaveAttribute("aria-valuemax", "2");
    expect(spinbutton).toHaveAttribute("aria-valuenow", "0");
    expect(spinbutton).toHaveAttribute("aria-valuetext", "Tiny");
    expect(spinbutton).toHaveAccessibleDescription("was Medium · Changed Smallest size");
    expect(screen.getByText("Smallest size")).toBeVisible();
    expect(screen.getByRole("button", { name: "Decrease Size" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Decrease Size" })).toHaveAttribute("tabindex", "-1");
  });

  it("steps by key and button, including Home and End, without passing limits", () => {
    const onChange = vi.fn();
    const { rerender } = render(<TierStepper label="Size" options={options} value="small" onChange={onChange} minReason="Smallest size" maxReason="Largest size" />);
    const spinbutton = screen.getByRole("spinbutton", { name: "Size" });
    fireEvent.keyDown(spinbutton, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith("medium");
    fireEvent.keyDown(spinbutton, { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith("tiny");
    fireEvent.click(screen.getByRole("button", { name: "Increase Size" }));
    expect(onChange).toHaveBeenLastCalledWith("medium");
    rerender(<TierStepper label="Size" options={options} value="medium" onChange={onChange} minReason="Smallest size" maxReason="Largest size" />);
    expect(screen.getByText("Largest size")).toBeVisible();
    expect(screen.getByRole("button", { name: "Increase Size" })).toBeDisabled();
    fireEvent.keyDown(spinbutton, { key: "End" });
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it("keeps label, stepper and value on one row with captions grouped underneath", () => {
    render(<TierStepper label="Size" options={options} value="small" onChange={() => {}} minReason="Smallest size" maxReason="Largest size" description="was Medium · Changed" />);
    const spinbutton = screen.getByRole("spinbutton", { name: "Size" });
    expect(spinbutton).toHaveClass("tabular-nums");
    expect(spinbutton.parentElement).toHaveClass("inline-flex", "items-center", "gap-2");
    expect(screen.getByText("was Medium · Changed").parentElement).toHaveClass("text-xs", "text-foreground-tertiary");
  });

  it("supports numeric option values and disables edits when asked", () => {
    const onChange = vi.fn();
    render(<TierStepper label="Complexity" options={[{ value: 1, label: "Average" }, { value: 2, label: "Complex" }]} value={1} onChange={onChange} minReason="Lowest complexity" maxReason="Highest complexity" isDisabled />);
    expect(screen.getByRole("spinbutton", { name: "Complexity" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.keyDown(screen.getByRole("spinbutton"), { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();
  });
});
