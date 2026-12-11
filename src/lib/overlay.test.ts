// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { isInFloatingOverlay, popoverWidths, shouldCloseModalOnInteractOutside } from "./overlay";

afterEach(() => {
  document.body.style.pointerEvents = "";
  document.body.innerHTML = "";
});

describe("isInFloatingOverlay", () => {
  it("detects Kit and Radix portaled surfaces", () => {
    document.body.innerHTML = `
      <div data-slot="sheet"><span id="inside-sheet">sheet</span></div>
      <div data-radix-popper-content-wrapper><button id="radix">opt</button></div>
      <div data-slot="popover"><button id="kit">opt</button></div>
    `;
    expect(isInFloatingOverlay(document.getElementById("inside-sheet")!)).toBe(false);
    expect(isInFloatingOverlay(document.getElementById("radix")!)).toBe(true);
    expect(isInFloatingOverlay(document.getElementById("kit")!)).toBe(true);
  });
});

describe("shouldCloseModalOnInteractOutside", () => {
  it("returns false for portaled overlays and while body pointer-events are locked", () => {
    document.body.innerHTML = `
      <div data-slot="popover-content"><button id="opt">opt</button></div>
      <div id="page">page</div>
    `;
    expect(shouldCloseModalOnInteractOutside(document.getElementById("opt")!)).toBe(false);
    expect(shouldCloseModalOnInteractOutside(document.getElementById("page")!)).toBe(true);

    document.body.style.pointerEvents = "none";
    expect(shouldCloseModalOnInteractOutside(document.documentElement)).toBe(false);
  });
});

describe("popoverWidths", () => {
  it("caps every fixed width by the viewport token, which a modal host narrows to its panel", () => {
    for (const size of ["xs", "compact", "sm", "md", "lg", "xl"] as const) {
      expect(popoverWidths[size]).toContain(`w-(--popover-width-${size})`);
      expect(popoverWidths[size]).toContain("max-w-(--popover-viewport-max)");
    }
  });

  it("limits a content-sized layer to the wide limit or the space available, whichever is smaller", () => {
    expect(popoverWidths.auto).toBe("max-w-[min(var(--popover-width-lg),var(--popover-viewport-max))]");
  });
});
