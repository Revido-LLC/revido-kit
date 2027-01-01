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

  it("reads back what it writes, in every locale and format", () => {
    const locales = ["en-IN", "de-DE", "de-AT", "de-CH", "fr-FR", "fr-CH", "es-ES", "sv-SE", "he-IL", "ar-EG", "fa-IR"];
    const formats: Intl.NumberFormatOptions[] = [{}, { style: "currency", currency: "CHF" }, { style: "currency", currency: "EUR", currencyDisplay: "code" }, { style: "percent", maximumFractionDigits: 1 }, { style: "unit", unit: "kilogram" }];
    for (const locale of locales) for (const formatOptions of formats) for (const value of [12.5, 1234567.5]) {
      const number = formatOptions.style === "percent" ? value / 100 : value;
      const onChange = vi.fn();
      const { container, unmount } = render(<I18nProvider locale={locale}><NumberField aria-label="Sum" name="sum" defaultValue={number} formatOptions={formatOptions} onChange={onChange} /></I18nProvider>);
      const where = `${locale} ${JSON.stringify(formatOptions)} ${screen.getByRole<HTMLInputElement>("textbox").value}`;
      expect(Number(container.querySelector<HTMLInputElement>("[name=sum]")!.value), where).toBeCloseTo(number, 9);
      fireEvent.focus(screen.getByRole("textbox"));
      fireEvent.blur(screen.getByRole("textbox"));
      expect(onChange, where).not.toHaveBeenCalled();
      unmount();
    }
  }, 20_000);

  it("does not take a comma that replaces the whole text for its own old one", () => {
    const { container } = render(<NumberField aria-label="Sum" name="sum" defaultValue={3800} />);
    fireEvent.input(screen.getByRole("textbox"), { target: { value: "3,80" }, inputType: "insertText", data: "3,80" });
    expect(container.querySelector("[name=sum]")).toHaveValue("3.8");
  });

  it.each([["en-US", "1.234.567", 1234567], ["en-US", "1.234.567,50", 1234567.5], ["en-US", "1.234,50", 1234.5], ["en-US", "1,234,567.50", 1234567.5], ["de-DE", "1,234,567", 1234567], ["de-DE", "1,234,567.50", 1234567.5], ["de-DE", "1.234,50", 1234.5], ["fr-FR", "1,234.50", 1234.5]] as const)("reads %s %s typed key by key", (locale, typed, expected) => {
    const onChange = vi.fn();
    render(<I18nProvider locale={locale}><NumberField aria-label="Sum" onChange={onChange} /></I18nProvider>);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    fireEvent.focus(input);
    for (const key of typed) fireEvent.input(input, { target: { value: input.value + key }, inputType: "insertText", data: key });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(expected);
  });

  it("keeps a value whose format cannot be read back", () => {
    const onChange = vi.fn();
    render(<NumberField aria-label="Sum" defaultValue={1234} formatOptions={{ notation: "compact" }} onChange={onChange} />);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    expect(input).toHaveValue("1.2K");
    fireEvent.focus(input);
    fireEvent.blur(input);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith(1235);
  });

  it("steps over the decimal separator with Backspace and Delete instead of growing the number", () => {
    render(<NumberField aria-label="Sum" defaultValue={3.85} />);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    act(() => input.focus());
    input.setSelectionRange(2, 2);
    expect(fireEvent(input, new InputEvent("beforeinput", { inputType: "deleteContentBackward", bubbles: true, cancelable: true }))).toBe(false);
    expect(input.selectionStart).toBe(1);
    expect(fireEvent(input, new InputEvent("beforeinput", { inputType: "deleteContentForward", bubbles: true, cancelable: true }))).toBe(false);
    expect(input.selectionStart).toBe(2);
    expect(input).toHaveValue("3.85");
  });

  it("keeps the field's name in translated stepper names when the label is not a string", () => {
    render(<KitMessagesProvider messages={{ "Increase {label}": "Rrit {label}", "Decrease {label}": "Ul {label}" }}><NumberField showStepper label={<b>Sasia</b>} /></KitMessagesProvider>);
    expect(screen.getByRole("button", { name: "Rrit Sasia" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ul Sasia" })).toBeInTheDocument();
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
    fireEvent.input(field(), { target: { value: "1,23" }, inputType: "deleteContentBackward" });
    fireEvent.blur(field());
    expect(onChange).toHaveBeenLastCalledWith(123);
  });

  it.each([
    ["en-US", "1,000", "1,0000", 10000],
    ["en-US", "1,500", "1,5000", 15000],
    // Back at 12,50, which was twelve and a half when it was typed.
    ["en-US", "12,500", "12,50", 12.5],
    ["en-US", "1,000,000", "1,000,00", 100000],
    ["de-DE", "1.000", "1.0000", 10000],
  ])("goes on from thousands somebody typed: %s %s then %s", (locale, typed, next, number) => {
    const onChange = vi.fn();
    render(<I18nProvider locale={locale}><NumberField aria-label="Sum" defaultValue={7} onChange={onChange} /></I18nProvider>);
    const input = screen.getByRole<HTMLInputElement>("textbox");
    act(() => input.focus());
    for (let end = 1; end <= typed.length; end += 1) {
      fireEvent.input(input, { target: { value: typed.slice(0, end) }, inputType: "insertText", data: typed[end - 1] });
    }
    const isLonger = next.length > typed.length;
    fireEvent.input(input, { target: { value: next }, inputType: isLonger ? "insertText" : "deleteContentBackward", data: isLonger ? next.at(-1) : null });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(number);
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

  it.each([["nb-NO", "NOK", "kr.500", 500], ["nb-NO", "NOK", "500 kr.", 500], ["da-DK", "DKK", "kr.1.500,50", 1500.5], ["en-US", "USD", "$.50", 0.5]])("reads a shortened currency name with its point: %s %s %s", (locale, currency, text, value) => {
    const onChange = show({ formatOptions: { style: "currency", currency } }, locale);
    enter(text);
    expect(onChange).toHaveBeenLastCalledWith(value);
  });

  it("does not join a pasted amount to the one in the field", () => {
    const onChange = show({ formatOptions: { style: "currency", currency: "USD" }, defaultValue: 7 });
    for (const text of ["$.50", ".500", ",500", "$1,500.00"]) {
      fireEvent.focus(field());
      fireEvent.input(field(), { target: { value: `$7.00${text}` }, inputType: "insertFromPaste" });
      fireEvent.blur(field());
      expect(field(), text).toHaveValue("$7.00");
    }
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.input(field(), { target: { value: "$127.00" }, inputType: "insertFromPaste" });
    fireEvent.blur(field());
    expect(onChange).toHaveBeenLastCalledWith(127);
  });

  it("lets an amount replace one it shares its ends with", () => {
    for (const [before, after] of [[250.5, "1,250.5"], [2.5, "1,202.5"], [10.25, "1,000.25"]] as const) {
      const onChange = show({ defaultValue: before });
      const input = field() as HTMLInputElement;
      input.setSelectionRange(0, input.value.length);
      fireEvent(input, new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType: "insertText", data: after }));
      fireEvent.input(input, { target: { value: after }, inputType: "insertText", data: after });
      fireEvent.blur(input);
      expect(onChange).toHaveBeenLastCalledWith(Number(after.replace(",", "")));
      cleanup();
      // The same text put in front of the number is still a second amount.
      const joined = show({ defaultValue: before });
      const again = field() as HTMLInputElement;
      again.setSelectionRange(0, 0);
      fireEvent(again, new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType: "insertText", data: "1," }));
      fireEvent.input(again, { target: { value: `1,${before}` }, inputType: "insertText", data: "1," });
      fireEvent.blur(again);
      expect(joined).not.toHaveBeenCalled();
      cleanup();
      // A selection noted for a refused edit says nothing about the next one, which can come without a `beforeinput`.
      const stale = show({ defaultValue: before });
      const last = field() as HTMLInputElement;
      last.setSelectionRange(0, last.value.length);
      fireEvent(last, new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType: "insertText", data: "x" }));
      fireEvent.input(last, { target: { value: `1,${before}` }, inputType: "insertText", data: "1," });
      fireEvent.blur(last);
      expect(stale).not.toHaveBeenCalled();
      cleanup();
    }
  });

  it("forgets a replacement once it is done", () => {
    // The app keeps 250.5, so the field shows it again after the replacement was accepted.
    const onChange = show({ value: 250.5 });
    const input = field() as HTMLInputElement;
    input.setSelectionRange(0, input.value.length);
    fireEvent(input, new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType: "insertText", data: "1,250.5" }));
    fireEvent.input(input, { target: { value: "1,250.5" }, inputType: "insertText", data: "1,250.5" });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue("250.5");
    fireEvent.input(input, { target: { value: "1,250.5" }, inputType: "insertText", data: "1," });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("brings back a replaced amount with undo and redo", () => {
    for (const [before, after] of [[250.5, "1,250.5"], [2.5, "1,202.5"], [10.25, "1,000.25"]] as const) {
      const onChange = show({ defaultValue: before });
      const input = field() as HTMLInputElement;
      input.setSelectionRange(0, input.value.length);
      fireEvent(input, new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType: "insertText", data: after }));
      fireEvent.input(input, { target: { value: after }, inputType: "insertText", data: after });
      for (const [inputType, text] of [["historyUndo", String(before)], ["historyRedo", after]] as const) {
        fireEvent(input, new InputEvent("beforeinput", { bubbles: true, cancelable: true, inputType }));
        fireEvent.input(input, { target: { value: text }, inputType });
        expect(input, inputType).toHaveValue(text);
      }
      fireEvent.blur(input);
      expect(onChange).toHaveBeenLastCalledWith(Number(after.replace(",", "")));
      cleanup();
    }
  });

  it("reads a number that undo or redo brings back as it was typed", () => {
    for (const { start, steps, number } of [
      { start: undefined, steps: [["insertText", "1,23"], ["insertText", "1,234"], ["historyUndo", "1,23"]], number: 1.23 },
      { start: undefined, steps: [["insertText", "1,23"], ["insertText", "1,234"], ["historyUndo", "1,23"], ["historyRedo", "1,234"]], number: 1234 },
      { start: 1234, steps: [["insertFromAutoComplete", ""], ["insertText", "1,23"], ["historyUndo", ""], ["historyUndo", "1,234"], ["historyRedo", ""], ["historyRedo", "1,23"]], number: 1.23 },
      { start: 1234.5, steps: [["deleteContentBackward", ""], ["insertText", "1,23"], ["historyUndo", "1,234.5"]], number: 1234.5 },
      // The same text twice: 123 left by Backspace, then 1.23 typed over it.
      { start: 1234, steps: [["deleteContentBackward", "1,23"], ["insertText", "1,234"], ["insertText", "1,23"], ["historyUndo", "1,234"], ["historyUndo", "1,23"]], number: 123 },
      { start: 1234, steps: [["deleteContentBackward", "1,23"], ["insertText", "1,234"], ["insertText", "1,23"], ["historyUndo", "1,234"], ["historyUndo", "1,23"], ["historyRedo", "1,234"], ["historyRedo", "1,23"]], number: 1.23 },
      { start: undefined, steps: [["insertText", "1,23"], ["insertText", "1,234"], ["deleteContentBackward", "1,23"], ["insertText", "1,235"], ["historyUndo", "1,23"], ["historyUndo", "1,234"], ["historyUndo", "1,23"]], number: 1.23 },
      // An edit after an undo: what was undone is gone.
      { start: undefined, steps: [["insertText", "1,23"], ["historyUndo", ""], ["insertText", "1"], ["insertText", "1,234"], ["deleteContentBackward", "1,23"]], number: 123 },
    ] as const) {
      const onChange = show({ defaultValue: start });
      for (const [inputType, text] of steps) {
        fireEvent.input(field(), { target: { value: text }, inputType });
        expect(field(), `${inputType} ${text}`).toHaveValue(text);
      }
      fireEvent.blur(field());
      if (number === start) expect(onChange).not.toHaveBeenCalled();
      else expect(onChange).toHaveBeenLastCalledWith(number);
      cleanup();
    }
  });

  it("brings back a replaced amount after leaving the field", () => {
    show({ defaultValue: 250.5 });
    const edit = (inputType: string, value: string) => fireEvent.input(field(), { target: { value }, inputType });
    edit("deleteContentBackward", "");
    edit("insertText", "1,250.5");
    // The field writes the same text, so the browser can still undo.
    fireEvent.blur(field());
    edit("historyUndo", "250.5");
    expect(field()).toHaveValue("250.5");
    edit("historyRedo", "1,250.5");
    expect(field()).toHaveValue("1,250.5");
  });

  it("does not bring back an amount it refused", () => {
    const onChange = show({ defaultValue: 250.5 });
    for (const inputType of ["insertText", "historyRedo"]) {
      fireEvent.input(field(), { target: { value: "100,250.5" }, inputType });
      expect(field(), inputType).toHaveValue("250.5");
    }
    fireEvent.blur(field());
    expect(onChange).not.toHaveBeenCalled();
  });

  it("reads a pasted unit once, and keeps the number when the paste is unclear", () => {
    const onChange = show({ formatOptions: { style: "unit", unit: "meter" }, defaultValue: 7 });
    const paste = (text: string) => { field().select(); fireEvent.paste(field(), { clipboardData: { getData: () => text } }); };
    for (const text of ["5 mm", "5 km"]) paste(text);
    expect(onChange).not.toHaveBeenCalled();
    expect(field()).toHaveValue("7 m");
    paste("5 m");
    expect(onChange).toHaveBeenLastCalledWith(5);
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

it("lets each step button reach no further than the middle of the gap on touch screens", () => {
  render(<NumberField aria-label="Hours" showStepper />);
  expect(screen.getByRole("button", { name: "Decrease Hours" })).toHaveClass("static", "pointer-coarse:after:-end-px");
  expect(screen.getByRole("button", { name: "Increase Hours" })).toHaveClass("static", "pointer-coarse:after:-start-px");
});

it("can leave out the mark of a required field, which stays required", () => {
  const field = (more: { hideRequiredMark?: boolean }) => <NumberField label="Plan" isRequired {...more} />;
  const { container, rerender } = render(field({}));
  const label = () => container.querySelector('[data-slot="field-label"]');
  expect(label()).toHaveClass("group-data-[required]/field:after:content-['*']");
  rerender(field({ hideRequiredMark: true }));
  expect(label()).not.toHaveClass("group-data-[required]/field:after:content-['*']");
  expect(label()).toHaveClass("group-data-[required]/field:after:content-none");
  expect(container.querySelector('[data-slot="number-field"]')).toHaveAttribute("data-required", "true");
});
