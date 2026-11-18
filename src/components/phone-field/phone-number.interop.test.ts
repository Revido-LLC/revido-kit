import { describe, expect, it, vi } from "vitest";

// Some CommonJS loaders (tsx running a Node script that imports the Kit) hand
// `require("…/metadata.max.json")` back as `{ default: data }`. The library then
// throws on first use, and PhoneField's module-level country list turned that
// into a crash on `import "@revido-llc/kit"`. Simulate that loader here.
vi.mock("libphonenumber-js/metadata.max", async () => {
  const real = (await vi.importActual<{ default: unknown }>("libphonenumber-js/metadata.max")).default;
  return { default: { default: real } };
});

describe("phone helpers with a default-wrapped metadata module", () => {
  it("loads and validates when the metadata arrives wrapped in a default export", async () => {
    const phone = await import("./phone-number");
    expect(phone.getPhoneCountries()).toContain("NL");
    expect(phone.getPhoneCallingCode("NL")).toBe("31");
    expect(phone.isPhoneCountryCode("GB")).toBe(true);
    expect(phone.parsePhoneNumber("06 12345678", "NL")?.e164).toBe("+31612345678");
  });
});
