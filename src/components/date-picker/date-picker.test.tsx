// @vitest-environment jsdom
import { parseDate } from "@internationalized/date";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitMessagesProvider } from "../../providers/kit-messages";
import { DatePicker, DateRangePicker } from "./date-picker";
import { meta } from "./date-picker.examples";
import { parseDateTime, type CalendarDateTime } from "./index";
import { ModalPortalContext } from "../../lib/overlay";
import { PropertyRailContext } from "../../lib/property-context";

afterEach(cleanup);

const segmentText = (group: HTMLElement) =>
  Array.from(group.querySelectorAll('[data-type]'), (segment) => segment.textContent).join("");

describe("DatePicker", () => {
  it("marks empty ghost date and range triggers in a property rail", () => {
    const { container } = render(<PropertyRailContext.Provider value><DatePicker aria-label="Due" variant="ghost" /><DateRangePicker aria-label="Dates" variant="ghost" /></PropertyRailContext.Provider>);
    const triggers = container.querySelectorAll('[data-slot="date-control"]');
    expect(triggers).toHaveLength(2);
    expect(Array.from(triggers, (trigger) => trigger.getAttribute("data-empty"))).toEqual(["true", "true"]);
    expect(screen.getByRole("button", { name: "Due" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dates" })).toBeInTheDocument();
  });
  it("accepts the public local date-time parser and edits minutes without dropping the date/hour", () => {
    const value: CalendarDateTime = parseDateTime("2026-10-10T14:30");
    const onChange = vi.fn();
    render(<I18nProvider locale="en-US"><DatePicker label="Introduction at" value={value} granularity="minute" hourCycle={24} onChange={onChange} /></I18nProvider>);
    expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveTextContent("14");
    const minute = screen.getByRole("spinbutton", { name: /minute/i });
    expect(minute).toHaveTextContent("30");
    fireEvent.keyDown(minute, { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledWith(parseDateTime("2026-10-10T14:31"));
  });

  it("rejects timezone-suffixed input to the local date-time parser", () => {
    expect(() => parseDateTime("2026-10-10T14:30Z")).toThrow();
  });
  it("commits the selected calendar value once when ghost editing closes, and commits null for Clear", () => {
    const commit = vi.fn();
    render(<DatePicker aria-label="QA due" variant="ghost" defaultValue={parseDate("2026-10-09")} onCommit={commit} />);
    const trigger = screen.getByRole("button", { name: "QA due" });
    fireEvent.click(trigger);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /October 20, 2026/ }));
    expect(commit).toHaveBeenCalledExactlyOnceWith(parseDate("2026-10-20"));
    fireEvent.click(trigger);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Clear" }));
    expect(commit).toHaveBeenCalledTimes(2);
    expect(commit).toHaveBeenLastCalledWith(null);
  });

  it("scrolls inside its popover so the footer stays within a height-capped card", () => {
    render(<DatePicker aria-label="QA due" variant="ghost" />);
    fireEvent.click(screen.getByRole("button", { name: "QA due" }));
    const card = screen.getByRole("dialog").parentElement!;
    expect(card).toHaveClass("overflow-y-auto", "overflow-x-auto", "overscroll-contain");
  });

  it("does not commit an invalid ghost value when Escape closes editing", () => {
    const commit = vi.fn();
    render(<DatePicker aria-label="QA due" variant="ghost" isInvalid defaultValue={parseDate("2026-10-09")} onCommit={commit} />);
    fireEvent.click(screen.getByRole("button", { name: "QA due" }));
    expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Done" })).toBeDisabled();
    fireEvent.keyDown(within(screen.getByRole("dialog")).getAllByRole("spinbutton")[0]!, { key: "Escape" });
    expect(commit).not.toHaveBeenCalled();
  });
  it("keeps quiet suffix context inside the date control before its calendar action", () => {
    const { container } = render(<DatePicker aria-label="QA due" variant="ghost" suffix={<span>Auto</span>} />);
    const suffix = screen.getByText("Auto");
    expect(suffix.closest('[data-slot="date-picker"]')).toBe(container.firstChild);
    expect(suffix.parentElement?.querySelector('[data-slot="date-display"]')).toHaveTextContent("Add date");
    expect(suffix.closest("button")).toBeNull();
  });
  const fieldText = () => document.querySelector('[data-slot="date-segments"]')!.textContent;

  it("shows the month-first format as typeable segments that read the same before and after focus", () => {
    render(
      <I18nProvider locale="en-US">
        <DatePicker label="Due" displayFormat="month-day" defaultValue={parseDate("2026-09-26")} />
      </I18nProvider>,
    );
    expect(fieldText()).toBe("Sep 26th, 2026");
    expect(screen.getAllByRole("spinbutton").map((segment) => segment.textContent)).toEqual(["Sep", "26th", "2026"]);
    act(() => screen.getAllByRole("spinbutton")[0]!.focus());
    expect(fieldText()).toBe("Sep 26th, 2026");
    expect(document.querySelector('[data-slot="date-display"]')).toBeNull();
  });

  it("keeps the day-first format and its order when a segment takes focus", () => {
    render(
      <I18nProvider locale="en-US">
        <DatePicker label="Due" displayFormat="day-month" defaultValue={parseDate("2027-01-04")} />
      </I18nProvider>,
    );
    const before = fieldText();
    expect(before).toBe("4 Jan 2027");
    // Document order is the visual order, so Tab and arrow keys walk day → month → year as the eye does.
    const spinbuttons = screen.getAllByRole("spinbutton");
    expect(spinbuttons.map((segment) => segment.textContent)).toEqual(["4", "Jan", "2027"]);
    act(() => spinbuttons[1]!.focus());
    expect(fieldText()).toBe(before);
  });

  it("edits the formatted day and month with the keyboard and shows the new text", () => {
    const onChange = vi.fn();
    render(
      <I18nProvider locale="en-US">
        <DatePicker label="Due" displayFormat="day-month" defaultValue={parseDate("2027-01-04")} onChange={onChange} />
      </I18nProvider>,
    );
    const [day, month] = screen.getAllByRole("spinbutton");
    act(() => day!.focus());
    fireEvent.keyDown(day!, { key: "ArrowUp" });
    expect(fieldText()).toBe("5 Jan 2027");
    act(() => month!.focus());
    fireEvent.keyDown(month!, { key: "ArrowUp" });
    expect(fieldText()).toBe("5 Feb 2027");
    expect(onChange).toHaveBeenLastCalledWith(parseDate("2027-02-05"));
  });

  it("keeps the placeholders in format order while empty and focused", () => {
    render(
      <I18nProvider locale="en-US">
        <DatePicker label="Due" displayFormat="day-month" />
      </I18nProvider>,
    );
    expect(screen.getAllByRole("spinbutton").map((segment) => segment.getAttribute("data-type"))).toEqual(["day", "month", "year"]);
    expect(document.querySelector('[data-slot="date-display"]')).toBeNull();
  });

  it("keeps the locale layout for a timestamp, which has a time of day", () => {
    render(
      <I18nProvider locale="en-US">
        <DatePicker label="At" displayFormat="day-month" granularity="minute" hourCycle={24} defaultValue={parseDateTime("2026-10-10T14:30")} />
      </I18nProvider>,
    );
    expect(screen.getAllByRole("spinbutton").map((segment) => segment.getAttribute("data-type"))).toEqual(["month", "day", "year", "hour", "minute"]);
  });

  it("keeps the default numeric display", () => {
    render(
      <I18nProvider locale="en-US">
        <DatePicker label="Due" defaultValue={parseDate("2026-09-26")} />
      </I18nProvider>,
    );
    expect(document.querySelector('[data-slot="date-display"]')).toBeNull();
    expect(fieldText()).toBe("9/26/2026");
  });

  it("pins the calendar button to the far end of the field", () => {
    render(<DatePicker label="Due" defaultValue={parseDate("2026-09-26")} />);
    const group = screen.getByRole("group", { name: "Due" });
    const button = screen.getByRole("button", { name: /Calendar/ });
    // The segments take the free space (flex-1) so the button is the last item at any width.
    expect(document.querySelector('[data-slot="date-segments"]')).toHaveClass("flex-1");
    expect(group.lastElementChild).toBe(button);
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
    fireEvent.click(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ }));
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

  it("keeps outline as the default and uses a compact borderless trigger for ghost", () => {
    const { rerender } = render(<DatePicker label="QA due" defaultValue={parseDate("2026-10-09")} size="compact" />);
    expect(screen.getByRole("group", { name: "QA due" })).toHaveClass("border", "border-input", "h-control-height-sm");
    rerender(<DatePicker label="QA due" variant="ghost" defaultValue={parseDate("2026-10-09")} size="compact" />);
    const trigger = screen.getByRole("button", { name: "QA due" });
    expect(trigger).toHaveClass("bg-transparent", "hover:bg-background-hover", "pressed:bg-background-active", "h-control-height-sm");
    expect(trigger).not.toHaveClass("border-input");
    expect(screen.queryByRole("spinbutton")).toBeNull();
  });

  it("keeps the empty ghost value pressable on focus and moves typing into its popover", () => {
    render(<DatePicker aria-label="QA due" variant="ghost" emptyLabel="Set QA due" size="compact" />);
    const trigger = screen.getByRole("button", { name: "QA due" });
    act(() => trigger.focus());
    expect(within(trigger).getByText("Set QA due")).toBeVisible();
    expect(screen.queryByRole("spinbutton")).toBeNull();
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getAllByRole("spinbutton")).toHaveLength(3);
    expect(within(dialog).getByRole("button", { name: "Done" })).toBeVisible();
    expect(within(dialog).getByRole("button", { name: "Clear" })).toBeDisabled();
  });

  it.each(["Enter", " ", "ArrowDown"])("opens a ghost date with %s", (key) => {
    render(<DatePicker aria-label="QA due" variant="ghost" />);
    const trigger = screen.getByRole("button", { name: "QA due" });
    act(() => trigger.focus());
    fireEvent.keyDown(trigger, { key });
    fireEvent.keyUp(trigger, { key });
    expect(screen.getByRole("dialog")).toBeVisible();
  });

  it("restores the ghost trigger's focus when Escape dismisses its popover", async () => {
    render(<DatePicker aria-label="QA due" variant="ghost" defaultValue={parseDate("2026-10-09")} />);
    const trigger = screen.getByRole("button", { name: "QA due" });
    act(() => trigger.focus());
    fireEvent.click(trigger);
    const day = within(screen.getByRole("dialog")).getAllByRole("spinbutton").find((segment) => segment.dataset.type === "day")!;
    act(() => day.focus());
    fireEvent.keyDown(day, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole("spinbutton")).toBeNull();
  });

  it("clears a ghost date from inside its popover", () => {
    const onChange = vi.fn();
    render(<DatePicker aria-label="QA due" variant="ghost" defaultValue={parseDate("2026-10-09")} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "QA due" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("uses the empty label only for an empty ghost field", () => {
    const { rerender } = render(<DatePicker label="QA due" emptyLabel="Set QA due" />);
    expect(document.querySelector('[data-slot="date-display"]')).toBeNull();
    rerender(<DatePicker label="QA due" variant="ghost" emptyLabel="Set QA due" displayFormat="month-day" value={parseDate("2026-10-09")} onChange={() => {}} />);
    expect(document.querySelector('[data-slot="date-display"]')).toHaveTextContent("Oct 9th, 2026");
    expect(screen.queryByText("Set QA due")).toBeNull();
  });

  it("types a ghost date inside the popover and closes it with Enter", () => {
    const onChange = vi.fn();
    render(<DatePicker label="QA due" variant="ghost" defaultValue={parseDate("2026-10-09")} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "QA due" }));
    const day = within(screen.getByRole("dialog")).getAllByRole("spinbutton").find((segment) => segment.dataset.type === "day")!;
    fireEvent.keyDown(day, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith(parseDate("2026-10-10"));
    fireEvent.keyDown(day, { key: "Enter" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("prevents a disabled or read-only ghost date from opening", () => {
    const onChange = vi.fn();
    const { rerender } = render(<DatePicker aria-label="QA due" variant="ghost" onChange={onChange} isDisabled />);
    const trigger = screen.getByRole("button", { name: "QA due" });
    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<DatePicker aria-label="QA due" variant="ghost" onChange={onChange} isReadOnly />);
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("uses an explicit open state on the ghost trigger instead of overloading hover", () => {
    render(<DatePicker aria-label="QA due" variant="ghost" />);
    const trigger = screen.getByRole("button", { name: "QA due" });
    expect(trigger).toHaveClass("hover:bg-background-hover", "duration-(--duration-fast)", "motion-reduce:transition-none");
    expect(trigger).not.toHaveAttribute("data-open");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("data-open", "true");
    expect(trigger).toHaveClass("data-[open]:bg-background-selected", "hover:bg-background-selected");
    expect(trigger).not.toHaveClass("hover:bg-background-hover");
  });
});

describe("DateRangePicker", () => {
  it("uses one month on phones while preserving the complete selected range and callback", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    try {
      const onChange = vi.fn();
      const range = { start: parseDate("2026-10-01"), end: parseDate("2026-10-31") };
      render(<DateRangePicker label="Period" value={range} onChange={onChange} />);
      fireEvent.click(screen.getByRole("button"));
      expect(within(screen.getByRole("dialog")).getAllByRole("grid")).toHaveLength(1);
      expect(screen.getByRole("group", { name: "Quick ranges" })).toHaveClass("grid-cols-2", "sm:flex-col");
      expect(onChange).not.toHaveBeenCalled();
    } finally { vi.unstubAllGlobals(); }
  });
  it("shows two months in a wide panel and one month in a narrow drawer, so the calendar is never clipped", () => {
    const range = { start: parseDate("2026-10-01"), end: parseDate("2026-10-31") };
    const open = (width: number) => {
      render(<ModalPortalContext.Provider value={{ host: null, width, padding: undefined }}><DateRangePicker label="Period" value={range} onChange={() => {}} /></ModalPortalContext.Provider>);
      fireEvent.click(screen.getByRole("button"));
      const months = within(screen.getByRole("dialog")).getAllByRole("grid").length;
      cleanup();
      return months;
    };
    expect(open(960)).toBe(2);
    expect(open(480)).toBe(1);
  });
  it("exposes the full ghost range on keyboard focus when its value is truncated", async () => {
    render(<DateRangePicker aria-label="Dates" variant="ghost" defaultValue={{ start: parseDate("2026-10-01"), end: parseDate("2026-10-03") }} />);
    const trigger = screen.getByRole("button", { name: "Dates" });
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => trigger.focus());
    expect(await screen.findByRole("tooltip")).toHaveTextContent("1 Oct 2026 – 3 Oct 2026");
    expect(screen.queryByRole("spinbutton")).toBeNull();
  });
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
    expect(document.querySelector('[data-slot="date-segments"]')!.textContent).toBe("26 Sep 2026–3 Oct 2026");
    expect(document.querySelector('[data-slot="date-display"]')).toBeNull();
    // Same text once the field is being edited: no reflow on focus.
    act(() => screen.getAllByRole("spinbutton")[0]!.focus());
    expect(document.querySelector('[data-slot="date-segments"]')!.textContent).toBe("26 Sep 2026–3 Oct 2026");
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

  it("keeps both typeable dates inside the ghost range popover", () => {
    render(<DateRangePicker aria-label="Dates" variant="ghost" emptyLabel="Add dates" size="compact" />);
    const trigger = screen.getByRole("button", { name: "Dates" });
    act(() => trigger.focus());
    expect(within(trigger).getByText("Add dates")).toBeVisible();
    expect(screen.queryByRole("spinbutton")).toBeNull();
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getAllByRole("spinbutton")).toHaveLength(6);
    expect(within(dialog).getByRole("group", { name: "Start date" })).toBeVisible();
    expect(within(dialog).getByRole("group", { name: "End date" })).toBeVisible();
    expect(dialog.querySelector('[data-slot="range-calendar"]')).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Done" })).toBeVisible();
  });

  it.each(["Enter", " ", "ArrowDown"])("opens a ghost range with %s", (key) => {
    render(<DateRangePicker aria-label="Dates" variant="ghost" />);
    const trigger = screen.getByRole("button", { name: "Dates" });
    act(() => trigger.focus());
    fireEvent.keyDown(trigger, { key });
    fireEvent.keyUp(trigger, { key });
    expect(screen.getByRole("dialog")).toBeVisible();
  });

  it("types a range in the popover and restores trigger focus on Escape", async () => {
    const onChange = vi.fn();
    render(<DateRangePicker aria-label="Dates" variant="ghost" defaultValue={{ start: parseDate("2026-10-01"), end: parseDate("2026-10-03") }} onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "Dates" });
    act(() => trigger.focus());
    fireEvent.click(trigger);
    const end = within(screen.getByRole("dialog")).getByRole("group", { name: "End date" });
    const day = within(end).getAllByRole("spinbutton").find((segment) => segment.dataset.type === "day")!;
    act(() => day.focus());
    fireEvent.keyDown(day, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith({ start: parseDate("2026-10-01"), end: parseDate("2026-10-04") });
    fireEvent.keyDown(day, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("picks a range from the ghost calendar without changing the range contract", () => {
    const onChange = vi.fn();
    render(<DateRangePicker label="Dates" variant="ghost" defaultValue={{ start: parseDate("2026-10-01"), end: parseDate("2026-10-03") }} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Dates" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: /October 5, 2026/ }));
    fireEvent.click(within(dialog).getByRole("button", { name: /October 8, 2026/ }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ start: parseDate("2026-10-05"), end: parseDate("2026-10-08") });
  });

  it("prevents a disabled ghost range from opening its calendar or changing its segments", () => {
    const onChange = vi.fn();
    render(<DateRangePicker label="Dates" variant="ghost" isDisabled value={{ start: parseDate("2026-10-01"), end: parseDate("2026-10-03") }} onChange={onChange} />);
    const calendar = screen.getByRole("button", { name: "Dates" });
    expect(calendar).toBeDisabled();
    fireEvent.click(calendar);
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.keyDown(calendar, { key: "ArrowDown" });
    expect(screen.queryByRole("spinbutton")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("DatePicker shape", () => {
  it("DatePicker and DateRangePicker frames follow shape", () => {
    const { container, rerender } = render(<DatePicker aria-label="Due" />);
    expect(container.querySelector("[role=group]")).toHaveClass("rounded-control");
    rerender(<DatePicker aria-label="Due" shape="pill" />);
    expect(container.querySelector("[role=group]")).toHaveClass("rounded-pill");
    rerender(<DateRangePicker aria-label="Period" shape="pill" />);
    expect(container.querySelector("[role=group]")).toHaveClass("rounded-pill");
  });
});

describe("DatePicker in a language the browser does not know", () => {
  const messages = {
    "{month}/{day}/{year}": "{day}.{month}.{year}",
    "January, February, March, April, May, June, July, August, September, October, November, December": "janar, shkurt, mars, prill, maj, qershor, korrik, gusht, shtator, tetor, nëntor, dhjetor",
    "Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec": "jan, shk, mar, pri, maj, qer, kor, gus, sht, tet, nën, dhj",
    dd: "dd", mm: "mm", yyyy: "vvvv", Day: "Dita", Month: "Muaji", Year: "Viti", Calendar: "Kalendari",
  } as const;
  const show = (picker: React.ReactNode) => render(<I18nProvider locale="en-US"><KitMessagesProvider messages={messages}>{picker}</KitMessagesProvider></I18nProvider>);
  const names = () => screen.getAllByRole("spinbutton").map((segment) => segment.getAttribute("aria-label")!.split(",")[0]);

  it("orders, names and fills the segments with the app's words", () => {
    show(<DatePicker label="Data" />);
    expect(document.querySelector("[data-slot=date-segments]")).toHaveTextContent("dd.mm.vvvv");
    expect(names()).toEqual(["Dita", "Muaji", "Viti"]);
    expect(screen.getByRole("button")).toHaveAccessibleName(/^Kalendari/);
  });

  it("keeps the time after the date", () => {
    show(<DatePicker label="Data" granularity="minute" hourCycle={24} hideTimeZone defaultValue={parseDateTime("2026-10-04T09:30")} />);
    expect(document.querySelector("[data-slot=date-segments]")!.textContent!.replace(/[^\d.:,\s]/g, "")).toMatch(/^4\.10\.2026,? ?0?9:30$/);
    expect(screen.getAllByRole("spinbutton")[1]).toHaveAttribute("aria-valuetext", expect.stringContaining("tetor"));
  });

  it("writes the month of a formatted date with the app's name", () => {
    show(<DatePicker aria-label="Data" variant="ghost" defaultValue={parseDate("2026-10-04")} />);
    expect(document.querySelector("[data-slot=date-display]")).toHaveTextContent("4 tet 2026");
  });

  it("passes size lg to the calendar button", () => {
    render(<DatePicker label="Date" size="lg" />);
    expect(screen.getByRole("button")).toHaveClass("pointer-coarse:size-(--size-step-11)");
  });
});
