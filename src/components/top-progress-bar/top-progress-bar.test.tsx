// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TopProgressBar } from "./top-progress-bar";
import { examples } from "./top-progress-bar.examples";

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
    render(<div className="fixed inset-x-0 top-0 z-toast"><TopProgressBar active /></div>);
    act(() => vi.advanceTimersByTime(130));
    const progress = bar();
    expect(progress).not.toBeNull();
    expect(progress).toHaveAttribute("aria-label", "Loading");
    expect(progress!.parentElement).toHaveClass("z-toast", "fixed");
    expect(progress!.firstElementChild).toHaveClass("h-(--size-progress-track)");
    const start = Number(progress!.getAttribute("aria-valuenow"));
    act(() => vi.advanceTimersByTime(2000));
    const later = Number(bar()!.getAttribute("aria-valuenow"));
    expect(later).toBeGreaterThan(start);
    expect(later).toBeLessThanOrEqual(90);
  });

  it("can be positioned inside a preview instead of at viewport top", () => {
    render(<div className="relative"><div className="absolute inset-x-0 top-0"><TopProgressBar active /></div></div>);
    act(() => vi.advanceTimersByTime(130));
    const progress = document.querySelector('[data-slot="top-progress-bar"]')!;
    expect(progress.className).not.toContain("absolute");
    expect(progress.parentElement).toHaveClass("absolute");
  });

  it("keeps the simulated navigation bar inside its preview", () => {
    const simulation = examples.find((example) => example.name === "Simulated navigation")!;
    const { container } = render(simulation.render());
    fireEvent.click(screen.getByRole("button", { name: "Slow (1.5s)" }));
    act(() => vi.advanceTimersByTime(130));
    const progress = container.querySelector('[data-slot="top-progress-bar"]')!;
    expect(progress).not.toHaveClass("absolute", "fixed");
    expect(progress.parentElement).toHaveClass("absolute");
  });

  it("explains fast navigation and reports slow navigation progress", () => {
    const simulation = examples.find((example) => example.name === "Simulated navigation")!;
    const { container } = render(simulation.render());

    fireEvent.click(screen.getByRole("button", { name: "Fast (80ms)" }));
    act(() => vi.advanceTimersByTime(100));
    expect(screen.getByRole("status")).toHaveTextContent("no bar");
    expect(container.querySelector('[data-slot="top-progress-bar"]')).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Slow (1.5s)" }));
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
    act(() => vi.advanceTimersByTime(200));
    expect(container.querySelector('[data-slot="top-progress-bar"]')).not.toBeNull();
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByRole("status")).toHaveTextContent("Done in 1.5s");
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
