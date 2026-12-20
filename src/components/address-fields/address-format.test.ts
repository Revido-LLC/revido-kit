import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import pkg from "../../../package.json";
import * as kit from "../../index";
import { ADDRESS_COUNTRIES, ADDRESS_DATA_SOURCE } from "./address-data";
import {
  addressFormatFor,
  changeAddressCountry,
  findSubdivision,
  formatAddressLines,
  getAddressCountries,
  isAddressCountry,
  normalizeAddress,
  normalizePostcode,
  subdivisionValue,
  validateAddress,
  validatePostcode,
  type AddressFieldRules,
} from "./address-format";

const DIRECTIVE = /^\s*["']use client["']/;
const sourceOf = (file: string) => readFileSync(file, "utf8");

/** The file and every file it imports relatively, transitively. */
function moduleGraph(entry: string, seen = new Set<string>()): Set<string> {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  for (const [, spec] of sourceOf(entry).matchAll(/from\s+["'](\.{1,2}\/[^"']+)["']/g)) {
    const base = resolve(dirname(entry), spec!);
    const file = [`${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find((candidate) => existsSync(candidate));
    if (file) moduleGraph(file, seen);
  }
  return seen;
}

const rowNames = (country: string) => addressFormatFor(country).rows.map((row) => row.map((field) => field.name));

describe("addressFormatFor", () => {
  it("lays NL out with a separate house number and addition, then postcode and city", () => {
    const format = addressFormatFor("NL");
    expect(format.houseNumber).toBe("separate");
    expect(rowNames("NL")).toEqual([["street", "houseNumber", "houseNumberAddition"], ["postalCode", "city"]]);
    expect(format.fields.filter((field) => field.required).map((field) => field.name)).toEqual(["street", "houseNumber", "postalCode", "city"]);
    expect(format.fields.map((field) => field.label)).toEqual(["Street", "House number", "Addition", "Postal code", "City"]);
    expect(format.postalCodeExample).toBe("1234 AB");
    expect(format.subdivisions).toEqual([]);
  });

  it("keeps the number in the street line in GB, US and FR, with a second address line", () => {
    expect(rowNames("GB")).toEqual([["street"], ["addressLine2"], ["city"], ["postalCode"]]);
    expect(rowNames("US")).toEqual([["street"], ["addressLine2"], ["city", "state", "postalCode"]]);
    expect(rowNames("FR")[0]).toEqual(["street"]);
    expect(addressFormatFor("US").fields[0]).toMatchObject({ label: "Street address", autoComplete: "address-line1" });
  });

  it("names and requires the state the way each country does, with its list", () => {
    const us = addressFormatFor("US");
    expect(us.fields.find((field) => field.name === "state")).toMatchObject({ label: "State", required: true, autoComplete: "address-level1" });
    expect(us.fields.find((field) => field.name === "postalCode")).toMatchObject({ label: "ZIP code", example: "95014" });
    expect(us.subdivisions).toContainEqual({ key: "CA", name: "California", isoCode: "CA" });
    expect(addressFormatFor("CA").subdivisions.map((entry) => entry.key)).toContain("QC");
    expect(addressFormatFor("IT").fields.find((field) => field.name === "state")?.label).toBe("Province");
    expect(addressFormatFor("ES").subdivisions.find((entry) => entry.name === "Madrid")).toBeDefined();
    expect(addressFormatFor("AU").subdivisions.map((entry) => entry.key)).toContain("NSW");
    expect(addressFormatFor("IE").fields.find((field) => field.name === "postalCode")?.label).toBe("Eircode");
    expect(addressFormatFor("JP").subdivisions.find((entry) => entry.isoCode === "13")?.name).toBe("Tokyo");
  });

  it("splits the house number off in DE and BE but adds the addition only in NL and BE", () => {
    expect(rowNames("DE")[0]).toEqual(["street", "houseNumber"]);
    expect(rowNames("BE")[0]).toEqual(["street", "houseNumber", "houseNumberAddition"]);
  });

  it("lets apps force the house number mode and the second line", () => {
    expect(rowNames("NL")).not.toContainEqual(["addressLine2"]);
    expect(addressFormatFor("NL", { houseNumber: "inline" }).rows[0]!.map((field) => field.name)).toEqual(["street"]);
    expect(addressFormatFor("GB", { houseNumber: "separate", addressLine2: false }).rows[0]!.map((field) => field.name)).toEqual(["street", "houseNumber"]);
  });

  it("gives an unknown or lower-case code the generic layout", () => {
    expect(addressFormatFor("nl").country).toBe("NL");
    const unknown = addressFormatFor("XX");
    expect(unknown.isKnownCountry).toBe(false);
    expect(unknown.fields.map((field) => field.name)).toEqual(["street", "addressLine2", "city"]);
  });

  it("covers every country with a compilable postcode pattern that accepts its own example", () => {
    expect(getAddressCountries().length).toBeGreaterThan(240);
    expect(isAddressCountry("NL")).toBe(true);
    expect(isAddressCountry("XX")).toBe(false);
    for (const code of getAddressCountries()) {
      const format = addressFormatFor(code);
      if (format.postalCodeExample) expect(validatePostcode(code, format.postalCodeExample), code).toBe(true);
    }
  });

  it("records where the vendored data comes from", () => {
    expect(ADDRESS_DATA_SOURCE).toMatchObject({ license: "CC-BY-4.0", service: expect.stringContaining("chromium-i18n") });
    expect(Object.keys(ADDRESS_COUNTRIES)).toContain("NL");
  });
});

describe("validatePostcode", () => {
  it("checks the whole value against the country pattern, ignoring case and outer spaces", () => {
    expect(validatePostcode("NL", "1234 AB")).toBe(true);
    expect(validatePostcode("NL", " 1234ab ")).toBe(true);
    expect(validatePostcode("NL", "0123 AB")).toBe(false);
    expect(validatePostcode("NL", "1234 ABC")).toBe(false);
    expect(validatePostcode("DE", "10115")).toBe(true);
    expect(validatePostcode("DE", "1011")).toBe(false);
    expect(validatePostcode("GB", "SW1A 1AA")).toBe(true);
    expect(validatePostcode("US", "94105-1234")).toBe(true);
    expect(validatePostcode("CA", "K1A 0B1")).toBe(true);
    expect(validatePostcode("CA", "D1A 0B1")).toBe(false);
  });

  it("rejects empty values and accepts anything non-empty where the country has no pattern", () => {
    expect(validatePostcode("NL", "")).toBe(false);
    expect(validatePostcode("XX", "anything")).toBe(true);
  });

  it("normalizes spacing and case", () => {
    expect(normalizePostcode("  sw1a   1aa ")).toBe("SW1A 1AA");
  });
});

describe("validateAddress", () => {
  it("passes a complete NL address", () => {
    expect(validateAddress({ country: "NL", street: "Damrak", houseNumber: "1", postalCode: "1012 LG", city: "Amsterdam" })).toEqual([]);
  });

  it("reports required and invalid fields in form order", () => {
    expect(validateAddress({ country: "NL", street: "Damrak", postalCode: "12", city: "" })).toEqual([
      { field: "houseNumber", reason: "required" },
      { field: "postalCode", reason: "invalid" },
      { field: "city", reason: "required" },
    ]);
    expect(validateAddress({ country: "US", street: "1 Main St", city: "Springfield", state: "Narnia", postalCode: "62701" })).toEqual([
      { field: "state", reason: "invalid" },
    ]);
    expect(validateAddress({ country: "" })).toEqual([{ field: "country", reason: "required" }]);
  });

  it("accepts a state by key, ISO code or name", () => {
    expect(findSubdivision("US", "california")?.key).toBe("CA");
    expect(findSubdivision("IE", "D")?.key).toBe("Co. Dublin");
    expect(validateAddress({ country: "US", street: "1 Main St", city: "Springfield", state: "Illinois", postalCode: "62701" })).toEqual([]);
  });
});

describe("changeAddressCountry", () => {
  it("folds a separate house number into the street line and drops what the new country doesn't use", () => {
    expect(changeAddressCountry({ country: "NL", street: "Damrak", houseNumber: "1", houseNumberAddition: "A", postalCode: "1012 LG", city: "Amsterdam" }, "GB")).toEqual({
      country: "GB", street: "Damrak 1 A", postalCode: "1012 LG", city: "Amsterdam",
    });
    expect(changeAddressCountry({ country: "US", street: "1 Main St", state: "CA", city: "LA" }, "DE")).toEqual({ country: "DE", street: "1 Main St", city: "LA" });
  });

  it("keeps a state the new country also has, as its key", () => {
    expect(changeAddressCountry({ country: "US", state: "Ontario" }, "CA").state).toBe("ON");
    expect(changeAddressCountry({ country: "US", state: "CA" }, "AU").state).toBeUndefined();
  });
});

describe("formatAddressLines", () => {
  it("prints in the country's order with its upper-case parts", () => {
    expect(formatAddressLines({ country: "NL", street: "Damrak", houseNumber: "1", houseNumberAddition: "A", postalCode: "1012 LG", city: "Amsterdam" })).toEqual(["Damrak 1 A", "1012 LG AMSTERDAM"]);
    expect(formatAddressLines({ country: "US", street: "1600 Amphitheatre Pkwy", city: "Mountain View", state: "California", postalCode: "94043" })).toEqual(["1600 Amphitheatre Pkwy", "MOUNTAIN VIEW, CA 94043"]);
    expect(formatAddressLines({ country: "US", street: "1 Main St", city: "Springfield", postalCode: "62701" })).toEqual(["1 Main St", "SPRINGFIELD 62701"]);
    expect(formatAddressLines({ country: "GB", street: "10 Downing Street", city: "London", postalCode: "sw1a 2aa" })).toEqual(["10 Downing Street", "LONDON", "SW1A 2AA"]);
  });
});

describe("app options", () => {
  const names = (format: ReturnType<typeof addressFormatFor>) => format.rows.map((row) => row.map((field) => field.name));

  it("shows one, two or three street lines; addressLine2 stays a shorthand", () => {
    expect(names(addressFormatFor("NL", { addressLines: 3 }))).toEqual([["street", "houseNumber", "houseNumberAddition"], ["addressLine2"], ["addressLine3"], ["postalCode", "city"]]);
    expect(names(addressFormatFor("GB", { addressLines: 1 }))).toEqual([["street"], ["city"], ["postalCode"]]);
    expect(names(addressFormatFor("NL", { addressLine2: true }))).toContainEqual(["addressLine2"]);
    expect(names(addressFormatFor("GB", { addressLine2: true, addressLines: 3 }))).toContainEqual(["addressLine3"]);
    expect(addressFormatFor("US", { addressLines: 3 }).fields.find((field) => field.name === "addressLine3")).toMatchObject({ label: "Address line 3", required: false, autoComplete: "address-line3" });
  });

  it("applies per-field limits and required overrides, and validates them", () => {
    const fields: AddressFieldRules = { street: { maxLength: 10 }, addressLine2: { required: true }, postalCode: { required: false } };
    const format = addressFormatFor("GB", { fields });
    expect(format.fields.find((field) => field.name === "street")).toMatchObject({ maxLength: 10 });
    expect(format.fields.find((field) => field.name === "addressLine2")?.required).toBe(true);
    expect(format.fields.find((field) => field.name === "postalCode")?.required).toBe(false);
    expect(validateAddress({ country: "GB", street: "10 Downing Street", city: "London" }, { fields })).toEqual([
      { field: "street", reason: "tooLong", maxLength: 10 },
      { field: "addressLine2", reason: "required" },
    ]);
    expect(validateAddress({ country: "GB", street: " 10 Downing ", addressLine2: "Flat 1", city: "London" }, { fields })).toEqual([]);
  });

  it("hides fields, or every optional one, but never adds one the country lacks", () => {
    expect(names(addressFormatFor("NL", { fields: { houseNumberAddition: { hidden: true } } }))[0]).toEqual(["street", "houseNumber"]);
    expect(names(addressFormatFor("IE", { optionalFields: "hide" }))).toEqual([["street"], ["city"]]);
    expect(names(addressFormatFor("IE", { optionalFields: "hide", fields: { postalCode: { hidden: false } } }))).toEqual([["street"], ["city"], ["postalCode"]]);
    expect(names(addressFormatFor("NL", { fields: { state: { hidden: false } } })).flat()).not.toContain("state");
    expect(names(addressFormatFor("US", { fields: { postalCode: { hidden: true } } }))).toEqual([["street"], ["addressLine2"], ["city", "state"]]);
    expect(validateAddress({ country: "US", street: "1 Main St", city: "Springfield", state: "IL" }, { fields: { postalCode: { hidden: true } } })).toEqual([]);
  });

  it("stores the state as key, ISO code or name, and can make it free text", () => {
    const tokyo = addressFormatFor("JP").subdivisions.find((entry) => entry.isoCode === "13")!;
    expect([subdivisionValue(tokyo), subdivisionValue(tokyo, "isoCode"), subdivisionValue(tokyo, "name")]).toEqual(["東京都", "13", "Tokyo"]);
    expect(subdivisionValue({ key: "AS", name: "American Samoa" }, "isoCode")).toBe("AS");
    expect(addressFormatFor("US", { stateValue: "name" }).stateValue).toBe("name");
    expect(changeAddressCountry({ country: "US", state: "Ontario" }, "CA", { stateValue: "name" }).state).toBe("Ontario");
    expect(changeAddressCountry({ country: "US", state: "Co. Dublin" }, "IE", { stateValue: "isoCode" }).state).toBe("D");
    expect(addressFormatFor("US", { stateList: false }).subdivisions).toEqual([]);
    expect(validateAddress({ country: "US", street: "1 Main St", city: "Springfield", state: "Narnia", postalCode: "62701" }, { stateList: false })).toEqual([]);
  });

  it("normalizes an address for storage with the same options", () => {
    expect(normalizeAddress({ country: "us", street: " 1 Main St ", city: "Springfield", state: "illinois", postalCode: " 62701 ", houseNumber: "1" }, { stateValue: "isoCode" })).toEqual({
      country: "US", street: "1 Main St", city: "Springfield", state: "IL", postalCode: "62701",
    });
    expect(normalizeAddress({ country: "NL", postalCode: "1012lg", addressLine3: "x" }, { addressLines: 3 })).toEqual({ country: "NL", postalCode: "1012LG", addressLine3: "x" });
  });

  it("prints the extra address lines", () => {
    expect(formatAddressLines({ country: "GB", street: "1 High St", addressLine2: "Unit 4", addressLine3: "Riverside Estate", city: "Leeds", postalCode: "LS1 1AA" })).toEqual(["1 High St", "Unit 4", "Riverside Estate", "LEEDS", "LS1 1AA"]);
  });
});

describe("address helpers (server-safe module)", () => {
  it("live in a module without a client boundary, all the way down", () => {
    const graph = [...moduleGraph(join(__dirname, "address-format.ts"))];
    expect(graph.length).toBeGreaterThan(1);
    for (const file of graph) expect(sourceOf(file), file).not.toMatch(DIRECTIVE);
  });

  it("are published as @revido/kit/address and re-exported from the package root", () => {
    expect(pkg.exports["./address"]).toBe("./src/components/address-fields/address-format.ts");
    expect(pkg.publishConfig.exports["./address"]).toEqual({
      types: "./dist/components/address-fields/address-format.d.ts",
      default: "./dist/components/address-fields/address-format.js",
    });
    expect(kit.addressFormatFor).toBe(addressFormatFor);
    expect(kit.validatePostcode).toBe(validatePostcode);
    expect(kit.validateAddress).toBe(validateAddress);
  });
});

describe("US ZIP code and state", () => {
  const address = { country: "US", street: "350 5th Ave", city: "New York", postalCode: "10001" };

  it("refuses a state that the ZIP code is not in, and names the right one", () => {
    expect(validateAddress({ ...address, state: "CA" })).toEqual([{ field: "state", reason: "mismatch", expected: "New York" }]);
  });

  it("accepts the state of the ZIP code, by key, name or a ZIP+4", () => {
    expect(validateAddress({ ...address, state: "NY" })).toEqual([]);
    expect(validateAddress({ ...address, state: "New York", postalCode: "10001-2062" })).toEqual([]);
    expect(validateAddress({ ...address, city: "Beverly Hills", state: "CA", postalCode: "90210" })).toEqual([]);
  });

  it("accepts each state of a ZIP code that crosses a state line", () => {
    expect(validateAddress({ ...address, city: "Fort Campbell", state: "KY", postalCode: "42223" })).toEqual([]);
    expect(validateAddress({ ...address, city: "Fort Campbell", state: "TN", postalCode: "42223" })).toEqual([]);
  });

  it("checks nothing more while the ZIP code or the state is wrong in itself", () => {
    expect(validateAddress({ ...address, state: "CA", postalCode: "1000" })).toEqual([{ field: "postalCode", reason: "invalid" }]);
  });
});
