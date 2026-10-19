// @vitest-environment jsdom
import { parseDate } from "@internationalized/date";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DatePicker, DateRangePicker } from "./date-picker";

afterEach(cleanup);

const segmentText = (group: HTMLElement) =>
  Array.from(group.querySelectorAll('[data-type]'), (segment) => segment.textContent).join("");

describe("DatePicker", () => {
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
});

describe("DateRangePicker", () => {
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
