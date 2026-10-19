// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TopProgressBar } from "./top-progress-bar";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const bar = () => screen.queryByRole("progressbar");
const scale = () => (bar()?.firstElementChild as HTMLElement | null)?.style.transform;

describe("TopProgressBar", () => {
  it("shows nothing for work that finishes within the delay", () => {
    const { rerender } = render(<TopProgressBar active />);
    act(() => vi.advanceTimersByTime(100));
    expect(bar()).toBeNull();
    rerender(<TopProgressBar active={false} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(bar()).toBeNull();
  });

  it("appears after 120ms on the toast layer and trickles while active", () => {
    render(<TopProgressBar active />);
    act(() => vi.advanceTimersByTime(130));
    const progress = bar();
    expect(progress).not.toBeNull();
    expect(progress).toHaveAttribute("aria-label", "Loading");
    expect(progress!.className).toContain("z-toast");
    expect(progress!.className).toContain("h-0.5");
    const start = Number(progress!.getAttribute("aria-valuenow"));
    act(() => vi.advanceTimersByTime(2000));
    const later = Number(bar()!.getAttribute("aria-valuenow"));
    expect(later).toBeGreaterThan(start);
    expect(later).toBeLessThanOrEqual(90);
  });

  it("completes, fades and unmounts when it turns inactive", () => {
    const { rerender } = render(<TopProgressBar active />);
    act(() => vi.advanceTimersByTime(500));
    rerender(<TopProgressBar active={false} />);
    expect(scale()).toBe("scaleX(1)");
    act(() => vi.advanceTimersByTime(250));
    expect(bar()).toHaveAttribute("data-phase", "fading");
    expect(bar()!.className).toContain("opacity-0");
    act(() => vi.advanceTimersByTime(300));
    expect(bar()).toBeNull();
  });

  it("does not trickle with reduced motion", () => {
    const matchMedia = vi.fn().mockReturnValue({ matches: true });
    vi.stubGlobal("matchMedia", matchMedia);
    try {
      render(<TopProgressBar active />);
      act(() => vi.advanceTimersByTime(130));
      const first = bar()!.getAttribute("aria-valuenow");
      act(() => vi.advanceTimersByTime(2000));
      expect(bar()!.getAttribute("aria-valuenow")).toBe(first);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
