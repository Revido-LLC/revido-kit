import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import pkg from "../../../package.json";
import * as kit from "../../index";
import { getPhoneCallingCode, getPhoneCountries, isPhoneCountryCode, isValidPhoneNumber, limitPhoneDigits, parsePhoneNumber } from "./phone-number";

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

describe("phone number helpers (server-safe module)", () => {
  it("validate NL mobiles and landlines, national or E.164", () => {
    expect(isValidPhoneNumber("06 12345678", "NL")).toBe(true);
    expect(isValidPhoneNumber("020 123 4567", "NL")).toBe(true);
    expect(isValidPhoneNumber("+31612345678")).toBe(true);
    expect(isValidPhoneNumber("0031 6 12345678")).toBe(true);
  });

  it("reject unallocated ranges, short numbers and empty input (full metadata, not only length)", () => {
    expect(isValidPhoneNumber("099 1234567", "NL")).toBe(false);
    expect(isValidPhoneNumber("06 1234", "NL")).toBe(false);
    expect(isValidPhoneNumber("")).toBe(false);
    expect(isValidPhoneNumber("not a number", "NL")).toBe(false);
  });

  it("parse a foreign number into plain parts", () => {
    expect(parsePhoneNumber("+44 20 7946 0958", "NL")).toEqual({
      e164: "+442079460958",
      country: "GB",
      countryCallingCode: "44",
      nationalNumber: "2079460958",
      isValid: true,
      national: "020 7946 0958",
      international: "+44 20 7946 0958",
    });
    expect(parsePhoneNumber("tel:+31201234567")?.e164).toBe("+31201234567");
    expect(parsePhoneNumber("")).toBeNull();
  });

  it("list regions and their dialling codes", () => {
    expect(getPhoneCountries()).toContain("NL");
    expect(getPhoneCallingCode("NL")).toBe("31");
    expect(isPhoneCountryCode("NL")).toBe(true);
    expect(isPhoneCountryCode("XX")).toBe(false);
  });

  it("lives in a module without a client boundary, all the way down", () => {
    const graph = [...moduleGraph(join(__dirname, "phone-number.ts"))];
    for (const file of graph) expect(sourceOf(file), file).not.toMatch(DIRECTIVE);
  });

  it("is published as @revido-llc/kit/phone and re-exported from the package root", () => {
    expect(pkg.exports["./phone"]).toBe("./src/components/phone-field/phone-number.ts");
    expect(pkg.publishConfig.exports["./phone"]).toEqual({
      types: "./dist/components/phone-field/phone-number.d.ts",
      default: "./dist/components/phone-field/phone-number.js",
    });
    expect(kit.isValidPhoneNumber).toBe(isValidPhoneNumber);
    expect(kit.parsePhoneNumber).toBe(parsePhoneNumber);
  });
});

describe("limitPhoneDigits", () => {
  it("keeps the digits that fit the region's longest number", () => {
    expect(limitPhoneDigits("06123456789999", "NL")).toBe("061234567899");
    expect(limitPhoneDigits("612345678999", "NL")).toBe("61234567899");
    expect(limitPhoneDigits("02079460958999", "GB")).toBe("02079460958");
    expect(limitPhoneDigits("12125551234999", "US", true)).toBe("12125551234");
  });

  it("never exceeds E.164's 15 digits, dialling code included", () => {
    expect(limitPhoneDigits("99912345678901234567", "NL", true)).toBe("999123456789012");
    // DE metadata allows 15 significant digits; with +49 that would break E.164.
    expect(limitPhoneDigits("0301234567890123456", "DE")).toBe("03012345678901");
  });
});
