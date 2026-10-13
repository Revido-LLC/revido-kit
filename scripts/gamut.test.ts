import { describe, expect, it } from "vitest";
import { toHex } from "./gamut";

describe("toHex", () => {
  it("retains alpha in email borders while leaving opaque colors as six-digit hex", () => {
    expect(toHex("oklch(0.13 0.0044 75 / 9%)")).toMatch(/^#[0-9a-f]{6}17$/);
    expect(toHex("oklch(0.13 0.0044 75)")).toMatch(/^#[0-9a-f]{6}$/);
    expect(toHex("rgba(8, 7, 6, 0)")).toBe("#08070600");
  });
  it("rejects an unsupported color instead of silently serializing it", () => {
    expect(() => toHex("invalid")).toThrow("Cannot convert");
  });
});
