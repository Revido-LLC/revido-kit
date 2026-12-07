// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NumberField } from "./number-field";

afterEach(cleanup);

describe("NumberField", () => {
  it("formats money in the locale (EUR, nl-NL)", () => {
    render(
      <I18nProvider locale="nl-NL">
        <NumberField label="Amount" defaultValue={1234.5} formatOptions={{ style: "currency", currency: "EUR" }} />
      </I18nProvider>,
    );
    const input = screen.getByRole("textbox", { name: "Amount" }) as HTMLInputElement;
    expect(input.value.replace(/\s/g, " ")).toBe("€ 1.234,50");
  });

  it("parses typed input on blur and reports the number", () => {
    const onChange = vi.fn();
    render(<NumberField label="Hours" onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Hours" });
    fireEvent.change(input, { target: { value: "12.5" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith(12.5);
  });

  it("steps with the optional buttons and clamps to the range", () => {
    const onChange = vi.fn();
    render(<NumberField label="Quantity" showStepper defaultValue={1} minValue={0} maxValue={2} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /increase/i }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    fireEvent.click(screen.getByRole("button", { name: /increase/i }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("picks a phone keyboard from the format, and the full keyboard when negatives are allowed", () => {
    render(
      <>
        <NumberField label="Seats" formatOptions={{ maximumFractionDigits: 0 }} />
        <NumberField label="Rate" formatOptions={{ maximumFractionDigits: 2 }} />
        <NumberField label="Adjustment" minValue={-100} />
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Seats" })).toHaveAttribute("inputmode", "numeric");
    expect(screen.getByRole("textbox", { name: "Rate" })).toHaveAttribute("inputmode", "decimal");
    // Decimal and numeric keypads have no minus key on phones.
    expect(screen.getByRole("textbox", { name: "Adjustment" })).toHaveAttribute("inputmode", "text");
  });

  it("shows the description and error rows", () => {
    render(<NumberField label="Rate" description="Per hour" isInvalid errorMessage="Required" />);
    expect(screen.getByText("Per hour")).toBeInTheDocument();
    expect(screen.getByText("Required")).toBeInTheDocument();
  });

  describe("adornments", () => {
    it("shows a currency code inside the field edge while the number stays right-aligned", () => {
      render(<NumberField label="Amount" defaultValue={1234.5} align="end" startAdornment="€" endAdornment="EUR" />);
      const input = screen.getByRole("textbox", { name: "Amount" });
      const group = input.parentElement!;
      expect(Array.from(group.children).map((node) => node.textContent || node.tagName)).toEqual(["€", "INPUT", "EUR"]);
      expect(input).toHaveClass("text-end", "flex-1");
    });

    it("keeps the stepper at the far end after an end unit", () => {
      render(<NumberField label="Hours" endAdornment="h" showStepper />);
      const group = screen.getByRole("textbox", { name: "Hours" }).parentElement!;
      expect(group.children[1]).toHaveTextContent("h");
      expect(group.lastElementChild).toContainElement(screen.getByRole("button", { name: /Increase|Increment/i }));
    });

    it("focuses the number when a unit is pressed", () => {
      render(<NumberField label="Amount" endAdornment="EUR" />);
      fireEvent.mouseDown(screen.getByText("EUR"));
      expect(screen.getByRole("textbox", { name: "Amount" })).toHaveFocus();
    });

    it("still parses and reports the typed number", () => {
      const onChange = vi.fn();
      render(<NumberField label="Amount" endAdornment="EUR" onChange={onChange} />);
      const input = screen.getByRole("textbox", { name: "Amount" });
      fireEvent.change(input, { target: { value: "42" } });
      fireEvent.blur(input);
      expect(onChange).toHaveBeenLastCalledWith(42);
    });
  });
});

describe("NumberField shape", () => {
  it("frame and stepper buttons follow shape", () => {
    const { container, rerender } = render(<NumberField aria-label="Qty" showStepper />);
    expect(container.querySelector("[role=group]")).toHaveClass("rounded-control");
    rerender(<NumberField aria-label="Qty" showStepper shape="pill" />);
    expect(container.querySelector("[role=group]")).toHaveClass("rounded-pill");
    expect(container.querySelector("button[slot=increment], button[aria-label*=ncrease]")).toHaveClass("rounded-pill");
  });
});
