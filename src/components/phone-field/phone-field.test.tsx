// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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
    render(<PhoneField label="Phone" value="+31612345678" onChange={() => {}} />);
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

  it("shows the flag of the country on the picker and on every option, keeping the country name as the description", () => {
    const { container } = render(<PhoneField label="Phone" countries={["NL", "BE"]} defaultCountry="NL" />);
    expect(container.querySelector('[data-slot="country-flag"]')).toHaveAttribute("data-country", "NL");
    fireEvent.click(within(screen.getByText("Phone").closest("[data-slot=phone-field]") as HTMLElement).getAllByRole("button")[0]!);
    const options = screen.getAllByRole("option");
    expect(options.map((option) => option.querySelector('[data-slot="country-flag"]')?.getAttribute("data-country"))).toEqual(["NL", "BE"]);
    expect(screen.getByRole("option", { name: "+32", description: "Belgium" })).toBeInTheDocument();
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
});

describe("PhoneField country names", () => {
  const names = { AL: "Shqipëri", IT: "Itali" };
  it("lists, searches and announces the app's country names", () => {
    render(<PhoneField label="Phone" defaultCountry="AL" countries={["AL", "IT", "NL"]} countryNames={names} />);
    const picker = countryInput();
    expect(picker).toHaveAccessibleName("Country code: Shqipëri (+355)");
    act(() => picker.focus());
    type(picker, "ital");
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent("Itali");
  });

  it("takes a function and keeps the browser's name for what it does not know", () => {
    render(<PhoneField label="Phone" defaultCountry="NL" countryNames={(code) => code === "AL" ? "Shqipëri" : undefined} />);
    expect(countryInput()).toHaveAccessibleName("Country code: Netherlands (+31)");
  });

  it("uses 16px text on touch at size lg", () => {
    render(<PhoneField label="Phone" size="lg" />);
    expect(numberInput()).toHaveClass("pointer-coarse:text-base");
    expect(countryInput().closest("[role=group]")).toHaveClass("pointer-coarse:text-base");
  });

  it("can leave out the mark of a required field, which stays required", () => {
    const field = (more: { hideRequiredMark?: boolean }) => <PhoneField label="Plan" isRequired {...more} />;
    const { container, rerender } = render(field({}));
    const label = () => container.querySelector('[data-slot="field-label"]');
    expect(label()).toHaveClass("group-data-[required]/field:after:content-['*']");
    rerender(field({ hideRequiredMark: true }));
    expect(label()).not.toHaveClass("group-data-[required]/field:after:content-['*']");
    expect(label()).toHaveClass("group-data-[required]/field:after:content-none");
    expect(container.querySelector('[data-slot="phone-field"]')).toHaveAttribute("data-required", "true");
  });
});
