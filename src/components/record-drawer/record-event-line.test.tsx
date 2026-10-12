// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EventLine } from "./record-event-line";
import type { StreamItem } from "./record-comments-layout";

afterEach(cleanup);

const event = (overrides: Partial<StreamItem> = {}): StreamItem => ({
  id: "event", kind: "event", createdAt: "2026-10-12T12:00:00Z",
  render: () => "Legacy activity", ...overrides,
});

describe("EventLine", () => {
  it("preserves quiet activity anatomy and a focusable absolute timestamp", () => {
    const { container } = render(<EventLine item={event({ event: { actor: "Ada", action: "moved to QA", tone: "warning", leading: { kind: "bot" } } })} />);
    const line = container.querySelector('[data-slot="timeline-item"]')!;
    expect(line).toHaveTextContent("Ada moved to QA");
    expect(line).not.toHaveTextContent("Legacy activity");
    expect(line).toHaveClass("flex", "text-foreground-secondary");
    expect(line).toHaveAttribute("data-tone", "warning");
    expect(container.querySelector('[data-slot="timeline-marker"]')).toHaveClass("size-5");
    const time = container.querySelector("time")!;
    expect(time.parentElement).toBe(line);
    expect(time).toHaveAttribute("tabindex", "0");
    expect(time).toHaveAttribute("datetime", "2026-10-12T12:00:00Z");
    expect(time).toHaveClass("text-foreground-tertiary", "rounded-control");
    expect(time.title).toMatch(/2026/);
  });

  it("keeps legacy content and reports invalid time without a bogus date attribute", () => {
    const { container } = render(<EventLine item={event({ createdAt: "invalid" })} />);
    expect(screen.getByText("Legacy activity")).toBeInTheDocument();
    const time = screen.getByText("Time unavailable");
    expect(time.tagName).toBe("TIME");
    expect(time).not.toHaveAttribute("datetime");
    expect(container.querySelector('[data-slot="timeline-item"]')).toHaveAttribute("data-tone", "default");
  });
});
