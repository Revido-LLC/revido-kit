// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Timeline, TimelineItem, type TimelineEvent } from "./timeline";

afterEach(cleanup);
const now = new Date("2026-10-12T12:00:00");
const make = (id: string, createdAt = "2026-10-12T11:00:00"): TimelineEvent => ({ id, createdAt, actor: "Ada", action: `updated item ${id}`, leading: { kind: "bot" } });
describe("Timeline", () => {
  it("groups by day with relative ages and absolute timestamps in the default locale", () => {
    render(<Timeline now={now} items={[make("1"), make("2", "2026-10-11T11:00:00"), make("3", "2026-10-02T11:00:00")]} />);
    expect(screen.getByRole("heading", { name: "Today" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Yesterday" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "2 Oct" })).toBeVisible();
    expect(screen.getByText("1 hour ago").closest("time")).toHaveAttribute("dateTime", "2026-10-12T11:00:00");
    expect(screen.getByText("1 hour ago").closest("time")).toHaveAttribute("title", expect.stringContaining("12 Oct 2026"));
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
  it("groups across the DST change in the given zone", () => {
    render(<Timeline items={[{ id: "a", createdAt: "2026-10-24T22:30:00Z", action: "x" }]} now={new Date("2026-10-30T12:00:00Z")} timeZone="Europe/Amsterdam" />);
    expect(screen.getByRole("heading", { name: "25 Oct" })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "24 Oct" })).toBeNull();
  });
  it("groups the same instant under Oct 24 in UTC (control for the DST case)", () => {
    render(<Timeline items={[{ id: "a", createdAt: "2026-10-24T22:30:00Z", action: "x" }]} now={new Date("2026-10-30T12:00:00Z")} timeZone="UTC" />);
    expect(screen.getByRole("heading", { name: "24 Oct" })).toBeVisible();
  });
  it("computes Yesterday across a month boundary in the given zone", () => {
    render(<Timeline items={[{ id: "a", createdAt: "2026-10-31T12:00:00Z", action: "x" }]} now={new Date("2026-11-01T09:00:00Z")} timeZone="Europe/Amsterdam" />);
    expect(screen.getByRole("heading", { name: "Yesterday" })).toBeVisible();
  });
  it("throws a RangeError for an unknown time zone instead of falling back silently", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Timeline items={[make("1")]} now={now} timeZone="Mars/Base" />)).toThrow(RangeError);
    error.mockRestore();
  });
  it("groups by the zone at month boundaries", () => {
    const items = [{ id: "a", createdAt: "2026-10-31T23:30:00Z", action: "x" }];
    const clock = new Date("2026-11-20T12:00:00Z");
    const { unmount } = render(<Timeline items={items} now={clock} timeZone="Europe/Amsterdam" />);
    expect(screen.getByRole("heading", { name: "1 Nov" })).toBeVisible();
    unmount();
    render(<Timeline items={items} now={clock} timeZone="UTC" />);
    expect(screen.getByRole("heading", { name: "31 Oct" })).toBeVisible();
  });
  it("computes Today and Yesterday in the given zone", () => {
    const items = [{ id: "a", createdAt: "2026-10-12T21:30:00Z", action: "x" }];
    const clock = new Date("2026-10-12T23:30:00Z");
    const { unmount } = render(<Timeline items={items} now={clock} timeZone="Europe/Amsterdam" />);
    expect(screen.getByRole("heading", { name: "Yesterday" })).toBeVisible();
    unmount();
    render(<Timeline items={items} now={clock} timeZone="UTC" />);
    expect(screen.getByRole("heading", { name: "Today" })).toBeVisible();
  });
  it("shows the year only when it differs from the year of now, in the given zone", () => {
    const items = [{ id: "a", createdAt: "2025-12-31T23:30:00Z", action: "x" }];
    const clock = new Date("2026-06-01T12:00:00Z");
    const { unmount } = render(<Timeline items={items} now={clock} timeZone="UTC" />);
    expect(screen.getByRole("heading", { name: "31 Dec 2025" })).toBeVisible();
    unmount();
    render(<Timeline items={items} now={clock} timeZone="Europe/Amsterdam" />);
    expect(screen.getByRole("heading", { name: "1 Jan" })).toBeVisible();
  });
  it("renders trailing right after the sentence and before details, on one line", () => {
    const { container } = render(<Timeline items={[{ id: "a", createdAt: "2026-10-12T09:00:00Z", actor: "Ada", action: "earned", trailing: "+6", details: "Reason" }]} now={now} />);
    const trailing = container.querySelector('[data-slot="timeline-trailing"]')!;
    expect(trailing).toHaveTextContent("+6");
    expect(trailing.className).toMatch(/shrink-0/);
    expect(trailing.className).toMatch(/tabular-nums/);
    expect(trailing.previousElementSibling).toHaveTextContent("Ada earned");
    expect(trailing.parentElement!.className).toMatch(/justify-between/);
    expect(trailing.parentElement!.parentElement!.querySelector('[data-slot="timeline-details"]')).toBe(trailing.parentElement!.nextElementSibling);
  });
  it("renders no trailing slot without a trailing value", () => {
    const { container } = render(<Timeline items={[make("1")]} now={now} />);
    expect(container.querySelector('[data-slot="timeline-trailing"]')).toBeNull();
  });
  it("trailing stays on one line and the sentence shrinks", () => {
    render(<Timeline items={[{ id: "a", createdAt: "2026-10-12T09:00:00Z", action: "a very long sentence ".repeat(10), trailing: "+6" }]} />);
    const trailing = document.querySelector('[data-slot="timeline-trailing"]')!;
    expect(trailing.className).toMatch(/shrink-0/);
    expect(trailing.className).toMatch(/whitespace-nowrap/);
    expect(trailing.previousElementSibling!.className).toMatch(/min-w-0/);
    expect(trailing.previousElementSibling!.className).toMatch(/flex-1/);
  });
  it("timeFormat time shows the time of day and keeps the ISO dateTime", () => {
    render(<KitProvider locale="en-US" motion={false}><Timeline items={[{ id: "a", createdAt: "2026-10-12T09:00:00.000Z", action: "x" }]} now={now} timeZone="Europe/Amsterdam" timeFormat="time" /></KitProvider>);
    const time = document.querySelector("time")!;
    expect(time).toHaveTextContent("11:00 AM");
    expect(time).toHaveAttribute("datetime", "2026-10-12T09:00:00.000Z");
    expect(time.title).toContain("12 Oct 2026");
    expect(time.title).toContain("11:00 AM");
  });
  it("timeFormat dateTime shows the date and time of day on the item", () => {
    render(<KitProvider locale="en-GB" motion={false}><Timeline items={[{ id: "a", createdAt: "2026-12-02T19:37:00.000Z", action: "x" }]} now={now} timeZone="Europe/Amsterdam" timeFormat="dateTime" /></KitProvider>);
    const time = document.querySelector("time")!;
    expect(time).toHaveTextContent("2 Dec 2026, 20:37");
    expect(time).toHaveAttribute("datetime", "2026-12-02T19:37:00.000Z");
    // The visible text is the full date and time: no title or tooltip that repeats it.
    expect(time).not.toHaveAttribute("title");
    expect(time.closest("button")).toBeNull();
  });
  it("formats dateTime in the Kit locale", () => {
    render(<KitProvider locale="nl-NL" motion={false}><TimelineItem now={now} as="div" timeZone="Europe/Amsterdam" timeFormat="dateTime" event={{ id: "a", createdAt: "2026-12-02T19:37:00.000Z", action: "x" }} /></KitProvider>);
    expect(document.querySelector("time")).toHaveTextContent("2 dec 2026, 20:37");
  });
  it("defaults to relative time", () => {
    render(<Timeline items={[make("1")]} now={now} />);
    expect(screen.getByText("1 hour ago")).toBeInTheDocument();
  });
  it("uses the Kit locale for group titles, relative time and absolute times", () => {
    render(<KitProvider locale="nl-NL" motion={false}><Timeline items={[make("1", "2026-10-11T11:00:00"), make("2", "2026-10-02T11:00:00")]} now={now} /></KitProvider>);
    expect(screen.getByRole("heading", { name: "2 okt" })).toBeVisible();
    expect(screen.getByText("gisteren").closest("time")!.title).toContain("11 okt 2026");
  });
  it("formats the time of day in the Kit locale", () => {
    render(<KitProvider locale="nl-NL" motion={false}><Timeline items={[{ id: "a", createdAt: "2026-10-12T13:30:00Z", action: "x" }]} now={now} timeZone="Europe/Amsterdam" timeFormat="time" /></KitProvider>);
    expect(document.querySelector("time")).toHaveTextContent("15:30");
  });
  it("keeps invalid dates visible without a time element", () => {
    render(<Timeline items={[make("1", "invalid")]} now={now} timeFormat="time" />);
    expect(screen.getByText("Time unavailable")).toBeInTheDocument();
    expect(document.querySelector("time")).toBeNull();
  });
});
describe("TimelineItem", () => {
  it("tints only the small marker and left rule, keeping details actionable", () => {
    const { container } = render(<TimelineItem now={now} as="div" event={{ ...make("1"), tone: "warning", details: <a href="/fix">Fix preview</a> }} />);
    const row = container.querySelector('[data-slot="timeline-item"]')!;
    expect(row).toHaveAttribute("data-tone", "warning");
    expect(row.className).not.toMatch(/bg-(warning|destructive)|rounded-card/);
    expect(row.querySelector('[data-slot="timeline-marker"]')).toHaveClass("h-[1lh]", "w-(--size-step-4)", "text-warning");
    expect(screen.getByRole("link", { name: "Fix preview" })).toHaveAttribute("href", "/fix");
    expect(screen.getByText("Ada")).toHaveClass("font-medium");
  });
  it("does not recolour trailing with the row tone", () => {
    const { container } = render(<TimelineItem now={now} as="div" event={{ ...make("1"), tone: "danger", trailing: "-1.5" }} />);
    const trailing = container.querySelector('[data-slot="timeline-trailing"]')!;
    expect(trailing.className).toMatch(/text-foreground/);
    expect(trailing.className).not.toMatch(/text-(warning|destructive)/);
  });
  it("accepts timeZone and timeFormat outside a Timeline", () => {
    const { container } = render(<TimelineItem now={now} as="div" timeZone="Europe/Amsterdam" timeFormat="time" event={{ id: "a", createdAt: "2026-10-12T09:00:00.000Z", action: "x" }} />);
    expect(container.querySelector("time")).toHaveTextContent("11:00 AM");
  });
});

describe("Timeline polish", () => {
  it("localises Today and Yesterday through the Kit locale", () => {
    render(<KitProvider locale="nl-NL" motion={false}><Timeline items={[make("1"), make("2", "2026-10-11T11:00:00")]} now={now} /></KitProvider>);
    expect(screen.getByRole("heading", { name: "Vandaag" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Gisteren" })).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Today" })).toBeNull();
  });
  it("keeps English day titles capitalised in en-US", () => {
    render(<KitProvider locale="en-US" motion={false}><Timeline items={[make("1"), make("2", "2026-10-11T11:00:00")]} now={now} /></KitProvider>);
    expect(screen.getByRole("heading", { name: "Today" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Yesterday" })).toBeVisible();
  });
});

describe("Timeline labels", () => {
  const many = Array.from({ length: 8 }, (_, i) => make(String(i)));
  it("keeps the English defaults", () => {
    render(<Timeline now={now} items={[...many, make("bad", "invalid")]} />);
    expect(screen.getByRole("button", { name: "Show 4 more" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Show 4 more" }));
    expect(screen.getByRole("heading", { name: "Earlier" })).toBeVisible();
    expect(screen.getByText("Time unavailable")).toBeVisible();
    expect(screen.getByRole("button", { name: "Show less" })).toBeVisible();
  });
  it("renders the overridden labels", () => {
    const showMoreLabel = vi.fn((hidden: number) => `Toon nog ${hidden}`);
    render(<Timeline now={now} items={[...many, make("bad", "invalid")]} earlierLabel="Eerder" showMoreLabel={showMoreLabel} showLessLabel="Toon minder" timeUnavailableLabel="Tijd onbekend" />);
    expect(showMoreLabel).toHaveBeenCalledWith(4);
    fireEvent.click(screen.getByRole("button", { name: "Toon nog 4" }));
    expect(screen.getByRole("heading", { name: "Eerder" })).toBeVisible();
    expect(screen.getByText("Tijd onbekend")).toBeVisible();
    expect(screen.queryByText("Time unavailable")).toBeNull();
    expect(screen.getByRole("button", { name: "Toon minder" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Show less" })).toBeNull();
  });
  it("labels a lone TimelineItem without a valid date", () => {
    render(<TimelineItem as="div" event={make("bad", "invalid")} timeUnavailableLabel="Tijd onbekend" />);
    expect(screen.getByText("Tijd onbekend")).toBeVisible();
  });
});

describe("Timeline structure", () => {
  it("gives every list only list items and names the whole once", () => {
    const { container } = render(<Timeline aria-label="History" now={now} items={[make("1"), make("2", "2026-10-11T11:00:00")]} />);
    expect(screen.getByRole("group", { name: "History" })).toBeVisible();
    for (const list of container.querySelectorAll("ol, ul, [role=list]")) {
      for (const child of list.children) expect(child.tagName === "LI" || child.getAttribute("role") === "listitem", child.outerHTML.slice(0, 80)).toBe(true);
    }
  });
});

it("takes the heading level of its days from the page", () => {
  const { rerender } = render(<Timeline now={now} items={[make("1")]} />);
  expect(screen.getByRole("heading", { name: "Today", level: 4 })).toBeVisible();
  rerender(<Timeline now={now} items={[make("1")]} headingLevel={3} />);
  expect(screen.getByRole("heading", { name: "Today", level: 3 })).toBeVisible();
});
