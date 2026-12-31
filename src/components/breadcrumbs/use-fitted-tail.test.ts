import { expect, it } from "vitest";
import { fittingTail } from "./use-fitted-tail";

it("keeps everything while it fits, also when subpixels add up to a little more", () => {
  expect(fittingTail([100, 100, 100], 3, 308, 4, 30)).toBeNull();
  expect(fittingTail([100, 100, 100], 3, 307.4, 4, 30)).toBeNull();
  expect(fittingTail([400], 1, 100, 4, 30)).toBeNull();
});

it("keeps as many of the last crumbs as fit beside the menu, and always the last one", () => {
  // 30 + 4 + 100 + 4 + 100
  expect(fittingTail([100, 100, 100], 3, 240, 4, 30)).toBe(2);
  expect(fittingTail([100, 100, 100], 3, 200, 4, 30)).toBe(1);
  expect(fittingTail([100, 100, 100], 3, 20, 4, 30)).toBe(1);
});

it("never counts the menu itself, or a crumb that is in it already, as one that fits", () => {
  // Client, …, Sprint, REQ-1: the menu is narrow enough to fit, but it is no crumb.
  expect(fittingTail([300, 24, 80, 80], 2, 260, 4, 30)).toBe(2);
});
