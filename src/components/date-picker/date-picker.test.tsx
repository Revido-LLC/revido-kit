// @vitest-environment jsdom
import { parseDate } from "@internationalized/date";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DatePicker, DateRangePicker } from "./date-picker";
import { meta } from "./date-picker.examples";

afterEach(cleanup);

const segmentText = (group: HTMLElement) =>
  Array.from(group.querySelectorAll('[data-type]'), (segment) => segment.textContent).join("");

describe("DatePicker", () => {
  it("shows the month-first display text for an unfocused value", () => {
    render(
      <I18nProvider locale="en-US">
        <DatePicker label="Due" displayFormat="month-day" defaultValue={parseDate("2026-09-26")} />
      </I18nProvider>,
    );
    const display = document.querySelector('[data-slot="date-display"]');
    expect(display?.textContent).toBe("Sep 26th, 2026");
    expect(display?.getAttribute("aria-hidden")).toBe("true");
  });

  it("reveals the typeable segments on focus", () => {
    render(
      <I18nProvider locale="en-US">
        <DatePicker label="Due" displayFormat="month-day" defaultValue={parseDate("2026-09-26")} />
      </I18nProvider>,
    );
    expect(document.querySelector('[data-slot="date-display"]')).not.toBeNull();
    act(() => screen.getAllByRole("spinbutton")[0]!.focus());
    expect(document.querySelector('[data-slot="date-display"]')).toBeNull();
  });

  it("keeps the default numeric display", () => {
    render(
      <I18nProvider locale="en-US">
        <DatePicker label="Due" defaultValue={parseDate("2026-09-26")} />
      </I18nProvider>,
    );
    expect(document.querySelector('[data-slot="date-display"]')).toBeNull();
  });

  it("does not show display text without a value", () => {
    render(
      <I18nProvider locale="en-US">
        <DatePicker label="Due" displayFormat="day-month" />
      </I18nProvider>,
    );
    expect(document.querySelector('[data-slot="date-display"]')).toBeNull();
  });

  it("renders locale-ordered segments for the value", () => {
    render(
      <I18nProvider locale="nl-NL">
        <DatePicker label="Due date" defaultValue={parseDate("2026-10-09")} />
      </I18nProvider>,
    );
    expect(segmentText(screen.getByRole("group", { name: "Due date" }))).toBe("9-10-2026");
  });

  it("opens the calendar popover and picks a date", () => {
    const onChange = vi.fn();
    render(<DatePicker label="Due date" defaultValue={parseDate("2026-10-09")} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /Calendar/ }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: /October 20, 2026/ }));
    expect(onChange).toHaveBeenCalledWith(parseDate("2026-10-20"));
  });

  it("types into a segment with the keyboard", () => {
    const onChange = vi.fn();
    render(<DatePicker label="Start" defaultValue={parseDate("2026-10-09")} onChange={onChange} />);
    const day = screen.getAllByRole("spinbutton").find((segment) => segment.getAttribute("data-type") === "day")!;
    fireEvent.keyDown(day, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith(parseDate("2026-10-10"));
  });

  it("uses the combined calendar title to jump through year and month", () => {
    const onChange = vi.fn();
    render(<DatePicker label="Due date" defaultValue={parseDate("2026-10-09")} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /Calendar/ }));
    fireEvent.click(screen.getByRole("button", { name: "Choose month, October" }));
    fireEvent.click(screen.getByRole("button", { name: "Choose year, 2026" }));
    fireEvent.click(screen.getByRole("button", { name: "2030" }));
    fireEvent.click(screen.getByRole("button", { name: "Jan" }));
    fireEvent.click(screen.getByRole("button", { name: /January 20, 2030/ }));
    expect(onChange).toHaveBeenLastCalledWith(parseDate("2030-01-20"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("defaults the playground locale to en-US with all locale options", () => {
    expect(meta.controls?.locale).toEqual({ type: "select", options: ["en-GB", "en-US", "nl-NL"], default: "en-US" });
  });
});

describe("DateRangePicker", () => {
  it("shows the day-first display text for both dates", () => {
    render(
      <I18nProvider locale="en-US">
        <DateRangePicker
          label="Period"
          displayFormat="day-month"
          defaultValue={{ start: parseDate("2026-09-26"), end: parseDate("2026-10-03") }}
        />
      </I18nProvider>,
    );
    const display = document.querySelector('[data-slot="date-display"]');
    expect(display?.textContent).toBe("26 Sep, 2026 – 3 Oct, 2026");
    expect(display?.getAttribute("aria-hidden")).toBe("true");
  });

  it("shows start and end segments and picks a range", () => {
    const onChange = vi.fn();
    render(
      <DateRangePicker
        label="Period"
        defaultValue={{ start: parseDate("2026-10-01"), end: parseDate("2026-10-03") }}
        onChange={onChange}
      />,
    );
    expect(segmentText(screen.getByRole("group", { name: "Period" }))).toBe("10/1/202610/3/2026");
    fireEvent.click(screen.getByRole("button", { name: /Calendar/ }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: /October 5, 2026/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: /October 8, 2026/ }));
    expect(onChange).toHaveBeenCalledWith({ start: parseDate("2026-10-05"), end: parseDate("2026-10-08") });
  });
});
