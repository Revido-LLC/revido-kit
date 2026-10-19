// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Timeline, TimelineItem, type TimelineEvent } from "./timeline";

afterEach(cleanup);
const now = new Date("2026-10-12T12:00:00");
const make = (id: string, createdAt = "2026-10-12T11:00:00"): TimelineEvent => ({ id, createdAt, actor: "Ada", action: `updated item ${id}`, leading: { kind: "bot" } });
describe("Timeline", () => {
  it("groups by day with relative ages and en-US absolute timestamps", () => {
    render(<Timeline now={now} items={[make("1"), make("2", "2026-10-11T11:00:00"), make("3", "2026-10-02T11:00:00")]} />);
    expect(screen.getByRole("heading", { name: "Today" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Yesterday" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Oct 2" })).toBeVisible();
    expect(screen.getByText("1 hour ago").closest("time")).toHaveAttribute("dateTime", "2026-10-12T11:00:00");
    expect(screen.getByText("1 hour ago").closest("time")).toHaveAttribute("title", expect.stringContaining("Oct 12, 2026"));
  });
  it("reveals remaining events with a keyboard action", () => {
    render(<Timeline now={now} items={Array.from({ length: 8 }, (_, i) => make(String(i)))} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    const more = screen.getByRole("button", { name: "Show 3 more" });
    more.focus(); fireEvent.keyDown(more, { key: "Enter" }); fireEvent.keyUp(more, { key: "Enter" });
    expect(screen.getAllByRole("listitem")).toHaveLength(8);
    fireEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });
});
describe("TimelineItem", () => {
  it("tints only the small marker and left rule, keeping details actionable", () => {
    const { container } = render(<TimelineItem now={now} as="div" event={{ ...make("1"), tone: "warning", details: <a href="/fix">Fix preview</a> }} />);
    const row = container.querySelector('[data-slot="timeline-item"]')!;
    expect(row).toHaveAttribute("data-tone", "warning");
    expect(row.className).not.toMatch(/bg-(warning|destructive)|rounded-card/);
    expect(row.querySelector('[data-slot="timeline-marker"]')).toHaveClass("size-4", "text-warning");
    expect(screen.getByRole("link", { name: "Fix preview" })).toHaveAttribute("href", "/fix");
    expect(screen.getByText("Ada")).toHaveClass("font-medium");
  });
});
