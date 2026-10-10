// @vitest-environment jsdom
import { getLocalTimeZone, parseDate, today } from "@internationalized/date";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Calendar, RangeCalendar } from "./calendar";

afterEach(cleanup);

const weekdays = () => Array.from(document.querySelectorAll("th"), (cell) => cell.textContent);

describe("Calendar", () => {
  it("selects a date by click and by keyboard", () => {
    const onChange = vi.fn();
    render(<Calendar aria-label="Due date" defaultValue={parseDate("2026-10-10")} onChange={onChange} />);
    const grid = screen.getByRole("grid");
    fireEvent.click(within(grid).getByRole("button", { name: /October 14, 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith(parseDate("2026-10-14"));
    const focused = within(grid).getByRole("button", { name: /October 14, 2026/ });
    fireEvent.keyDown(focused, { key: "ArrowRight" });
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    fireEvent.keyUp(document.activeElement!, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(parseDate("2026-10-15"));
  });

  it("starts the week per locale", () => {
    render(
      <I18nProvider locale="en-US">
        <Calendar aria-label="US" defaultFocusedValue={parseDate("2026-10-10")} />
      </I18nProvider>,
    );
    expect(weekdays()[0]).toMatch(/^S/);
    cleanup();
    render(
      <I18nProvider locale="nl-NL">
        <Calendar aria-label="NL" defaultFocusedValue={parseDate("2026-10-10")} />
      </I18nProvider>,
    );
    expect(weekdays()[0]).toMatch(/^ma/i);
  });

  it("navigates months with the header buttons", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    expect(screen.getByRole("heading")).toHaveTextContent("October 2026");
    // React Aria also renders a visually hidden "Next" for screen readers; the header one comes first.
    fireEvent.click(screen.getAllByRole("button", { name: "Next" })[0]!);
    expect(screen.getByRole("heading")).toHaveTextContent("November 2026");
  });

  it("jumps to a month from the month picker and back to the days", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose month, October" }));
    const months = within(document.querySelector<HTMLElement>('[data-slot="calendar-months"]')!).getAllByRole("button");
    expect(months).toHaveLength(12);
    expect(screen.getByRole("button", { name: "Oct" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Mar" }));
    expect(document.querySelector('[data-slot="calendar-months"]')).toBeNull();
    expect(screen.getByRole("heading")).toHaveTextContent("March 2026");
  });

  it("jumps to a year, then a month", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose year, 2026" }));
    expect(document.querySelector('[data-slot="calendar-years"]')).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "2030" }));
    // Picking a year lands on the month picker of that year.
    expect(document.querySelector('[data-slot="calendar-months"]')).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Jan" }));
    expect(screen.getByRole("heading")).toHaveTextContent("January 2030");
  });

  it("leaves the month picker with Escape", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose month, October" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Mar" }), { key: "Escape" });
    expect(document.querySelector('[data-slot="calendar-months"]')).toBeNull();
    expect(screen.getByRole("grid")).toBeTruthy();
  });

  it("disables months outside minValue", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} minValue={parseDate("2026-10-06")} />);
    fireEvent.click(screen.getByRole("button", { name: "Choose month, October" }));
    expect(screen.getByRole("button", { name: "Sep" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Oct" })).not.toBeDisabled();
  });

  it("summarises the choice and selects today from the footer", () => {
    const onChange = vi.fn();
    render(
      <I18nProvider locale="en-US">
        <Calendar aria-label="Date" defaultValue={parseDate("2026-10-10")} onChange={onChange} />
      </I18nProvider>,
    );
    expect(document.querySelector('[data-slot="calendar-summary"]')).toHaveTextContent("Sat, Oct 10");
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(onChange).toHaveBeenLastCalledWith(today(getLocalTimeZone()));
  });

  it("shows the neighbouring months' days faintly in a single-month grid", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    const outside = document.querySelectorAll('[data-slot="calendar-cell"][data-outside-month]');
    expect(outside.length).toBeGreaterThan(0);
    expect(outside[0]!.className).not.toMatch(/\b(hidden|invisible)\b/);
  });
});

describe("RangeCalendar", () => {
  it("selects a start and end date", () => {
    const onChange = vi.fn();
    render(<RangeCalendar aria-label="Period" defaultFocusedValue={parseDate("2026-10-01")} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /October 5, 2026/ }));
    fireEvent.click(screen.getByRole("button", { name: /October 9, 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith({ start: parseDate("2026-10-05"), end: parseDate("2026-10-09") });
  });

  it("applies a preset range and marks it active", () => {
    const onChange = vi.fn();
    render(<RangeCalendar aria-label="Period" presets onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Last 7 days" }));
    const now = today(getLocalTimeZone());
    expect(onChange).toHaveBeenLastCalledWith({ start: now.subtract({ days: 6 }), end: now });
    expect(screen.getByRole("button", { name: "Last 7 days" })).toHaveAttribute("aria-pressed", "true");
  });

  it("shows the length of the range in the footer", () => {
    render(
      <RangeCalendar aria-label="Sprint" defaultValue={{ start: parseDate("2026-10-05"), end: parseDate("2026-10-16") }} />,
    );
    expect(document.querySelector('[data-slot="calendar-summary"]')).toHaveTextContent("12 days");
  });

  it("renders several months side by side", () => {
    render(<RangeCalendar aria-label="Period" visibleMonths={2} defaultFocusedValue={parseDate("2026-10-01")} />);
    expect(screen.getAllByRole("grid")).toHaveLength(2);
  });
});
