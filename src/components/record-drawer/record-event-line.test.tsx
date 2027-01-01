// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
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
    expect(container.querySelector('[data-slot="timeline-marker"]')).toHaveClass("size-(--size-step-5)");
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

  it("formats the absolute and relative time in the Kit locale", () => {
    const createdAt = new Date(Date.now() - 3_600_000).toISOString();
    const { container } = render(<KitProvider locale="nl-NL" motion={false}><EventLine item={event({ createdAt })} /></KitProvider>);
    const time = container.querySelector("time")!;
    expect(time).toHaveTextContent("1 uur geleden");
    // Dutch writes one digit before ten in the morning: "1:06".
    expect(time.title).toMatch(/\d{1,2}:\d{2}$/);
    expect(time.title).not.toMatch(/AM|PM/);
  });

  it("renders the trailing value on the first line, before the time", () => {
    const { container } = render(<EventLine item={event({ event: { actor: "Ada", action: "logged a change that is long enough to wrap on a phone", trailing: "+5 pts" } })} />);
    const trailing = container.querySelector('[data-slot="timeline-trailing"]')!;
    expect(trailing).toHaveTextContent("+5 pts");
    expect(trailing).toHaveClass("shrink-0", "whitespace-nowrap", "tabular-nums");
    expect(trailing.nextElementSibling?.tagName).toBe("TIME");
    expect(container.querySelector('[data-slot="timeline-item"]')!.textContent).toMatch(/phone\+5 pts/);
  });

  it("renders no trailing slot without a trailing value", () => {
    const { container } = render(<EventLine item={event({ event: { action: "moved to QA" } })} />);
    expect(container.querySelector('[data-slot="timeline-trailing"]')).toBeNull();
  });

  it("uses the given label when the time is unavailable", () => {
    render(<EventLine item={event({ createdAt: "invalid" })} time={{ timeUnavailableLabel: "Tijd onbekend" }} />);
    expect(screen.getByText("Tijd onbekend").tagName).toBe("TIME");
    expect(screen.queryByText("Time unavailable")).toBeNull();
  });
});
