// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { isInFloatingOverlay, overlayStyle, shouldCloseModalOnInteractOutside } from "./overlay";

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

describe("overlayStyle", () => {
  it("drops React Aria's inline z-index and caps the width to the modal panel, else the viewport", () => {
    const style = overlayStyle()({});
    expect(style.zIndex).toBeUndefined();
    expect(style.maxWidth).toBe("var(--overlay-max-width, var(--popover-viewport-max))");
  });

  it("never lets a size token grow past the space available", () => {
    expect(overlayStyle("var(--popover-width-lg)")({}).maxWidth).toBe(
      "min(var(--popover-width-lg), var(--overlay-max-width, var(--popover-viewport-max)))",
    );
  });

  it("merges the consumer's own style, object or function, over the defaults", () => {
    expect(overlayStyle(undefined, { minHeight: 10 })({}).minHeight).toBe(10);
    expect(overlayStyle(undefined, (values: { n: number }) => ({ minHeight: values.n }))({ n: 4 }).minHeight).toBe(4);
  });
});
