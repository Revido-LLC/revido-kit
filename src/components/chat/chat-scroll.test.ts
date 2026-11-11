import { describe, expect, it } from "vitest";
import { isChatPinned, chatScrollTop, chatMessageChanges } from "./chat-scroll";
const metrics = { scrollTop: 400, scrollHeight: 1000, clientHeight: 400 };
describe("isChatPinned", () => {
  it("allows a small threshold, short logs, subpixel values and overscroll", () => {
    expect(isChatPinned(metrics)).toBe(false);
    expect(isChatPinned({ ...metrics, scrollTop: 552.1 })).toBe(true);
    expect(isChatPinned({ ...metrics, scrollTop: 800 })).toBe(true);
    expect(isChatPinned({ scrollTop: 0, scrollHeight: 100, clientHeight: 400 })).toBe(true);
  });
});
describe("chatScrollTop", () => {
  it("pins to the new bottom including late media resizing", () => {
    expect(chatScrollTop(metrics, { scrollHeight: 1200, clientHeight: 400 }, { pinned: true })).toBe(800);
  });
  it("preserves a visible anchor on prepend, including simultaneous appends", () => {
    expect(chatScrollTop(metrics, { scrollHeight: 1800, clientHeight: 400 }, { pinned: false, prepended: true, anchorDelta: 300 })).toBe(700);
    expect(chatScrollTop(metrics, { scrollHeight: 1300, clientHeight: 400 }, { pinned: false, prepended: true })).toBe(700);
  });
  it("leaves readers in place on append and clamps after removal", () => {
    expect(chatScrollTop(metrics, { scrollHeight: 1400, clientHeight: 400 }, { pinned: false })).toBe(400);
    expect(chatScrollTop(metrics, { scrollHeight: 600, clientHeight: 400 }, { pinned: false })).toBe(200);
  });
  it("uses the browser's already-clamped scroll position when restoring a measured anchor", () => {
    // Media above shrinks by 500px. The browser clamps 600 → 200 before measuring;
    // the anchor moved up 100px, so scrolling to 100 restores its original offset.
    const before = { scrollTop: 600, scrollHeight: 1100, clientHeight: 400 };
    const after = { scrollTop: 200, scrollHeight: 600, clientHeight: 400 };
    expect(chatScrollTop(before, after, { pinned: false, anchorDelta: -100 })).toBe(100);
  });
});
describe("chatMessageChanges", () => {
  it("counts only additions after the previous last ID, ignoring edits and prepends", () => {
    expect(chatMessageChanges(["a", "b"], ["old", "a", "b", "c", "d"])).toEqual({ prepended: true, appended: 2, reset: false });
    expect(chatMessageChanges(["a", "b"], ["old", "a", "b"])).toEqual({ prepended: true, appended: 0, reset: false });
    expect(chatMessageChanges(["a", "b"], ["a", "b"])).toEqual({ prepended: false, appended: 0, reset: false });
  });
  it("does not reset an unchanged empty history while it is loading", () => {
    expect(chatMessageChanges([], [])).toEqual({ prepended: false, appended: 0, reset: false });
  });
  it("treats a different conversation or initial mount as a reset", () => {
    expect(chatMessageChanges(["a"], ["z"])).toEqual({ prepended: false, appended: 0, reset: true });
    expect(chatMessageChanges([], ["a"])).toEqual({ prepended: false, appended: 0, reset: true });
  });
});
