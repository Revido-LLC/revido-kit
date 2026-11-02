import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it.each([
    ["text-sm", "text-2xs", "text-2xs"],
    ["rounded-md", "rounded-pill", "rounded-pill"],
    ["shadow-sm", "shadow-popover", "shadow-popover"],
    ["h-8", "h-control-compact", "h-control-compact"],
    ["z-dialog", "z-confirmation", "z-confirmation"],
    ["z-10", "z-popover", "z-popover"],
  ])("lets the later Kit token win: %s + %s", (a, b, expected) => {
    expect(cn(a, b)).toBe(expected);
  });

  it("keeps text size and text colour apart", () => {
    expect(cn("text-body", "text-foreground")).toBe("text-body text-foreground");
  });
});
