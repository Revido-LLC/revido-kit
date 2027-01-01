// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RadioCard, RadioCardGroup } from "./radio-card";

afterEach(cleanup);

function Carriers({ onChange }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState("dpd");
  return (
    <RadioCardGroup
      label="Carrier"
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    >
      <RadioCard value="dpd" title="DPD Classic" description="1-2 days" leading={<span data-testid="logo">D</span>} trailing="€6.20" />
      <RadioCard value="ups" title="UPS Standard" description="2-3 days" trailing="€7.10" />
    </RadioCardGroup>
  );
}

describe("RadioCard", () => {
  it("is a radio group of cards named by title and description", () => {
    render(<Carriers />);
    expect(screen.getByRole("radiogroup", { name: "Carrier" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /DPD Classic/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /UPS Standard/ })).not.toBeChecked();
    expect(screen.getByTestId("logo")).toBeInTheDocument();
    expect(screen.getByText("€7.10")).toBeInTheDocument();
  });

  it("selects on click and reports the value", () => {
    const onChange = vi.fn();
    render(<Carriers onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: /UPS Standard/ }));
    expect(onChange).toHaveBeenCalledWith("ups");
    expect(screen.getByRole("radio", { name: /UPS Standard/ })).toBeChecked();
  });

  it("marks the selected card for styling", () => {
    const { container } = render(<Carriers />);
    const cards = container.querySelectorAll('[data-slot="radio-card"]');
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveAttribute("data-selected", "true");
    expect(cards[1]).not.toHaveAttribute("data-selected");
  });

  it("moves selection with the arrow keys", () => {
    const onChange = vi.fn();
    render(<Carriers onChange={onChange} />);
    const first = screen.getByRole("radio", { name: /DPD Classic/ });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(onChange).toHaveBeenCalledWith("ups");
  });

  it("keeps the destructive border on an invalid card without competing hover borders", () => {
    render(
      <RadioCardGroup aria-label="Carrier" isInvalid>
        <RadioCard value="dpd" title="DPD Classic" />
      </RadioCardGroup>,
    );
    const card = document.querySelector('[data-slot="radio-card"]')!;
    expect(card).toHaveClass("border-destructive", "motion-reduce:transition-none");
    expect(card).not.toHaveClass("border-border");
    expect(card).not.toHaveClass("border-input-active", "border-input-hover");
  });

  it("shows disabled feedback on a disabled card", () => {
    render(
      <RadioCardGroup aria-label="Carrier" isDisabled>
        <RadioCard value="dpd" title="DPD Classic" />
      </RadioCardGroup>,
    );
    const card = document.querySelector('[data-slot="radio-card"]')!;
    expect(card).toHaveClass("cursor-not-allowed", "opacity-50");
    expect(screen.getByRole("radio", { name: /DPD Classic/ })).toBeDisabled();
  });
});

describe("RadioCardGroup orientation", () => {
  const cards = [<RadioCard key="a" value="a" title="Solo" />, <RadioCard key="b" value="b" title="Team" />];

  it.each([["with a label", { label: "Plan" }], ["without one", { "aria-label": "Plan" }]])("puts cards side by side in columns that wrap, %s", (_, name) => {
    const onChange = vi.fn();
    render(<RadioCardGroup {...name} orientation="horizontal" defaultValue="a" onChange={onChange}>{cards}</RadioCardGroup>);
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toHaveAttribute("aria-orientation", "horizontal");
    const columns = document.querySelector('[class*="auto-fit"]')!;
    expect(columns.querySelectorAll('[data-slot="radio-card"]')).toHaveLength(2);
    const first = screen.getByRole("radio", { name: "Solo" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("stacks them by default", () => {
    render(<RadioCardGroup label="Plan">{cards}</RadioCardGroup>);
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-orientation", "vertical");
    expect(document.querySelector('[class*="auto-fit"]')).toBeNull();
  });
});
