// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { startAnimation, setAnimation, reducedMotion } = vi.hoisted(() => ({
  startAnimation: vi.fn(),
  setAnimation: vi.fn(),
  reducedMotion: vi.fn(() => false),
}));

vi.mock("motion/react", async (importOriginal) => {
  const motion = await importOriginal<typeof import("motion/react")>();
  return {
    ...motion,
    useReducedMotion: reducedMotion,
    useAnimationControls: () => {
      const controls = motion.useAnimationControls();
      // Keep Motion's real subscription lifecycle; observe the requested entrance.
      controls.start = startAnimation;
      controls.set = setAnimation;
      return controls;
    },
  };
});

import { parseDate } from "@internationalized/date";
import { Calendar, RangeCalendar } from "./calendar";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  reducedMotion.mockReturnValue(false);
});

const expectEntrance = (direction: "forward" | "backward") => {
  const [animation, transition] = startAnimation.mock.calls.at(-1)!;
  expect(animation.opacity).toEqual([0.6, 1]);
  expect(animation.x[1]).toBe(0);
  expect(Math.sign(parseFloat(animation.x[0]))).toBe(direction === "forward" ? 1 : -1);
  expect(transition.duration).toBe(0.15);
};

describe("Calendar month motion", () => {
  it("only animates paging, with direction, while keeping the live grid mounted", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    const grid = screen.getByRole("grid");
    expect(startAnimation).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole("button", { name: "Next" })[0]!);
    expectEntrance("forward");
    expect(screen.getByRole("grid")).toBe(grid);
    expect(screen.queryByRole("button", { name: /October 10, 2026/ })).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: "Previous" })[0]!);
    expectEntrance("backward");
    expect(screen.getByRole("grid")).toBe(grid);
    startAnimation.mockClear();
    fireEvent.click(screen.getByRole("button", { name: /October 14, 2026/ }));
    expect(startAnimation).not.toHaveBeenCalled();
  });

  it("turns the month at once from the keyboard, without losing focus", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    const day = screen.getByRole("button", { name: /October 10, 2026/ });
    act(() => day.focus());
    fireEvent.keyDown(day, { key: "PageDown" });
    expect(setAnimation).toHaveBeenLastCalledWith({ x: 0, opacity: 1 });
    expect(document.activeElement).toHaveAccessibleName(/November 10, 2026/);
    fireEvent.keyDown(document.activeElement!, { key: "PageUp" });
    expect(startAnimation).not.toHaveBeenCalled();
    expect(document.activeElement).toHaveAccessibleName(/October 10, 2026/);
  });

  it("animates the final picker jump relative to the last visible days", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    fireEvent.click(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Choose year, 2026" }));
    fireEvent.click(screen.getByRole("button", { name: "2030" }));
    expect(startAnimation).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Oct" }));
    expectEntrance("forward");
    fireEvent.click(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Mar" }));
    expectEntrance("backward");
  });

  it("pages side-by-side range grids with the same entrance", () => {
    render(<RangeCalendar aria-label="Period" visibleMonths={2} defaultFocusedValue={parseDate("2026-10-01")} />);
    const grids = screen.getAllByRole("grid");
    fireEvent.click(screen.getAllByRole("button", { name: "Next" })[0]!);
    expectEntrance("forward");
    expect(screen.getAllByRole("grid")).toEqual(grids);
    expect(screen.getByRole("heading")).toHaveTextContent(/December 2026.*January 2027/);
  });

  it("shows the new month immediately without slide or fade for reduced motion", () => {
    reducedMotion.mockReturnValue(true);
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Next" })[0]!);
    expect(screen.getByRole("heading")).toHaveTextContent("November 2026");
    expect(startAnimation).not.toHaveBeenCalled();
    expect(setAnimation).toHaveBeenLastCalledWith({ x: 0, opacity: 1 });
  });
});
