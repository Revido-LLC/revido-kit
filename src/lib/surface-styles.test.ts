import { describe, expect, it } from "vitest";
import {
  chipRemoveButton,
  disabledState,
  focusRing,
  interactiveCard,
  interactiveChip,
  interactiveMotion,
  interactiveRow,
  pressShadow,
  rowPadding,
  rowState,
} from "./surface-styles";

describe("surface-styles interactive primitives", () => {
  it("shares swift reduced-motion-safe transitions", () => {
    expect(interactiveMotion).toContain("duration-(--duration-fast)");
    expect(interactiveMotion).toContain("ease-standard");
    expect(interactiveMotion).toContain("motion-reduce:transition-none");
  });

  it("includes native :hover, :active/press, and :focus-visible rules on interactive primitives", () => {
    for (const [name, value] of [
      ["interactiveRow", interactiveRow],
      ["interactiveChip", interactiveChip],
      ["interactiveCard", interactiveCard],
      ["chipRemoveButton", chipRemoveButton],
    ] as const) {
      expect(value, `${name} hover`).toContain(":hover");
      expect(value, `${name} active`).toContain(":active");
      expect(value, `${name} focus-visible`).toContain(":focus-visible");
      expect(value, `${name} duration`).toContain("duration-(--duration-fast)");
      expect(value, `${name} reduced motion`).toContain("motion-reduce:transition-none");
      expect(value, `${name} disabled`).toContain("disabled:cursor-not-allowed");
    }
  });

  it("exposes tactile press shadow, modular row padding, and consistent focus/row/disabled helpers", () => {
    expect(pressShadow).toContain("shadow-control-active");
    expect(pressShadow).toContain(":active:");
    expect(focusRing).toContain("ring-ring");
    expect(disabledState).toContain("data-disabled:opacity-50");
    expect(rowState).toContain("hover:bg-background-hover");
    expect(rowState).toContain("active:bg-background-active");
    // This rule is stronger than `selected:`, so without the exception a hovered selected row looks unselected.
    expect(rowState).toContain(":not([data-selected])]:bg-background-hover");
    expect(rowPadding.compact).toBe("px-3 py-2");
    expect(rowPadding.default).toBe("px-4 py-3");
  });
});
