// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitMessagesProvider } from "../../providers/kit-messages";
import { NumberField, type NumberFieldProps } from "./number-field";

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

describe("NumberField reading and stepping", () => {
  const field = () => screen.getByRole<HTMLInputElement>("textbox");
  const enter = (value: string) => {
    fireEvent.focus(field());
    fireEvent.change(field(), { target: { value } });
    fireEvent.blur(field());
  };
  const show = (props: Partial<NumberFieldProps>, locale = "en-US") => {
    const onChange = vi.fn();
    render(<I18nProvider locale={locale}><NumberField aria-label="Amount" onChange={onChange} {...props} /></I18nProvider>);
    return onChange;
  };

  it("never turns 3,80 into 380 when the locale writes 3.80", () => {
    const onChange = show({});
    enter("3,80");
    expect(onChange).toHaveBeenLastCalledWith(3.8);
    expect(field()).toHaveValue("3.8");
  });

  it("never drops the decimals of a whole-number field into the number", () => {
    const onChange = show({ formatOptions: { maximumFractionDigits: 0 } });
    enter("3.80");
    expect(onChange).toHaveBeenLastCalledWith(4);
    enter("3,80");
    expect(field()).toHaveValue("4");
  });

  it("reads and writes with the app's separators", () => {
    const onChange = show({ separators: { decimal: ",", group: "." }, defaultValue: 12500.5 });
    expect(field()).toHaveValue("12.500,5");
    enter("3,80");
    expect(onChange).toHaveBeenLastCalledWith(3.8);
    enter("12.500");
    expect(onChange).toHaveBeenLastCalledWith(12500);
    expect(field()).toHaveValue("12.500");
  });

  it("keeps the separators it wrote itself as grouping while a number is edited", () => {
    const onChange = show({ defaultValue: 1234 });
    expect(field()).toHaveValue("1,234");
    enter("1,23");
    expect(onChange).toHaveBeenLastCalledWith(123);
  });

  it("understands a pasted amount in either notation", () => {
    const onChange = show({});
    for (const text of ["12.500,00", "12,500.00", "12 500", "12,500"]) {
      fireEvent.focus(field());
      field().select();
      fireEvent.paste(field(), { clipboardData: { getData: () => text } });
      expect(onChange, text).toHaveBeenLastCalledWith(12500);
      enter("");
    }
  });

  it("reads percentages, currencies and negative numbers as before", () => {
    const percent = show({ formatOptions: { style: "percent", maximumFractionDigits: 1 } });
    enter("12.5%");
    expect(percent).toHaveBeenLastCalledWith(0.125);
    cleanup();
    const money = show({ formatOptions: { style: "currency", currency: "EUR" } }, "de-DE");
    enter("-1.234,50 €");
    expect(money).toHaveBeenLastCalledWith(-1234.5);
    cleanup();
    const arabic = show({}, "ar-EG");
    enter("١٬٢٣٤٫٥");
    expect(arabic).toHaveBeenLastCalledWith(1234.5);
  });

  it("does not move a typed, given or initial value to the step", () => {
    const onChange = show({ minValue: 1, step: 5, defaultValue: 13 });
    expect(field()).toHaveValue("13");
    enter("15");
    expect(onChange).toHaveBeenLastCalledWith(15);
    expect(field()).toHaveValue("15");
    cleanup();
    show({ minValue: 1, step: 5, value: 15 });
    expect(field()).toHaveValue("15");
  });

  it("steps to the next value counted from the minimum", () => {
    const onChange = show({ minValue: 1, maxValue: 20, step: 5, defaultValue: 15, showStepper: true });
    const [down, up] = screen.getAllByRole("button");
    fireEvent.click(up!);
    expect(onChange).toHaveBeenLastCalledWith(16);
    expect(up).toBeDisabled();
    fireEvent.click(down!);
    expect(onChange).toHaveBeenLastCalledWith(11);
    enter("15");
    fireEvent.click(down!);
    expect(onChange).toHaveBeenLastCalledWith(11);
  });

  it("steps decimals without rounding noise", () => {
    const onChange = show({ step: 0.1, defaultValue: 0.2, showStepper: true });
    fireEvent.click(screen.getAllByRole("button")[1]!);
    expect(onChange).toHaveBeenLastCalledWith(0.3);
  });

  it("names the step buttons with the app's translation", () => {
    render(
      <KitMessagesProvider messages={{ "Decrease {label}": "Ul {label}", "Increase {label}": "Rrit {label}" }}>
        <NumberField label="Sasia" showStepper />
      </KitMessagesProvider>,
    );
    expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual(["Ul Sasia", "Rrit Sasia"]);
  });

  it("puts 44px buttons on both sides of the number at size lg", () => {
    render(<NumberField label="Seats" size="lg" showStepper endAdornment="pcs" />);
    const children = Array.from(screen.getByRole("textbox").parentElement!.children);
    expect(children.map((node) => node.tagName)).toEqual(["BUTTON", "INPUT", "SPAN", "BUTTON"]);
    expect(children[0]).toHaveClass("size-(--size-step-11)");
    expect(children[0]).not.toHaveClass("size-(--size-step-5)");
    expect(children[3]).toHaveClass("size-(--size-step-11)");
  });

  it("submits the plain number, resets with its form and reports a missing value", () => {
    const { container } = render(<form><NumberField label="Seats" name="seats" defaultValue={2} isRequired /></form>);
    const form = container.querySelector("form")!;
    enter("1,500");
    expect(new FormData(form).get("seats")).toBe("1500");
    enter("");
    expect(form.checkValidity()).toBe(false);
    act(() => form.reset());
    expect(new FormData(form).get("seats")).toBe("2");
  });
});
