import { describe, expect, it } from "vitest";
import { formatSizeLimit } from "./file-size";

describe("formatSizeLimit", () => {
  it.each([[5, "5 B"], [0, "0 B"], [1023, "1,023 B"], [500_000, "500 KB"], [512 * 1024, "512 KB"], [5_000_000, "5 MB"], [5 * 1024 * 1024, "5 MB"], [2_500_000, "2.5 MB"], [1_999_999, "1.9 MB"], [2_000_000_000, "2 GB"]])("writes %s bytes as %s", (bytes, expected) => {
    expect(formatSizeLimit(bytes, "en-US")).toBe(expected);
  });
  it("uses the digits of the locale", () => expect(formatSizeLimit(2_500_000, "nl-NL")).toBe("2,5 MB"));
});
