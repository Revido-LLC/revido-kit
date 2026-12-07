// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CountryFlag, hasCountryFlag } from "./country-flag";
import { examples, meta } from "./country-flag.examples";

afterEach(cleanup);

describe("CountryFlag", () => {
  it("renders the SVG flag of a country, whatever the case, hidden from assistive technology", () => {
    const { container } = render(<CountryFlag country="nl" />);
    const flag = container.querySelector('[data-slot="country-flag"]')!;
    expect(flag).toHaveAttribute("aria-hidden", "true");
    expect(flag).toHaveAttribute("data-country", "NL");
    expect(flag.querySelector("svg")).not.toBeNull();
    expect(flag.textContent).toBe("");
  });

  it("draws different flags for different countries", () => {
    const nl = render(<CountryFlag country="NL" />).container.innerHTML;
    cleanup();
    const be = render(<CountryFlag country="BE" />).container.innerHTML;
    expect(nl).not.toBe(be);
  });

  it("keeps the 3:2 ratio and a token width per size", () => {
    const { container, rerender } = render(<CountryFlag country="NL" />);
    const flag = container.firstElementChild!;
    expect(flag).toHaveClass("aspect-3/2", "w-(--size-step-4)");
    rerender(<CountryFlag country="NL" size="md" />);
    expect(container.firstElementChild).toHaveClass("w-(--size-step-5)");
    rerender(<CountryFlag country="NL" size="lg" />);
    expect(container.firstElementChild).toHaveClass("w-(--size-step-6)");
  });

  it("renders an empty box of the same size for an unknown code, so rows stay aligned", () => {
    const { container } = render(<CountryFlag country="ZZ" />);
    expect(container.querySelector("svg")).toBeNull();
    expect(container.firstElementChild).toHaveClass("aspect-3/2", "w-(--size-step-4)");
    expect(hasCountryFlag("ZZ")).toBe(false);
    expect(hasCountryFlag("default")).toBe(false);
    expect(hasCountryFlag("nl")).toBe(true);
  });

  it("covers the EU, GB, CH, NO and US", () => {
    for (const code of ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "GB", "CH", "NO", "US"]) {
      expect(hasCountryFlag(code), code).toBe(true);
    }
  });

  it("renders its examples", () => {
    expect(meta.component).toBe("CountryFlag");
    for (const example of examples) {
      const { container } = render(example.render());
      expect(container.querySelector('[data-slot="country-flag"]')).not.toBeNull();
      cleanup();
    }
  });
});
