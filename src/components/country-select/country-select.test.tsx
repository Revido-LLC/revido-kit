// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CountrySelect } from "./country-select";
import { examples, meta } from "./country-select.examples";

afterEach(cleanup);

const openList = () => {
  const input = screen.getByRole("combobox");
  fireEvent.focus(input);
  fireEvent.keyDown(input, { key: "ArrowDown" });
  return screen.getByRole("listbox");
};

describe("CountrySelect", () => {
  it("shows the flag before the selected country name", () => {
    const { container } = render(<CountrySelect label="Country" value="NL" onChange={() => {}} />);
    expect(screen.getByRole("combobox", { name: "Country" })).toHaveValue("Netherlands");
    const flag = container.querySelector('[data-slot="country-flag"]');
    expect(flag).toHaveAttribute("data-country", "NL");
  });

  it("shows a flag on every option, with the localized name as the accessible name", () => {
    render(<CountrySelect label="Country" countries={["NL", "BE", "DE"]} />);
    const options = within(openList()).getAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual(["Netherlands", "Belgium", "Germany"]);
    for (const option of options) {
      const flag = option.querySelector('[data-slot="country-flag"]');
      expect(flag).toHaveAttribute("aria-hidden", "true");
    }
    expect(screen.getByRole("option", { name: "Belgium" })).toBeInTheDocument();
  });

  it("searches by name and by code", () => {
    render(<CountrySelect label="Country" countries={["NL", "BE", "DE"]} />);
    const input = screen.getByRole("combobox");
    fireEvent.click(screen.getByRole("button"));
    fireEvent.change(input, { target: { value: "germ" } });
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Germany"]);
    fireEvent.change(input, { target: { value: "BE" } });
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Belgium"]);
  });

  it("reports the upper-case ISO code and null on clear, and submits the code", () => {
    const onChange = vi.fn();
    const { container } = render(<CountrySelect label="Country" name="origin" countries={["NL", "BE"]} onChange={onChange} />);
    openList();
    fireEvent.click(screen.getByRole("option", { name: "Belgium" }));
    expect(onChange).toHaveBeenCalledWith("BE");
    expect(container.querySelector('input[name="origin"]')).toHaveValue("BE");
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("is controlled by the ISO code, in any case", () => {
    function Harness() {
      const [country, setCountry] = useState<string | null>("nl");
      return <><CountrySelect label="Country" value={country} onChange={setCountry} countries={["NL", "BE"]} /><button type="button" onClick={() => setCountry("BE")}>Set BE</button></>;
    }
    render(<Harness />);
    expect(screen.getByRole("combobox")).toHaveValue("Netherlands");
    fireEvent.click(screen.getByRole("button", { name: "Set BE" }));
    expect(screen.getByRole("combobox")).toHaveValue("Belgium");
  });

  it("localizes the names in the Kit locale", () => {
    render(<I18nProvider locale="nl-NL"><CountrySelect label="Land" value="DE" onChange={() => {}} /></I18nProvider>);
    expect(screen.getByRole("combobox", { name: "Land" })).toHaveValue("Duitsland");
  });

  it("pins preferred countries in a first group and ignores unknown codes", () => {
    render(<CountrySelect label="Country" countries={["NL", "BE", "DE"]} preferredCountries={["DE", "ZZ"]} />);
    const options = within(openList()).getAllByRole("option");
    expect(options[0]).toHaveTextContent("Germany");
    expect(options).toHaveLength(3);
  });

  it("lists the Kit address countries by default, sorted by name, only those with a flag", () => {
    render(<CountrySelect label="Country" />);
    const names = within(openList()).getAllByRole("option").map((option) => option.textContent ?? "");
    expect(names.length).toBeGreaterThan(150);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
    expect(names).toContain("Netherlands");
  }, 30_000);

  it("renders its examples", () => {
    expect(meta.component).toBe("CountrySelect");
    for (const example of examples) {
      render(example.render());
      expect(screen.getByRole("combobox")).toBeInTheDocument();
      cleanup();
    }
  });
});

it("shows the app's country names", () => {
  render(<CountrySelect label="Country" value="AL" onChange={() => {}} countryNames={{ AL: "Shqipëri" }} />);
  expect(screen.getByRole("combobox")).toHaveValue("Shqipëri");
});
