import { describe, expect, it } from "vitest";
import { inputStyles } from "../input/input";
import { fieldControlVariants } from "./field";

describe("field surfaces", () => {
  it("shares the control surface, hover border, and focus-visible halo", () => {
    const groupedStyles = fieldControlVariants();
    for (const styles of [inputStyles, groupedStyles]) {
      expect(styles).toContain("border-input");
      expect(styles).toContain("bg-background-control");
      expect(styles).toContain("hover:border-border-strong");
      expect(styles).toContain("ring-3");
      expect(styles).toContain("ring-ring/35");
    }
    expect(inputStyles).toContain("focus-visible:border-ring");
    expect(inputStyles).toContain("focus-visible:ring-3");
    expect(groupedStyles).toContain("[&:has(:focus-visible)]:border-ring");
  });
});
