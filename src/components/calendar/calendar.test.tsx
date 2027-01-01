// @vitest-environment jsdom
import { getLocalTimeZone, parseDate, today } from "@internationalized/date";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitMessagesProvider } from "../../providers/kit-messages";
import { Calendar, RangeCalendar } from "./calendar";
import { meta } from "./calendar.examples";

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

  it("has one month/year title and quiet circular navigation", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    const header = document.querySelector("header")!;
    const title = within(header).getByRole("button", { name: /^Choose month, October \d{4}$/ });
    expect(title).toHaveTextContent("October 2026");
    expect(title.querySelector(".text-foreground-tertiary")).toHaveTextContent("2026");
    expect(within(header).getAllByRole("button")).toHaveLength(3);
    expect(within(header).queryByRole("button", { name: "Choose year, 2026" })).toBeNull();
    for (const name of ["Previous", "Next"]) {
      const button = within(header).getByRole("button", { name });
      expect(button).toHaveClass("size-(--size-step-7)", "rounded-button");
      expect(button.querySelector("svg")).toHaveAttribute("stroke-width", "1.5");
    }
  });

  it("jumps to a month from the month picker and back to the days", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    fireEvent.click(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ }));
    const months = within(document.querySelector<HTMLElement>('[data-slot="calendar-months"]')!).getAllByRole("button");
    expect(months).toHaveLength(12);
    expect(screen.getByRole("button", { name: "Oct" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Mar" }));
    expect(document.querySelector('[data-slot="calendar-months"]')).toBeNull();
    expect(screen.getByRole("heading")).toHaveTextContent("March 2026");
  });

  it("jumps to a year, then a month", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    fireEvent.click(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ }));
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
    fireEvent.click(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Mar" }), { key: "Escape" });
    expect(document.querySelector('[data-slot="calendar-months"]')).toBeNull();
    expect(screen.getByRole("grid")).toBeTruthy();
  });

  it("returns to the days from either picker header", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} />);
    fireEvent.click(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Back to days" }));
    expect(screen.getByRole("grid")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Choose year, 2026" }));
    fireEvent.click(screen.getByRole("button", { name: "Back to days, 2026" }));
    expect(screen.getByRole("grid")).toBeInTheDocument();
  });

  it("pages picker years and preserves date constraints", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2027-10-10")} minValue={parseDate("2026-10-06")} />);
    fireEvent.click(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ }));
    fireEvent.click(screen.getByRole("button", { name: "Previous year" }));
    expect(screen.getByRole("button", { name: "Choose year, 2026" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sep" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Oct" })).not.toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next year" }));
    expect(screen.getByRole("button", { name: "Sep" })).not.toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Choose year, 2027" }));
    expect(screen.queryByRole("button", { name: "2025" })).toBeNull();
    expect(screen.getByRole("button", { name: "2026" })).not.toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Later years" }));
    expect(screen.getByRole("button", { name: "2047" })).not.toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Earlier years" }));
    expect(screen.getByRole("button", { name: "2027" })).toHaveAttribute("aria-pressed", "true");
  });

  it("keeps month paging and day selection on the keyboard", () => {
    const onChange = vi.fn();
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} onChange={onChange} />);
    const day = screen.getByRole("button", { name: /October 10, 2026/ });
    act(() => day.focus());
    fireEvent.keyDown(day, { key: "PageDown" });
    expect(screen.getByRole("heading")).toHaveTextContent("November 2026");
    expect(document.activeElement).toHaveAccessibleName(/November 10, 2026/);
    fireEvent.keyDown(document.activeElement!, { key: "PageUp" });
    expect(document.activeElement).toHaveAccessibleName(/October 10, 2026/);
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    fireEvent.keyUp(document.activeElement!, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(parseDate("2026-10-10"));
  });

  it("disables months outside minValue", () => {
    render(<Calendar aria-label="Date" defaultFocusedValue={parseDate("2026-10-10")} minValue={parseDate("2026-10-06")} />);
    fireEvent.click(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ }));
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

  it("uses size-(--size-step-9) pills, secondary weekends and sentence-case weekdays", () => {
    // A month that can never contain today, so no cell picks up the today styling.
    render(<Calendar aria-label="Date" defaultValue={parseDate("2001-10-10")} />);
    const selected = screen.getByRole("button", { name: /October 10, 2001/ }).firstElementChild;
    expect(selected).toHaveClass("size-(--size-step-9)", "rounded-pill", "bg-primary", "text-primary-foreground");
    expect(selected).not.toHaveClass("shadow-card");
    expect(screen.getByRole("button", { name: /October 13, 2001/ }).firstElementChild).toHaveClass("text-foreground-secondary");
    expect(screen.getByRole("button", { name: /October 11, 2001/ }).firstElementChild).toHaveClass("text-foreground");
    const headers = document.querySelectorAll("th");
    expect(headers).toHaveLength(7);
    for (const header of headers) {
      expect(header).toHaveClass("text-2xs", "text-foreground-tertiary");
      expect(header).not.toHaveClass("uppercase");
    }
    expect(document.querySelector('[data-slot="calendar-summary"]')).toHaveClass("font-medium", "text-foreground-secondary");
    expect(screen.getByRole("button", { name: "Today" })).toHaveClass("rounded-button");
  });

  it("replaces today's dot with an inner ring when selected", () => {
    const now = today(getLocalTimeZone());
    render(<Calendar aria-label="Date" defaultFocusedValue={now} />);
    const currentCell = document.querySelector('[data-slot="calendar-cell"][data-today]')!;
    expect(currentCell.firstElementChild).toHaveClass("text-primary-text", "after:bg-current");
    fireEvent.click(currentCell);
    expect(currentCell.firstElementChild).toHaveClass("bg-primary", "before:ring-inset", "before:ring-primary-foreground/60");
    expect(currentCell.firstElementChild).not.toHaveClass("after:bg-current");
  });

  it("gives current month/year pills the same ring instead of a selected dot", () => {
    const now = today(getLocalTimeZone());
    render(<Calendar aria-label="Date" defaultFocusedValue={now} />);
    fireEvent.click(screen.getByRole("button", { name: /^Choose month,/ }));
    const month = document.querySelector('[data-slot="calendar-months"] [aria-pressed="true"]');
    expect(month).toHaveClass("rounded-pill", "bg-primary", "before:ring-inset", "before:ring-primary-foreground/60");
    expect(month).not.toHaveClass("after:bg-current");
    fireEvent.click(screen.getByRole("button", { name: `Choose year, ${now.year}` }));
    const year = screen.getByRole("button", { name: String(now.year) });
    expect(year).toHaveClass("rounded-pill", "bg-primary", "before:ring-inset", "before:ring-primary-foreground/60");
    expect(year).not.toHaveClass("after:bg-current");
  });

  it("defaults the playground locale to en-US with all locale options", () => {
    expect(meta.controls?.locale).toEqual({ type: "select", options: ["en-GB", "en-US", "nl-NL"], default: "en-US" });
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

  it.each(["2026-11-01T12:00:00", "2026-11-15T12:00:00"])("marks today inside a selected range with an accent ring and no dot on %s", (date) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(date));
    try {
      const now = today(getLocalTimeZone());
      render(<RangeCalendar aria-label="Period" defaultFocusedValue={now} defaultValue={{ start: now.subtract({ days: 2 }), end: now.add({ days: 2 }) }} />);
      const current = document.querySelector('[data-slot="calendar-cell"][data-today]:not([data-outside-month])')!;
      expect(current).toHaveClass("bg-primary-subtle");
      expect(current.firstElementChild).toHaveClass("text-primary-text", "before:ring-inset", "before:ring-primary-text/35");
      expect(current.firstElementChild).not.toHaveClass("after:bg-current");
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders several months side by side", () => {
    render(<RangeCalendar aria-label="Period" visibleMonths={2} defaultFocusedValue={parseDate("2026-10-01")} />);
    expect(screen.getAllByRole("grid")).toHaveLength(2);
  });

  it.each(["en-US", "nl-NL"])("keeps the range band continuous with pill caps at %s row edges", (locale) => {
    render(
      <I18nProvider locale={locale}>
        <RangeCalendar aria-label="Period" defaultValue={{ start: parseDate("2026-10-05"), end: parseDate("2026-10-16") }} />
      </I18nProvider>,
    );
    const cells = Array.from(document.querySelectorAll('[data-slot="calendar-cell"][data-selected]:not([data-outside-month])'));
    expect(cells).toHaveLength(12);
    for (const cell of cells.slice(1, -1)) expect(cell).toHaveClass("bg-primary-subtle");
    expect(cells[0]).toHaveClass("bg-linear-to-r");
    expect(cells.at(-1)).toHaveClass("bg-linear-to-l");
    const rows = screen.getAllByRole("row").slice(1);
    for (const row of rows) {
      const dates = row.querySelectorAll('[data-slot="calendar-cell"]');
      if (dates[0]?.hasAttribute("data-selected")) expect(dates[0]).toHaveClass("rounded-s-pill");
      if (dates[6]?.hasAttribute("data-selected")) expect(dates[6]).toHaveClass("rounded-e-pill");
    }
  });

  it("previews the band on hover before committing a range", () => {
    const onChange = vi.fn();
    render(<RangeCalendar aria-label="Period" defaultFocusedValue={parseDate("2026-10-01")} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /October 5, 2026/ }));
    const end = screen.getByRole("button", { name: /October 9, 2026/ });
    fireEvent.pointerEnter(end, { pointerType: "mouse" });
    expect(screen.getByRole("button", { name: /October 7, 2026/ })).toHaveClass("bg-primary-subtle");
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(end);
    expect(onChange).toHaveBeenLastCalledWith({ start: parseDate("2026-10-05"), end: parseDate("2026-10-09") });
  });

  it("caps the range at month boundaries without tinting outside-month dates", () => {
    render(<RangeCalendar aria-label="Period" visibleMonths={2} defaultValue={{ start: parseDate("2026-10-28"), end: parseDate("2026-11-04") }} />);
    expect(screen.getByRole("button", { name: /October 31, 2026/ })).toHaveClass("rounded-e-pill");
    expect(screen.getByRole("button", { name: /November 1, 2026/ })).toHaveClass("rounded-s-pill");
    for (const cell of document.querySelectorAll('[data-slot="calendar-cell"][data-outside-month]')) {
      expect(cell).toHaveClass("invisible");
      expect(cell).not.toHaveClass("bg-primary-subtle");
    }
  });
});

describe("Calendar in a language the browser does not know", () => {
  const messages = {
    "January, February, March, April, May, June, July, August, September, October, November, December": "janar, shkurt, mars, prill, maj, qershor, korrik, gusht, shtator, tetor, nëntor, dhjetor",
    "Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec": "jan, shk, mar, pri, maj, qer, kor, gus, sht, tet, nën, dhj",
    "Mon, Tue, Wed, Thu, Fri, Sat, Sun": "Hën, Mar, Mër, Enj, Pre, Sht, Die",
    "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday": "e hënë, e martë, e mërkurë, e enjte, e premte, e shtunë, e diel",
    "{weekday}, {month} {day}, {year}": "{weekday}, {day} {month} {year}",
    "{date} selected": "{date}, zgjedhur",
    "Previous": "Mbrapa",
    "Next": "Para",
  };
  const show = (calendar: React.ReactNode) => render(<I18nProvider locale="en-US"><KitMessagesProvider messages={messages}>{calendar}</KitMessagesProvider></I18nProvider>);

  it("shows and announces the app's months, weekdays and arrows", () => {
    show(<Calendar aria-label="Data" defaultValue={parseDate("2026-10-10")} />);
    expect(weekdays()).toEqual(["Die", "Hën", "Mar", "Mër", "Enj", "Pre", "Sht"]);
    expect(document.querySelector("header")).toHaveTextContent("tetor 2026");
    expect(screen.getByRole("grid")).toHaveAccessibleName("Data, tetor 2026");
    expect(screen.getByRole("button", { name: "e mërkurë, 14 tetor 2026" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "e shtunë, 10 tetor 2026, zgjedhur" })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Para" })[0]!);
    expect(document.querySelector("header")).toHaveTextContent("nëntor 2026");
    expect(screen.getAllByRole("button", { name: "Mbrapa" })).toHaveLength(1);
    // Nothing is left of the browser's words, hidden text included. React Aria's live announcer sits outside.
    expect(document.querySelector("[data-slot=calendar]")!.outerHTML).not.toMatch(/November|October|Next|Previous|Saturday/);
    fireEvent.click(screen.getByRole("button", { name: /nëntor/, expanded: false }));
    expect(document.querySelector("[data-slot=calendar-months]")).toHaveTextContent("janshkmarpri");
  });

  it("names both months of a range calendar", () => {
    show(<RangeCalendar aria-label="Periudha" visibleMonths={2} defaultFocusedValue={parseDate("2026-10-10")} />);
    expect(screen.getAllByRole("grid").map((grid) => grid.getAttribute("aria-label"))).toEqual(["Periudha, tetor 2026", "Periudha, nëntor 2026"]);
    expect(document.querySelector("[data-slot=range-calendar]")!.outerHTML).not.toMatch(/November|October/);
  });

  it("gives every target 44px on touch, and days as far as the phone has room", () => {
    const { rerender } = render(<Calendar aria-label="Date" size="lg" />);
    const targets = () => Array.from(document.querySelectorAll("header button, [data-slot=calendar-cell], footer button"));
    const large = (node: Element) => /pointer-coarse:(?:h|size)-\(--size-step-11\)/.test(node.className);
    expect(targets().length).toBeGreaterThan(30);
    expect(targets().every(large)).toBe(true);
    rerender(<Calendar aria-label="Date" />);
    const days = () => Array.from(document.querySelectorAll("[data-slot=calendar-cell]"));
    expect(targets().filter((node) => !days().includes(node)).every(large)).toBe(true);
    // Seven columns of 44px are wider than a small phone.
    expect(days().every((node) => node.className.includes("pointer-coarse:h-[clamp(") && node.className.includes("pointer-coarse:min-w-[clamp("))).toBe(true);
    // Two months side by side keep their size, unless the app asks for the large one.
    rerender(<Calendar aria-label="Date" visibleMonths={2} />);
    expect(days().some((node) => node.className.includes("pointer-coarse:"))).toBe(false);
  });

  it("takes today from the given zone, for the mark, the label and the Today button", () => {
    vi.useFakeTimers({ now: new Date("2026-01-31T12:00:00Z"), toFake: ["Date"] });
    try {
      const onChange = vi.fn();
      // It is already 1 February on Kiritimati (UTC+14), so the calendar opens there.
      const { unmount } = render(<Calendar aria-label="Date" timeZone="Pacific/Kiritimati" onChange={onChange} />);
      expect(screen.getByRole("button", { name: /^Today, .*February 1, 2026/ })).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Today" }));
      expect(onChange).toHaveBeenLastCalledWith(parseDate("2026-02-01"));
      unmount();
      render(<RangeCalendar aria-label="Dates" timeZone="Pacific/Niue" />);
      expect(screen.getByRole("button", { name: /^Today, .*January 31, 2026/ })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("names its header buttons after the text they show", () => {
    render(<Calendar aria-label="Date" defaultValue={parseDate("2026-10-12")} />);
    const month = screen.getByRole("button", { name: "Choose month, October 2026" });
    expect(month).toHaveTextContent("October 2026");
    fireEvent.click(month);
    fireEvent.click(screen.getByRole("button", { name: "Choose year, 2026" }));
    expect(screen.getByRole("button", { name: "Back to days, 2026" })).toHaveTextContent("2026");
  });
});
