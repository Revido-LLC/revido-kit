// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { PhoneField } from "./phone-field";

afterEach(cleanup);

const numberInput = (name = "Phone") => screen.getByRole("textbox", { name }) as HTMLInputElement;
const countryInput = () => screen.getByRole("combobox", { name: /^Country code/ }) as HTMLInputElement;
const type = (input: HTMLInputElement, value: string) => fireEvent.change(input, { target: { value } });
const paste = (input: HTMLInputElement, value: string) => {
  fireEvent.paste(input, { clipboardData: { getData: () => value } });
  fireEvent.change(input, { target: { value } });
};

describe("PhoneField", () => {
  it("renders one field: a named country picker and a tel input", () => {
    render(<PhoneField label="Phone" />);
    const input = numberInput();
    expect(input).toHaveAttribute("type", "tel");
    expect(input).toHaveAttribute("autocomplete", "tel");
    expect(input).toHaveAttribute("inputmode", "tel");
    expect(countryInput()).toHaveValue("+31");
    expect(screen.getByText("Phone").closest("[data-slot=phone-field]")).toContainElement(countryInput());
  });

  it("formats an NL mobile as typed and keeps the trunk prefix out of E.164", () => {
    const onChange = vi.fn();
    render(<PhoneField label="Phone" onChange={onChange} />);
    type(numberInput(), "0612345678");
    expect(numberInput()).toHaveValue("06 12345678");
    expect(onChange).toHaveBeenLastCalledWith("+31612345678", { country: "NL", isValid: true });
  });

  it("formats an NL landline", () => {
    const onChange = vi.fn();
    render(<PhoneField label="Phone" onChange={onChange} />);
    type(numberInput(), "0201234567");
    expect(numberInput()).toHaveValue("020 123 4567");
    expect(onChange).toHaveBeenLastCalledWith("+31201234567", { country: "NL", isValid: true });
  });

  it("switches the country to match a pasted foreign number and shows it nationally", () => {
    const onChange = vi.fn();
    const onCountryChange = vi.fn();
    render(<PhoneField label="Phone" onChange={onChange} onCountryChange={onCountryChange} />);
    paste(numberInput(), "+44 20 7946 0958");
    expect(countryInput()).toHaveValue("+44");
    expect(numberInput()).toHaveValue("020 7946 0958");
    expect(onCountryChange).toHaveBeenCalledWith("GB");
    expect(onChange).toHaveBeenLastCalledWith("+442079460958", { country: "GB", isValid: true });
  });

  it("stops taking digits at the longest NL number, without counting the formatting", () => {
    const onChange = vi.fn();
    render(<PhoneField label="Phone" onChange={onChange} />);
    // NL numbers have at most 11 significant digits (metadata), so 12 with the trunk 0.
    type(numberInput(), "06123456789999");
    expect(numberInput()).toHaveValue("061234567899");
    expect(onChange).toHaveBeenLastCalledWith("+3161234567899", { country: "NL", isValid: false });
    // Another digit typed into a full number is refused, not swapped for the last one.
    type(numberInput(), "0612345678997");
    expect(numberInput()).toHaveValue("061234567899");
    // A formatted number keeps its spaces and still takes every allowed digit.
    type(numberInput(), "06 12345678");
    expect(numberInput()).toHaveValue("06 12345678");
  });

  it("uses the selected country's own maximum", () => {
    const onChange = vi.fn();
    render(<PhoneField label="Phone" defaultCountry="GB" onChange={onChange} />);
    type(numberInput(), "02079460958999");
    expect(numberInput()).toHaveValue("020 7946 0958");
    expect(onChange).toHaveBeenLastCalledWith("+442079460958", { country: "GB", isValid: true });
  });

  it("keeps the first allowed digits of a long paste, after switching to the pasted country", () => {
    const onChange = vi.fn();
    render(<PhoneField label="Phone" onChange={onChange} />);
    paste(numberInput(), "+44 20 7946 0958 123 456");
    expect(countryInput()).toHaveValue("+44");
    expect(numberInput()).toHaveValue("020 7946 0958");
    expect(onChange).toHaveBeenLastCalledWith("+442079460958", { country: "GB", isValid: true });
  });

  it("falls back to E.164's 15 digits when the metadata has no limit", () => {
    const onChange = vi.fn();
    render(<PhoneField label="Phone" onChange={onChange} />);
    paste(numberInput(), "+999 1234 5678 9012 3456");
    expect(onChange).toHaveBeenLastCalledWith("+999123456789012", { country: "NL", isValid: false });
  });

  it("reads a 00 international prefix as +", () => {
    const onChange = vi.fn();
    render(<PhoneField label="Phone" defaultCountry="BE" onChange={onChange} />);
    paste(numberInput(), "0031 6 12345678");
    expect(countryInput()).toHaveValue("+31");
    expect(numberInput()).toHaveValue("06 12345678");
    expect(onChange).toHaveBeenLastCalledWith("+31612345678", { country: "NL", isValid: true });
  });

  it("shows the invalid error after the field is left, and announces it", () => {
    const onChange = vi.fn();
    render(<PhoneField label="Phone" onChange={onChange} />);
    type(numberInput(), "0991234567");
    expect(onChange).toHaveBeenLastCalledWith("+31991234567", { country: "NL", isValid: false });
    expect(numberInput()).not.toHaveAttribute("aria-invalid");
    fireEvent.blur(numberInput());
    expect(numberInput()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Enter a valid phone number.");
    const describedBy = numberInput().getAttribute("aria-describedby")!.split(" ");
    const error = document.querySelector("[data-slot=field-error]")!;
    expect(describedBy).toContain(error.id);
    expect(error).toHaveTextContent("Enter a valid phone number.");
  });

  it("shows the required error only for required fields, with translatable defaults", () => {
    render(
      <KitProvider messages={{ "Enter a phone number.": "Vul een telefoonnummer in.", "Country code: {country} (+{code})": "Landcode: {country} (+{code})" }}>
        <PhoneField label="Telefoon" isRequired />
      </KitProvider>,
    );
    expect(screen.getByRole("combobox", { name: "Landcode: Netherlands (+31)" })).toBeInTheDocument();
    fireEvent.blur(numberInput("Telefoon"));
    expect(screen.getByRole("status")).toHaveTextContent("Vul een telefoonnummer in.");
  });

  it("lets apps word each error and add their own rule", () => {
    render(
      <PhoneField
        label="Phone"
        errorMessage={({ reason, message }) => (reason === "custom" ? `Custom: ${message}` : `Reason: ${reason}`)}
        validate={(value) => (value.startsWith("+316") ? "Use a landline" : true)}
      />,
    );
    type(numberInput(), "0612345678");
    fireEvent.blur(numberInput());
    expect(screen.getByRole("status")).toHaveTextContent("Custom: Use a landline");
    type(numberInput(), "06123");
    // Editing hides the error until the field is left again, like every Kit field.
    expect(numberInput()).not.toHaveAttribute("aria-invalid");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    fireEvent.blur(numberInput());
    expect(screen.getByRole("status")).toHaveTextContent("Reason: invalid");
  });

  it("validates on form submit without the field being left", () => {
    const { container } = render(<form onSubmit={(event) => event.preventDefault()}><PhoneField label="Phone" isRequired /></form>);
    fireEvent.submit(container.querySelector("form")!);
    expect(screen.getByRole("status")).toHaveTextContent("Enter a phone number.");
  });

  it("follows a controlled E.164 value", () => {
    function Controlled() {
      const [phone, setPhone] = useState("+31612345678");
      return (
        <>
          <PhoneField label="Phone" value={phone} onChange={(value) => setPhone(value)} />
          <output data-testid="value">{phone}</output>
          <button type="button" onClick={() => setPhone("+4930123456")}>Set German</button>
          <button type="button" onClick={() => setPhone("")}>Clear</button>
        </>
      );
    }
    render(<Controlled />);
    expect(numberInput()).toHaveValue("06 12345678");
    type(numberInput(), "0201234567");
    expect(screen.getByTestId("value")).toHaveTextContent("+31201234567");
    fireEvent.click(screen.getByRole("button", { name: "Set German" }));
    expect(countryInput()).toHaveValue("+49");
    expect(numberInput()).toHaveValue("030 123456");
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(numberInput()).toHaveValue("");
  });

  it("reverts an edit the controlling parent refuses", () => {
    render(<PhoneField label="Phone" value="+31612345678" />);
    type(numberInput(), "0201234567");
    expect(numberInput()).toHaveValue("06 12345678");
  });

  it("reinterprets the typed digits when the country changes", () => {
    const onChange = vi.fn();
    render(<PhoneField label="Phone" countries={["NL", "BE", "DE"]} onChange={onChange} />);
    type(numberInput(), "0470123456");
    fireEvent.click(within(screen.getByText("Phone").closest("[data-slot=phone-field]") as HTMLElement).getAllByRole("button")[0]!);
    fireEvent.click(screen.getByRole("option", { name: "+32", description: "Belgium" }));
    expect(countryInput()).toHaveValue("+32");
    expect(numberInput()).toHaveValue("0470 12 34 56");
    expect(onChange).toHaveBeenLastCalledWith("+32470123456", { country: "BE", isValid: true });
  });

  it("filters countries by name and pins preferred ones on top", () => {
    render(<PhoneField label="Phone" countries={["NL", "BE", "BY", "BZ", "DE"]} preferredCountries={["DE", "BE"]} />);
    fireEvent.click(within(screen.getByText("Phone").closest("[data-slot=phone-field]") as HTMLElement).getAllByRole("button")[0]!);
    const options = screen.getAllByRole("option").map((option) => option.textContent);
    expect(options[0]).toContain("+49Germany");
    expect(options[1]).toContain("+32Belgium");
    type(countryInput(), "Belg");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([expect.stringContaining("+32")]);
  });

  it("restricts and orders the list with countries, rejecting numbers from elsewhere", () => {
    const onChange = vi.fn();
    render(<PhoneField label="Phone" countries={["BE", "NL"]} onChange={onChange} />);
    expect(countryInput()).toHaveValue("+31");
    paste(numberInput(), "+44 20 7946 0958");
    expect(countryInput()).toHaveValue("+31");
    expect(onChange).toHaveBeenLastCalledWith("+442079460958", { country: "NL", isValid: false });
  });

  it("disables and makes read-only both parts", () => {
    const { rerender } = render(<PhoneField label="Phone" defaultValue="+31201234567" isDisabled />);
    expect(numberInput()).toBeDisabled();
    expect(countryInput()).toBeDisabled();
    expect(numberInput()).toHaveValue("020 123 4567");
    rerender(<PhoneField label="Phone" defaultValue="+31201234567" isReadOnly />);
    expect(numberInput()).toHaveAttribute("readonly");
    expect(countryInput()).toHaveAttribute("readonly");
  });

  it("submits the E.164 value under its name", () => {
    const { container } = render(<form><PhoneField label="Phone" name="phone" defaultValue="+31612345678" /></form>);
    expect(new FormData(container.querySelector("form")!).get("phone")).toBe("+31612345678");
  });

  it("names the selected country for assistive technology", () => {
    render(<PhoneField label="Phone" countries={["NL", "BE"]} />);
    expect(countryInput()).toHaveAccessibleName("Country code: Netherlands (+31)");
    fireEvent.click(within(screen.getByText("Phone").closest("[data-slot=phone-field]") as HTMLElement).getAllByRole("button")[0]!);
    type(countryInput(), "31");
    expect(screen.getAllByRole("option").map((option) => option.textContent?.trim())).toEqual(["+31Netherlands"]);
  });

  it("sizes both controls on the shared scale", () => {
    render(<PhoneField label="Phone" size="lg" />);
    expect(numberInput().className).toContain("h-control-height-lg");
  });

  it.each(["sm", "md", "lg"] as const)("keeps the dial-code picker compact and gives the number the width (%s)", (size) => {
    const { container } = render(<PhoneField label="Phone" size={size} />);
    const controls = container.querySelector<HTMLElement>("[data-slot=phone-field-controls]")!;
    const picker = controls.querySelector<HTMLElement>("[data-slot=combobox]")!;
    const pickerClasses = picker.className.split(/\s+/);
    // The picker never grows or stretches, and has no fixed rem width: its input is as wide as the longest code.
    expect(pickerClasses).toContain("shrink-0");
    expect(pickerClasses.filter((name) => /^(?:flex-1|flex-auto|grow|flex-grow|w-)/.test(name))).toEqual([]);
    expect(countryInput().closest("[role=group]")!.className).toContain("[&_input]:w-(--phone-code-width)");
    // Longest dialling code in the full list is 3 digits (+358, +998): 4 characters plus half a ch of room.
    expect(controls.style.getPropertyValue("--phone-code-width")).toBe("4.5ch");
    const numberClasses = numberInput().className.split(/\s+/);
    expect(numberClasses).toContain("flex-1");
    expect(numberClasses).toContain("min-w-0");
  });

  it("sizes the picker to the longest code it can show", () => {
    const { container } = render(<PhoneField label="Phone" countries={["NL", "BE"]} />);
    expect(container.querySelector<HTMLElement>("[data-slot=phone-field-controls]")!.style.getPropertyValue("--phone-code-width")).toBe("3.5ch");
  });
});
