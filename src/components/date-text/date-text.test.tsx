// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { DateText } from "./date-text";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const now = new Date("2026-12-30T14:05:00Z");
const time = () => document.querySelector("time")!;

describe("DateText", () => {
  it("counts within the last week and keeps the whole date in its title", () => {
    render(<DateText value="2026-12-30T11:05:00Z" now={now} timeZone="UTC" />);
    expect(time()).toHaveTextContent("3 hours ago");
    expect(time()).toHaveAttribute("datetime", "2026-12-30T11:05:00.000Z");
    expect(time().title).toMatch(/^30 Dec 2026, 11:05\sAM$/);
  });

  it("follows the clock while it is on the page, and stops after", () => {
    vi.useFakeTimers({ now });
    const { unmount } = render(<><DateText value={now.getTime() - 60_000} /><DateText value="2026-12-01" format="date" /></>);
    expect(time()).toHaveTextContent("1 minute ago");
    expect(vi.getTimerCount()).toBe(1);
    act(() => { vi.advanceTimersByTime(120_000); });
    expect(time()).toHaveTextContent("3 minutes ago");
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("writes the date on the server, where the reader's clock is unknown", () => {
    expect(renderToString(<DateText value={new Date(Date.now() - 60_000).toISOString()} timeZone="UTC" />)).toMatch(/>\d{1,2} \w{3} \d{4}<\/time>/);
  });

  it("says that there is no date", () => {
    render(<><DateText value={null} /><DateText value="soon" /><DateText value="" fallback="Not planned" /></>);
    expect(screen.getByText("No date")).toHaveClass("sr-only");
    expect(screen.getByText("Time unavailable")).toHaveClass("sr-only");
    expect(screen.getByText("Not planned")).toBeVisible();
    expect(time()).toBeNull();
  });

  it("speaks the language of the app", () => {
    render(<KitProvider locale="nl-NL" motion={false}><DateText value="2026-12-30T11:05:00Z" now={now} timeZone="UTC" /></KitProvider>);
    expect(time()).toHaveTextContent("3 uur geleden");
    expect(time()).toHaveAttribute("title", "30 dec 2026, 11:05");
  });
});
