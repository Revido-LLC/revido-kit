// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProgressPill } from "./progress-pill";

afterEach(cleanup);

describe("ProgressPill", () => {
  it("exposes progress and shows detail on focus", async () => {
    render(<ProgressPill value={42} label="Progress" detail="5 of 12 features done" />);
    const bar = screen.getByRole("progressbar", { name: "Progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "42");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(bar).toHaveClass("tabular-nums", "h-control-compact");
    fireEvent.focus(bar);
    expect(await screen.findByText("5 of 12 features done")).toBeInTheDocument();
    expect(screen.getByRole("tooltip")).toHaveTextContent("5 of 12 features done");
    expect(bar).toHaveAccessibleDescription("5 of 12 features done");
    fireEvent.keyDown(bar, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it.each([[-8, 0], [140, 100]])("clamps %s to %s for both visual and spoken progress", (value, expected) => {
    const { container } = render(<ProgressPill value={value} />);
    const bar = screen.getByRole("progressbar", { name: "Progress" });
    expect(bar).toHaveAttribute("aria-valuenow", String(expected));
    expect(bar).toHaveTextContent(`${expected}%`);
    expect(container.querySelector('[data-slot="progress-pill-fill"]')).toHaveStyle({ width: `${expected}%` });
  });

  it("uses a semantic tone and shows detail on hover", async () => {
    const { container } = render(<ProgressPill value={100} tone="success" detail="All features done" />);
    expect(container.querySelector('[data-slot="progress-pill-fill"]')).toHaveClass("bg-success");
    fireEvent.mouseEnter(screen.getByRole("progressbar"));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("All features done");
    fireEvent.mouseLeave(screen.getByRole("progressbar"));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("adds no extra tab stop when there is no detail", () => {
    render(<ProgressPill value={0} />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("tabindex");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("keeps the detail open while focused when the pointer leaves", () => {
    render(<ProgressPill value={42} detail="5 of 12 features done" />);
    const bar = screen.getByRole("progressbar");
    fireEvent.focus(bar);
    fireEvent.mouseEnter(bar);
    fireEvent.mouseLeave(bar);
    expect(screen.getByRole("tooltip")).toHaveTextContent("5 of 12 features done");
    fireEvent.blur(bar);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
