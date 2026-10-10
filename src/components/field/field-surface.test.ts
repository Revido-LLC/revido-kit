import { describe, expect, it } from "vitest";
import { inputStyles } from "../input/input";
import { fieldControlVariants } from "./field";

describe("field surfaces", () => {
  it("shares the raised surface, hover border, and focus halo", () => {
    const groupedStyles = fieldControlVariants();
    for (const styles of [inputStyles, groupedStyles]) {
      expect(styles).toContain("border-input");
      expect(styles).toContain("bg-background-raised");
      expect(styles).toContain("hover:border-border-strong");
      expect(styles).toContain("ring-3");
      expect(styles).toContain("ring-ring/35");
    }
    expect(inputStyles).toContain("focus:border-ring");
    expect(inputStyles).toContain("focus:ring-3");
    expect(inputStyles).not.toContain("focus-visible:");
    expect(groupedStyles).toContain("focus-within:border-ring");
  });
});
