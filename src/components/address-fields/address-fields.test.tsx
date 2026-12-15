// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { AddressFields, type AddressFieldsProps } from "./address-fields";
import type { AddressValue } from "./address-format";
import { addressMessagesNl } from "./address-messages";

afterEach(cleanup);

function Controlled({ initial, onChange, ...props }: Omit<AddressFieldsProps, "value"> & { initial: AddressValue }) {
  const [value, setValue] = useState(initial);
  return (
    <AddressFields
      {...props}
      value={value}
      onChange={(next, details) => {
        setValue(next);
        onChange?.(next, details);
      }}
    />
  );
}

const textbox = (name: string | RegExp) => screen.getByRole("textbox", { name }) as HTMLInputElement;
/** Field labels in order. */
const labels = () => [...document.querySelectorAll("[data-slot=address-fields-row] :is([data-slot=label], [data-slot=field-label])")].map((label) => label.textContent);

describe("AddressFields", () => {
  it.each([
    ["en-US", "usa", "United States"],
    ["en-US", "uk", "United Kingdom"],
    ["nl-NL", "VS", "Verenigde Staten"],
    ["nl-NL", "Amerika", "Verenigde Staten"],
    ["nl-NL", "Germany", "Duitsland"],
    ["en-US", "Nederland", "Netherlands"],
  ])("in %s, finds the country by '%s' and Enter picks it", (locale, typed, shown) => {
    render(
      <KitProvider locale={locale} messages={locale === "nl-NL" ? addressMessagesNl : {}}>
        <Controlled initial={{ country: "" }} />
      </KitProvider>,
    );
    const country = screen.getByRole("combobox", { name: locale === "nl-NL" ? "Land" : "Country" });
    act(() => country.focus());
    fireEvent.change(country, { target: { value: typed } });
    expect(within(screen.getByRole("listbox")).getAllByRole("option")[0]).toHaveAccessibleName(shown);
    fireEvent.keyDown(country, { key: "Enter" });
    expect(country).toHaveValue(shown);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("says under the state which state a US ZIP code is in", () => {
    render(<Controlled initial={{ country: "US", street: "350 5th Ave", city: "New York", state: "CA", postalCode: "10001" }} />);
    expect(screen.queryByText("10001 is in New York.")).toBeNull();
    fireEvent.blur(textbox("ZIP code"));
    expect(screen.getByText("10001 is in New York.")).toBeInTheDocument();
  });

  it("applies a valid host suggestion once and lets the person choose a different country", () => {
    const onChange = vi.fn();
    const view = render(<Controlled initial={{ country: "" }} countries={["NL", "FR"]} onChange={onChange} />);
    view.rerender(<Controlled initial={{ country: "" }} countries={["NL", "FR"]} suggestedCountry="nl" onChange={onChange} />);
    const country = screen.getByRole("combobox", {name: "Country"});
    expect(country).toHaveValue("Netherlands");
    expect(onChange).toHaveBeenCalledTimes(1);
    act(() => country.focus());
    fireEvent.keyDown(country, {key: "ArrowDown"});
    fireEvent.click(screen.getByRole("option", {name: "France"}));
    expect(country).toHaveValue("France");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("ignores suggestions outside the allowed countries or arriving after focus", () => {
    const onChange = vi.fn();
    const view = render(<Controlled initial={{ country: "" }} countries={["NL"]} suggestedCountry="FR" onChange={onChange} />);
    const country = screen.getByRole("combobox", {name: "Country"});
    expect(country).toHaveValue("");
    act(() => country.focus());
    view.rerender(<Controlled initial={{ country: "" }} countries={["NL"]} suggestedCountry="NL" onChange={onChange} />);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps an existing address when a host suggestion differs", () => {
    const onChange = vi.fn();
    render(<Controlled initial={{ country: "GB", city: "London" }} suggestedCountry="NL" onChange={onChange} />);
    expect(screen.getByRole("combobox", {name: "Country"})).toHaveValue("United Kingdom");
    expect(onChange).not.toHaveBeenCalled();
  });
  it("renders the NL layout: country, street + house number + addition, postcode + city", () => {
    render(<AddressFields value={{ country: "NL" }} />);
    const group = screen.getByRole("group", { name: "Address" });
    expect(within(group).getByRole("combobox", { name: "Country" })).toHaveValue("Netherlands");
    expect(labels()).toEqual(["Street", "House number", "Addition", "Postal code", "City"]);
    expect(textbox("Postal code")).toHaveAttribute("placeholder", "1234 AB");
    expect(textbox("Postal code")).toHaveAttribute("autocomplete", "postal-code");
    expect(textbox("House number")).toBeRequired();
    expect(textbox("Addition")).not.toBeRequired();
    expect(group).toHaveAttribute("data-country", "NL");
  });

  it("shows an SVG flag on the selected country and on every country option, not emoji letters", () => {
    const { container } = render(<AddressFields value={{ country: "NL" }} countries={["NL", "BE", "FR"]} />);
    expect(container.querySelector('[data-slot="country-flag"]')).toHaveAttribute("data-country", "NL");
    fireEvent.click(within(screen.getByRole("group", { name: "Address" })).getAllByRole("button")[0]!);
    const options = screen.getAllByRole("option");
    expect(options.map((option) => option.querySelector('[data-slot="country-flag"]')?.getAttribute("data-country"))).toEqual(["NL", "BE", "FR"]);
    expect(options.map((option) => option.textContent)).toEqual(["Netherlands", "Belgium", "France"]);
  });

  it("shows a state list, ZIP code and a single street line for the US", () => {
    render(<AddressFields value={{ country: "US", state: "CA" }} />);
    expect(labels()).toEqual(["Street address", "Apartment, suite, etc.", "City", "State", "ZIP code"]);
    expect(screen.queryByRole("textbox", { name: "House number" })).toBeNull();
    expect(screen.getByRole("button", { name: /California/ })).toBeInTheDocument();
    expect(textbox("ZIP code")).toHaveAttribute("placeholder", "95014");
  });

  it("emits field edits with the validity for the country", () => {
    const onChange = vi.fn();
    render(<Controlled initial={{ country: "NL", street: "Damrak", houseNumber: "1", city: "Amsterdam" }} onChange={onChange} />);
    fireEvent.change(textbox("Postal code"), { target: { value: "1012 LG" } });
    expect(onChange).toHaveBeenLastCalledWith(
      { country: "NL", street: "Damrak", houseNumber: "1", city: "Amsterdam", postalCode: "1012 LG" },
      expect.objectContaining({ isValid: true, issues: [] }),
    );
    fireEvent.change(textbox("City"), { target: { value: "" } });
    expect(onChange.mock.lastCall![0]).not.toHaveProperty("city");
    expect(onChange.mock.lastCall![1]).toMatchObject({ isValid: false, issues: [{ field: "city", reason: "required" }] });
  });

  it("shows an invalid postcode only after the field is left, with the country's example", () => {
    render(<Controlled initial={{ country: "NL" }} />);
    fireEvent.change(textbox("Postal code"), { target: { value: "12" } });
    expect(screen.queryByText("Use a format like 1234 AB.")).toBeNull();
    fireEvent.blur(textbox("Postal code"));
    expect(screen.getByText("Use a format like 1234 AB.")).toBeInTheDocument();
    expect(textbox("Postal code")).toHaveAttribute("aria-invalid", "true");
  });

  it("upper-cases the postcode when it is left", () => {
    render(<Controlled initial={{ country: "NL" }} />);
    fireEvent.change(textbox("Postal code"), { target: { value: " 1012lg " } });
    fireEvent.blur(textbox("Postal code"));
    expect(textbox("Postal code")).toHaveValue("1012LG");
    expect(screen.queryByText(/Use a format like/)).toBeNull();
  });

  it("marks every empty required field when its form is submitted", () => {
    render(
      <form onSubmit={(event) => event.preventDefault()}>
        <Controlled initial={{ country: "DE" }} />
        <button type="submit">Save</button>
      </form>,
    );
    fireEvent.submit(screen.getByRole("button", { name: "Save" }).closest("form")!);
    for (const label of ["Street", "House number", "Postal code", "City"]) expect(screen.getByText(`${label} is required.`)).toBeInTheDocument();
  });

  it("shows server errors at once, in place of the built-in message", () => {
    render(<AddressFields value={{ country: "NL", postalCode: "12" }} errors={{ postalCode: "Unknown postcode", country: "We don't ship there" }} />);
    expect(screen.getByText("Unknown postcode")).toBeInTheDocument();
    expect(screen.getByText("We don't ship there")).toBeInTheDocument();
  });

  it("lets apps word the built-in errors", () => {
    render(<Controlled initial={{ country: "NL" }} errorMessage={({ field, reason }) => `${field}:${reason}`} />);
    fireEvent.blur(textbox("City"));
    expect(screen.getByText("city:required")).toBeInTheDocument();
  });

  it("switches the layout with the country and carries the street over", () => {
    const onChange = vi.fn();
    render(<Controlled initial={{ country: "NL", street: "Damrak", houseNumber: "1", city: "Amsterdam" }} onChange={onChange} countries={["NL", "GB"]} />);
    const country = screen.getByRole("combobox", { name: "Country" });
    fireEvent.keyDown(country, { key: "ArrowDown" });
    fireEvent.click(screen.getByRole("option", { name: "United Kingdom" }));
    expect(onChange).toHaveBeenLastCalledWith({ country: "GB", street: "Damrak 1", city: "Amsterdam" }, expect.objectContaining({ isValid: false }));
    expect(labels()).toEqual(["Street address", "Apartment, suite, etc.", "Post town", "Postal code"]);
    expect(textbox("Street address")).toHaveValue("Damrak 1");
  });

  it("restricts and pins countries", () => {
    render(<AddressFields value={{ country: "NL" }} countries={["NL", "BE", "DE"]} preferredCountries={["DE"]} />);
    fireEvent.keyDown(screen.getByRole("combobox", { name: "Country" }), { key: "ArrowDown" });
    expect(screen.getAllByRole("option").map(option => option.querySelector("[data-slot=option-label]")?.textContent)).toEqual(["Germany", "Netherlands", "Belgium"]);
    expect(screen.getByRole("option", { name: "Germany" }).querySelector("[data-slot=country-flag]")).toHaveAttribute("data-country", "DE");
  });

  it("can force the house number into the street line", () => {
    render(<AddressFields value={{ country: "NL" }} houseNumber="inline" />);
    expect(labels()[0]).toBe("Street address");
  });

  it("names inputs under a prefix, with autofill sections", () => {
    render(<AddressFields value={{ country: "NL" }} name="shipping" autoCompleteSection="shipping" />);
    expect(textbox("Postal code")).toHaveAttribute("name", "shipping.postalCode");
    expect(textbox("Postal code")).toHaveAttribute("autocomplete", "shipping postal-code");
  });

  it("disables and makes read-only every control", () => {
    const { rerender } = render(<AddressFields value={{ country: "US" }} isDisabled />);
    expect(screen.getByRole("combobox", { name: "Country" })).toBeDisabled();
    expect(textbox("City")).toBeDisabled();
    rerender(<AddressFields value={{ country: "US" }} isReadOnly />);
    expect(textbox("City")).toHaveAttribute("readonly");
  });

  it("shows up to three street lines", () => {
    render(<AddressFields value={{ country: "NL" }} addressLines={3} />);
    expect(labels()).toEqual(["Street", "House number", "Addition", "Apartment, suite, etc.", "Address line 3", "Postal code", "City"]);
    expect(textbox("Address line 3")).toHaveAttribute("autocomplete", "address-line3");
  });

  it("applies per-field limits to the inputs and reports values over them", () => {
    const onChange = vi.fn();
    render(<Controlled initial={{ country: "GB" }} fields={{ street: { maxLength: 10 }, postalCode: { required: false } }} onChange={onChange} />);
    expect(textbox("Street address")).toHaveAttribute("maxlength", "10");
    expect(textbox("Postal code")).not.toBeRequired();
    fireEvent.change(textbox("Street address"), { target: { value: "10 Downing Street" } });
    expect(onChange.mock.lastCall![1].issues).toContainEqual({ field: "street", reason: "tooLong", maxLength: 10 });
    fireEvent.blur(textbox("Street address"));
    expect(screen.getByText("Use at most 10 characters.")).toBeInTheDocument();
  });

  it("hides chosen fields or every optional one", () => {
    const { rerender } = render(<AddressFields value={{ country: "NL" }} fields={{ houseNumberAddition: { hidden: true } }} />);
    expect(labels()).toEqual(["Street", "House number", "Postal code", "City"]);
    rerender(<AddressFields value={{ country: "IE" }} optionalFields="hide" />);
    expect(labels()).toEqual(["Street address", "City"]);
  });

  it("stores the chosen state in the requested form, or takes it as free text", () => {
    const onChange = vi.fn();
    render(<Controlled initial={{ country: "US" }} stateValue="name" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /State/ }));
    fireEvent.click(screen.getByRole("option", { name: "California" }));
    expect(onChange.mock.lastCall![0]).toMatchObject({ state: "California" });
    expect(screen.getByRole("button", { name: /California/ })).toBeInTheDocument();
    cleanup();
    render(<AddressFields value={{ country: "US", state: "Somewhere" }} stateList={false} />);
    expect(textbox("State")).toHaveValue("Somewhere");
  });

  it("moves or hides the country picker and places app content between fields", () => {
    const { rerender } = render(
      <AddressFields
        value={{ country: "NL" }}
        countryPosition="end"
        leading={<p>Recipient</p>}
        trailing={<p>Phone</p>}
        before={{ postalCode: <p>Before postcode</p> }}
        after={{ street: <p>After street</p>, state: <p>Never shown</p> }}
      />,
    );
    const order = () => [...screen.getByRole("group", { name: "Address" }).children].map((child) => child.textContent?.startsWith("Country") ? "country" : child.getAttribute("data-slot") === "address-fields-row" ? "row" : child.textContent).filter(Boolean);
    expect(order()).toEqual(["Recipient", "row", "After street", "Before postcode", "row", "country", "Phone"]);
    expect(screen.queryByText("Never shown")).toBeNull();
    rerender(<AddressFields value={{ country: "NL" }} countryPosition="none" name="shipping" />);
    expect(screen.queryByRole("combobox", { name: "Country" })).toBeNull();
    expect(document.querySelector("input[type=hidden][name='shipping.country']")).toHaveValue("NL");
  });

  it("translates labels and errors through the Kit catalog (Dutch ships with the Kit)", () => {
    render(
      <KitProvider locale="nl-NL" messages={addressMessagesNl} motion={false}>
        <Controlled initial={{ country: "NL" }} />
      </KitProvider>,
    );
    expect(screen.getByRole("group", { name: "Adres" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Land" })).toHaveValue("Nederland");
    expect(labels()).toEqual(["Straat", "Huisnummer", "Toevoeging", "Postcode", "Plaats"]);
    fireEvent.blur(textbox("Plaats"));
    expect(screen.getByText("Plaats is verplicht.")).toBeInTheDocument();
  });
});
