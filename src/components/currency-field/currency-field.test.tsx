// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef, useRef, useState } from "react";
import { Form, I18nProvider } from "react-aria-components";
import { Controller, useForm } from "react-hook-form";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitMessagesProvider } from "../../providers/kit-messages";
import { CurrencyField, type CurrencyFieldProps } from "./currency-field";
import type { CurrencyFieldRefusal } from "./currency-text";

afterEach(cleanup);

const input = () => screen.getByRole<HTMLInputElement>("textbox");
const enter = (value: string) => fireEvent.change(input(), { target: { value } });
const plain = (text: string | null) => text?.replace(/\s/g, " ");

function show(props: Partial<CurrencyFieldProps> = {}, locale = "en-US") {
  const onChange = vi.fn();
  const view = render(<I18nProvider locale={locale}><CurrencyField aria-label="Amount" onChange={onChange} {...props} /></I18nProvider>);
  return { onChange, ...view };
}

describe("CurrencyField", () => {
  it("groups while typing and reports every edit", () => {
    const { onChange } = show({ currency: "EUR" });
    for (const text of ["1", "12", "125", "1250"]) enter(text);
    expect(onChange.mock.calls.map(([value]) => value)).toEqual([1, 12, 125, 1250]);
    expect(input()).toHaveValue("1,250");
    fireEvent.blur(input());
    expect(input()).toHaveValue("1,250.00");
    expect(onChange).toHaveBeenCalledTimes(4);
  });

  it("puts the currency on the side the locale writes it and takes its decimals", () => {
    const { container } = show({ currency: "EUR", defaultValue: 1234.5 }, "nl-NL");
    const frame = () => Array.from(container.querySelector("[data-slot=currency-field-control]")!.children).map((node) => node.tagName === "INPUT" ? (node as HTMLInputElement).value : node.textContent);
    expect(frame()).toEqual(["€", "1.234,50"]);
    cleanup();
    const german = show({ currency: "EUR", defaultValue: 1234.5 }, "de-DE").container;
    expect(german.querySelector("[data-slot=currency-field-control]")!.lastElementChild).toHaveTextContent("€");
    cleanup();
    show({ currency: "JPY", defaultValue: 1234 });
    expect(input()).toHaveValue("1,234");
    expect(input()).toHaveAttribute("inputmode", "numeric");
  });

  it("takes a plain unit and the app's own separators", () => {
    const { onChange } = show({ endAdornment: "Lekë", separators: { decimal: ",", group: " " } });
    expect(input()).toHaveAttribute("inputmode", "numeric");
    enter("12.500,00 lekë");
    expect(onChange).toHaveBeenLastCalledWith(12500, { refusal: null });
    expect(plain(input().value)).toBe("12 500");
    expect(screen.getByText("Lekë")).toBeInTheDocument();
  });

  it("chooses the keyboard from the decimals and the minus sign", () => {
    show({ decimals: 2 });
    expect(input()).toHaveAttribute("inputmode", "decimal");
    cleanup();
    show({ minValue: -100 });
    expect(input()).toHaveAttribute("inputmode", "text");
  });

  it("selects its content on focus", () => {
    show({ defaultValue: 1500 });
    act(() => input().focus());
    expect([input().selectionStart, input().selectionEnd]).toEqual([0, 5]);
  });

  it("keeps a refused text, reports null and explains it when the field is left", () => {
    const { onChange } = show({ defaultValue: 5 });
    enter("-5");
    expect(onChange).toHaveBeenLastCalledWith(null, { refusal: "minus" });
    expect(input()).not.toHaveAttribute("aria-invalid", "true");
    fireEvent.blur(input());
    expect(input()).toHaveValue("-5");
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input()).toHaveAccessibleDescription("Enter a number without a minus sign.");
    enter("3.8");
    fireEvent.blur(input());
    expect(input()).toHaveValue("3.8");
    expect(input()).toHaveAccessibleDescription("Enter a whole number, without decimals.");
  });

  it("does not wipe a refused text when a controlled parent stores the null", () => {
    function Parent() {
      const [value, setValue] = useState<number | null>(5);
      return <><CurrencyField aria-label="Amount" value={value} onChange={setValue} /><button onClick={() => setValue(70)}>set</button></>;
    }
    render(<Parent />);
    enter("3.8");
    expect(input()).toHaveValue("3.8");
    fireEvent.click(screen.getByText("set"));
    expect(input()).toHaveValue("70");
  });

  it("follows a controlled parent that does not accept the edit", () => {
    render(<CurrencyField aria-label="Amount" value={5} onChange={() => {}} />);
    enter("56");
    expect(input()).toHaveValue("5");
  });

  it("reports a value out of range instead of correcting it", () => {
    const { onChange } = show({ minValue: 10, maxValue: 2000 });
    enter("5");
    fireEvent.blur(input());
    expect(input()).toHaveValue("5");
    expect(input()).toHaveAccessibleDescription("Enter 10 or more.");
    enter("3000");
    fireEvent.blur(input());
    expect(input()).toHaveAccessibleDescription("Enter 2,000 or less.");
    expect(onChange).toHaveBeenLastCalledWith(3000, { refusal: null });
  });

  it("translates its messages and hands the reason to the app", () => {
    render(<KitMessagesProvider messages={{ "Enter an amount.": "Shkruani një shumë." }}><CurrencyField aria-label="Amount" isRequired /></KitMessagesProvider>);
    fireEvent.blur(input());
    expect(input()).toHaveAccessibleDescription("Shkruani një shumë.");
    cleanup();
    show({ isRequired: true, errorMessage: ({ reason }) => `why: ${reason}` });
    fireEvent.blur(input());
    expect(input()).toHaveAccessibleDescription("why: required");
  });

  it("writes the amount again when the locale changes", () => {
    const { rerender } = show({ defaultValue: 1234.5, decimals: 2 });
    rerender(<I18nProvider locale="de-DE"><CurrencyField aria-label="Amount" defaultValue={1234.5} decimals={2} /></I18nProvider>);
    expect(input()).toHaveValue("1.234,50");
  });
});

describe("CurrencyField in forms", () => {
  it("shows the amount that Enter submits", () => {
    const { container } = render(<I18nProvider locale="fr-FR"><form onSubmit={(event) => event.preventDefault()}><CurrencyField aria-label="Prix" name="price" currency="EUR" /></form></I18nProvider>);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    for (const key of "53.650") fireEvent.input(input, { target: { value: input.value + key }, inputType: "insertText", data: key });
    expect(input).toHaveValue("53.650");
    fireEvent.submit(container.querySelector("form")!);
    expect(container.querySelector("[name=price]")).toHaveValue("53650");
    expect(input.value.replace(/\s/gu, " ")).toBe("53 650");
  });

  it.each([["12", "3", "123"], ["12.5", "5", "12.55"], ["1.234,5", "0", "1,234.50"], ["1.234.567", "", "1,234,567"], ["5.", "5", "5.5"], ["5,", "5", "5.5"], ["-0.", "5", "-0.5"], ["-0.0", "5", "-0.05"]])("goes on after Enter: %s, then %s", (typed, more, shown) => {
    const { container } = render(<I18nProvider locale="en-US"><form onSubmit={(event) => event.preventDefault()}><CurrencyField aria-label="Price" name="price" currency="USD" minValue={-1e6} /></form></I18nProvider>);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    const type = (text: string) => { for (const key of text) fireEvent.input(input, { target: { value: input.value + key }, inputType: "insertText", data: key }); };
    type(typed);
    fireEvent.submit(container.querySelector("form")!);
    type(more);
    expect(input).toHaveValue(shown);
    expect(container.querySelector("[name=price]")).toHaveValue(String(Number(shown.replaceAll(",", ""))));
  });

  it("submits the plain number, blocks a refused one and resets", () => {
    const { container } = render(<form><CurrencyField aria-label="Amount" name="amount" defaultValue={1500} decimals={2} /></form>);
    const form = container.querySelector("form")!;
    expect(new FormData(form).get("amount")).toBe("1500");
    enter("12,500.5");
    expect(new FormData(form).get("amount")).toBe("12500.5");
    enter("-3");
    expect(form.checkValidity()).toBe(false);
    act(() => { form.reportValidity(); });
    expect(input()).toHaveFocus();
    expect(input()).toHaveAccessibleDescription("Enter a number without a minus sign.");
    act(() => form.reset());
    expect(form.checkValidity()).toBe(true);
    expect(input()).toHaveValue("1,500.00");
    expect(new FormData(form).get("amount")).toBe("1500");
  });

  it("leaves an aria-validated form to the app", () => {
    const { container } = render(<Form validationBehavior="aria"><CurrencyField aria-label="Amount" isRequired /></Form>);
    expect(container.querySelector("form")!.checkValidity()).toBe(true);
  });

  it("works with React Hook Form: values, errors, focus and reset", async () => {
    const submitted = vi.fn();
    function Order() {
      const { control, handleSubmit, reset } = useForm<{ price: number | null }>({ defaultValues: { price: null } });
      return (
        <form noValidate onSubmit={handleSubmit(submitted)}>
          <Controller
            name="price"
            control={control}
            rules={{ validate: (value) => value !== null || "Price is missing." }}
            render={({ field, fieldState }) => <CurrencyField {...field} label="Price" currency="EUR" isInvalid={fieldState.invalid} errorMessage={fieldState.error?.message} />}
          />
          <button type="submit">Save</button>
          <button type="button" onClick={() => reset({ price: 20 })}>Reset</button>
        </form>
      );
    }
    render(<Order />);
    fireEvent.click(screen.getByText("Save"));
    await waitFor(() => expect(input()).toHaveAccessibleDescription("Price is missing."));
    expect(input()).toHaveFocus();
    enter("1234.5");
    fireEvent.click(screen.getByText("Save"));
    await waitFor(() => expect(submitted).toHaveBeenCalled());
    expect(submitted.mock.calls[0]![0]).toEqual({ price: 1234.5 });
    fireEvent.click(screen.getByText("Reset"));
    expect(input()).toHaveValue("20.00");
  });

  it("lets a noValidate form refuse what the field refused", async () => {
    const submitted = vi.fn();
    function Order() {
      const { control, handleSubmit } = useForm<{ price: number | null }>({ defaultValues: { price: 5 } });
      const refusal = useRef<CurrencyFieldRefusal | null>(null);
      return (
        <form noValidate onSubmit={handleSubmit(submitted)}>
          <Controller
            name="price"
            control={control}
            rules={{ validate: () => refusal.current === null }}
            render={({ field, fieldState }) => (
              <CurrencyField {...field} label="Price" isInvalid={fieldState.invalid} onChange={(value, details) => { refusal.current = details.refusal; field.onChange(value); }} />
            )}
          />
          <button type="submit">Save</button>
        </form>
      );
    }
    render(<Order />);
    enter("-7");
    fireEvent.click(screen.getByText("Save"));
    await waitFor(() => expect(input()).toHaveAccessibleDescription("Enter a number without a minus sign."));
    expect(submitted).not.toHaveBeenCalled();
  });

  it("goes back to its first value when a native form is reset, controlled too", () => {
    function Controlled() {
      const [value, setValue] = useState<number | null>(1500);
      return <form data-testid="form"><CurrencyField aria-label="Amount" value={value} onChange={setValue} /></form>;
    }
    render(<Controlled />);
    enter("9");
    act(() => screen.getByTestId<HTMLFormElement>("form").reset());
    expect(input()).toHaveValue("1,500");
  });

  it("shows a server error of its form until the amount is edited", () => {
    render(<Form validationErrors={{ amount: "Server says no" }}><CurrencyField aria-label="Amount" name="amount" defaultValue={5} /></Form>);
    expect(input()).toHaveAccessibleDescription("Server says no");
    expect(input()).toHaveAttribute("aria-invalid", "true");
    enter("6");
    expect(input()).not.toHaveAttribute("aria-invalid", "true");
  });

  it("writes amounts the way the locale writes money", () => {
    const shown = (locale: string, currency: string, value: number) => {
      show({ currency, defaultValue: value }, locale);
      const text = input().value;
      cleanup();
      const money = new Intl.NumberFormat(locale, { style: "currency", currency }).formatToParts(value).filter((part) => ["integer", "group", "decimal", "fraction"].includes(part.type)).map((part) => part.value).join("");
      expect(text, locale).toBe(money);
    };
    for (const locale of ["en-IN", "fr-CH", "de-AT", "de-CH", "nl-NL", "sv-SE"]) shown(locale, "CHF", 1234567.5);
  });

  it("shows no error of its own while read-only, names one decimal, and passes data attributes on", () => {
    show({ isReadOnly: true, isRequired: true });
    fireEvent.blur(input());
    expect(input()).not.toHaveAttribute("aria-invalid", "true");
    cleanup();
    render(<CurrencyField aria-label="Amount" decimals={1} data-testid="amount" />);
    enter("1.25");
    fireEvent.blur(input());
    expect(input()).toHaveAccessibleDescription("Use at most 1 decimal.");
    expect(screen.getByTestId("amount")).toHaveAttribute("data-slot", "currency-field");
  });

  it("does not take a comma that replaces the whole text for its own old one", () => {
    const { onChange } = show({ decimals: 2 });
    enter("3800");
    expect(input()).toHaveValue("3,800");
    fireEvent.input(input(), { target: { value: "3,80" }, inputType: "insertText", data: "3,80" });
    expect(onChange).toHaveBeenLastCalledWith(3.8, { refusal: null });
  });

  it("shows a NaN, which other number fields use for empty, as empty", () => {
    render(<CurrencyField aria-label="Amount" value={Number.NaN} onChange={() => {}} />);
    expect(input()).toHaveValue("");
  });

  it("gives a ref to the text input", () => {
    const ref = createRef<HTMLInputElement>();
    render(<CurrencyField aria-label="Amount" ref={ref} />);
    expect(ref.current).toBe(input());
  });
});
