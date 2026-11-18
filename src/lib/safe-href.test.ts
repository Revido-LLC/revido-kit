import { describe, expect, it } from "vitest";
import { isSafeHref } from "./safe-href";

describe("isSafeHref", () => {
  it("accepts in-app paths and http(s) URLs", () => {
    for (const href of ["/dash/projects/P-1", "https://revido.co/x", "HTTP://example.com"]) expect(isSafeHref(href)).toBe(true);
  });
  it("rejects every other scheme and protocol-relative or backslash paths", () => {
    for (const href of ["javascript:alert(1)", "JavaScript:alert(1)", "data:text/html,<b>", "//evil.example", "/\\evil.example", "vbscript:x", "", undefined, null]) expect(isSafeHref(href)).toBe(false);
  });
});
