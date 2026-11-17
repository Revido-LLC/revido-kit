// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within, act } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { formatWorkDuration, WorkSteps, type WorkStep } from "./work-steps";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const steps: WorkStep[] = [
  { label: "Read 10 projects", status: "done" },
  { label: "Check invoices", status: "running" },
  { label: "Reviewed notes", status: "done" },
  { label: "Draft response", status: "running" },
];

describe("formatWorkDuration", () => {
  it.each([
    [0, "0s"], [4200, "4s"], [59999, "1m 00s"],
    [65000, "1m 05s"], [-5, "0s"], [NaN, "0s"],
  ])("formats %s as %s", (duration, expected) => {
    expect(formatWorkDuration(duration)).toBe(expected);
  });
});

describe("WorkSteps", () => {
  it("names an empty running status and shows the thinking label without a list", () => {
    const { rerender } = render(<WorkSteps state="running" steps={[]} />);
    expect(screen.getByRole("status", { name: "Assistant is responding" })).toHaveTextContent("Thinking…");
    expect(screen.queryByRole("list")).toBeNull();
    rerender(<WorkSteps state="running" steps={[]} aria-label="L'assistant répond" />);
    expect(screen.getByRole("status", { name: "L'assistant répond" })).toBeInTheDocument();
  });

  it("shows the last running step and keeps every step in order", () => {
    render(<WorkSteps state="running" steps={steps} />);
    expect(screen.getByRole("status")).toHaveTextContent("Draft response…");
    const list = screen.getByRole("list");
    expect(list).toHaveAttribute("data-slot", "work-steps-list");
    expect(within(list).getAllByRole("listitem").map((item) => item.textContent)).toEqual(steps.map((step) => step.label));
  });

  it("uses writing and translated running labels at the appropriate times", () => {
    const { rerender } = render(<WorkSteps state="running" steps={[steps[0]!]} />);
    expect(screen.getByRole("status")).toHaveTextContent("Writing the answer…");
    rerender(<WorkSteps state="running" steps={[steps[0]!]} writingLabel="Rédaction" />);
    expect(screen.getByRole("status")).toHaveTextContent("Rédaction…");
    rerender(<WorkSteps state="running" steps={[]} thinkingLabel="Réflexion" />);
    expect(screen.getByRole("status")).toHaveTextContent("Réflexion…");
  });

  it("updates elapsed time and clears the interval on unmount", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:10.000Z"));
    const { unmount } = render(<WorkSteps state="running" steps={[]} startedAt={Date.now() - 4000} />);
    expect(screen.getByRole("status")).toHaveTextContent("4s");
    expect(vi.getTimerCount()).toBe(1);
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("status")).toHaveTextContent("6s");
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("omits invalid or missing time and stops ticking when state changes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:10.000Z"));
    const { rerender } = render(<WorkSteps state="running" steps={[]} />);
    expect(screen.getByRole("status")).not.toHaveTextContent(/\d+s/);
    expect(vi.getTimerCount()).toBe(0);
    rerender(<WorkSteps state="running" steps={[]} startedAt="nonsense" />);
    expect(screen.getByRole("status")).not.toHaveTextContent(/\d+s/);
    expect(vi.getTimerCount()).toBe(0);
    rerender(<WorkSteps state="running" steps={steps} startedAt="2026-01-01T00:00:06.000Z" />);
    expect(screen.getByRole("status")).toHaveTextContent("4s");
    expect(vi.getTimerCount()).toBe(1);
    rerender(<WorkSteps state="finished" steps={steps} />);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("renders nothing for finished work with no steps", () => {
    const { container } = render(<WorkSteps state="finished" steps={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("expands and collapses a finished summary with a linked list", () => {
    const { rerender } = render(<WorkSteps state="finished" steps={steps.slice(0, 3)} durationMs={6400} />);
    const button = screen.getByRole("button", { name: "Worked for 6s · 3 steps" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("list")).toBeNull();
    fireEvent.click(button);
    const list = screen.getByRole("list");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAttribute("aria-controls", list.id);
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("list")).toBeNull();
    rerender(<WorkSteps state="finished" steps={steps.slice(0, 1)} durationMs={6400} />);
    expect(screen.getByRole("button", { name: "Worked for 6s · 1 step" })).toBeInTheDocument();
    rerender(<WorkSteps state="finished" steps={steps.slice(0, 3)} />);
    expect(screen.getByRole("button", { name: "3 steps" })).toBeInTheDocument();
  });

  it("shows failed steps and accepts translated summary functions", () => {
    const failed: WorkStep[] = [{ label: "Check invoice", status: "error" }];
    const { rerender } = render(<WorkSteps state="finished" steps={failed} />);
    expect(screen.getByRole("button", { name: "1 step (1 not completed)" })).toBeInTheDocument();
    rerender(<WorkSteps state="finished" steps={failed} durationMs={1200} summaryLabel={({ duration, count }) => `${count} étapes en ${duration}`} notCompletedLabel={(count) => `${count} en échec`} />);
    expect(screen.getByRole("button", { name: "1 étapes en 1s (1 en échec)" })).toBeInTheDocument();
  });

  it("can start expanded and records step status and the full label", () => {
    render(<WorkSteps state="finished" steps={[{ label: "Read a long project name", status: "error" }]} defaultOpen />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true");
    const item = screen.getByRole("listitem");
    expect(item).toHaveAttribute("data-status", "error");
    expect(within(item).getByText("Read a long project name")).toHaveAttribute("title", "Read a long project name");
  });

  it.each(["running", "finished"] as const)("forwards ref, className and DOM props in %s state", (state) => {
    const ref = createRef<HTMLDivElement>();
    render(<WorkSteps ref={ref} state={state} steps={steps} data-testid="work" className="custom-class" />);
    expect(ref.current).toBe(screen.getByTestId("work"));
    expect(ref.current).toHaveClass("custom-class");
    expect(ref.current).toHaveAttribute("data-slot", "work-steps");
    expect(ref.current).toHaveAttribute("data-state", state);
  });
});
