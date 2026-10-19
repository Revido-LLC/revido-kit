// @vitest-environment jsdom
import { parseDate } from "@internationalized/date";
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
});

describe("RangeCalendar", () => {
  it("selects a start and end date", () => {
    const onChange = vi.fn();
    render(<RangeCalendar aria-label="Period" defaultFocusedValue={parseDate("2026-10-01")} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /October 5, 2026/ }));
    fireEvent.click(screen.getByRole("button", { name: /October 9, 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith({ start: parseDate("2026-10-05"), end: parseDate("2026-10-09") });
  });
});
