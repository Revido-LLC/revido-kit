// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitMessagesProvider } from "../../providers/kit-messages";
import type { WeeklyHours } from "./weekly-hours";
import { WeeklyHoursEditor, type WeeklyHoursEditorProps } from "./weekly-hours-editor";

afterEach(cleanup);

const MONDAY: WeeklyHours = { weekday: 1, start: "09:00", end: "17:00" };

function setup(initial: WeeklyHours[], { locale = "en-GB", ...props }: Partial<WeeklyHoursEditorProps> & { locale?: string } = {}) {
  const onChange = vi.fn<(value: WeeklyHours[]) => void>();
  function App() {
    const [value, setValue] = useState(initial);
    return <I18nProvider locale={locale}><WeeklyHoursEditor label="Opening hours" {...props} value={value} onChange={(next) => { setValue(next); onChange(next); }} /></I18nProvider>;
  }
  render(<App />);
  return { onChange, last: () => onChange.mock.lastCall?.[0], day: (name: string) => within(screen.getByRole("group", { name })) };
}
const press = (element: HTMLElement) => { act(() => element.focus()); fireEvent.click(element); };
const key = (element: HTMLElement, name: string) => { fireEvent.keyDown(element, { key: name }); fireEvent.keyUp(element, { key: name }); };
const text = (hours: WeeklyHours[] | undefined) => hours?.map(({ weekday, start, end }) => `${weekday} ${start}-${end}`);

describe("WeeklyHoursEditor", () => {
  it("shows the week in the order of the locale, or from the day the app gives", () => {
    const names = () => screen.getAllByRole("switch").map((each) => each.closest("label")?.textContent);
    setup([MONDAY]);
    expect(screen.getByRole("group", { name: "Opening hours" })).toBeInTheDocument();
    expect(names()[0]).toBe("Monday");
    expect(screen.getAllByText("Closed")).toHaveLength(6);
    cleanup();
    setup([MONDAY], { locale: "en-US" });
    expect(names()[0]).toBe("Sunday");
    cleanup();
    setup([MONDAY], { firstDayOfWeek: "sat" });
    expect(names().slice(0, 3)).toEqual(["Saturday", "Sunday", "Monday"]);
  });

  it("closes a day and brings its hours back when it opens again", () => {
    const { day, last } = setup([{ ...MONDAY, end: "12:00" }, { ...MONDAY, start: "13:00" }]);
    press(day("Monday").getByRole("switch"));
    expect(last()).toEqual([]);
    press(day("Monday").getByRole("switch"));
    expect(text(last())).toEqual(["1 09:00-12:00", "1 13:00-17:00"]);
    press(day("Sunday").getByRole("switch"));
    expect(text(last())?.at(-1)).toBe("7 09:00-17:00");
  });

  it("adds hours after a break and puts the focus on them, and gives it back after removing them", () => {
    const { day, last } = setup([{ ...MONDAY, end: "12:00" }]);
    expect(day("Monday").queryByRole("button", { name: /^Remove/ })).toBeNull();
    const add = day("Monday").getByRole("button", { name: "Add hours on Monday" });
    press(add);
    expect(text(last())).toEqual(["1 09:00-12:00", "1 13:00-17:00"]);
    expect(day("Monday").getByRole("spinbutton", { name: /hour, Monday, start 2/ })).toHaveFocus();
    press(day("Monday").getByRole("button", { name: "Remove 13:00 – 17:00 on Monday" }));
    expect(text(last())).toEqual(["1 09:00-12:00"]);
    expect(add).toHaveFocus();
  });

  it("says why nothing can be added to a full day", () => {
    const { day } = setup([{ weekday: 1, start: "00:00", end: "24:00" }]);
    expect(day("Monday").getByRole("button", { name: "Add hours on Monday" })).toHaveAccessibleDescription("This day is full");
  });

  it("copies a day to one day, working days or every day, and says so", () => {
    const { day, last } = setup([{ ...MONDAY, end: "12:00" }, { weekday: 6, start: "10:00", end: "11:00" }]);
    const copyTo = (name: string) => {
      press(day("Monday").getByRole("button", { name: "Copy the hours of Monday" }));
      press(screen.getByRole("menuitem", { name }));
    };
    copyTo("Wednesday");
    expect(text(last())).toEqual(["1 09:00-12:00", "3 09:00-12:00", "6 10:00-11:00"]);
    expect(screen.getByRole("status")).toHaveTextContent("Hours of Monday copied: Wednesday");
    copyTo("Working days");
    expect(last()?.map(({ weekday }) => weekday)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(text(last())?.at(-1)).toBe("6 10:00-11:00");
    copyTo("Every day");
    expect(text(last())).toEqual([1, 2, 3, 4, 5, 6, 7].map((weekday) => `${weekday} 09:00-12:00`));
  });

  it("waits with a complaint until somebody is done with the day", () => {
    const { day, last } = setup([{ ...MONDAY, end: "10:00" }]);
    const hour = day("Monday").getByRole("spinbutton", { name: /hour, Monday, end/ });
    act(() => hour.focus());
    key(hour, "ArrowDown");
    expect(text(last())).toEqual(["1 09:00-09:00"]);
    expect(day("Monday").queryByRole("alert")).toBeNull();
    act(() => hour.blur());
    expect(day("Monday").getByRole("alert")).toHaveTextContent("The end must be after the start.");
    // It was wrong before: now it stays until it is right.
    act(() => hour.focus());
    expect(day("Monday").getByRole("alert")).toBeInTheDocument();
    key(hour, "ArrowUp");
    expect(day("Monday").queryByRole("alert")).toBeNull();
  });

  it("takes midnight at the end as the end of the day", () => {
    const { day, last } = setup([{ ...MONDAY, end: "23:00" }]);
    const hour = day("Monday").getByRole("spinbutton", { name: /hour, Monday, end/ });
    act(() => hour.focus());
    key(hour, "ArrowUp");
    expect(text(last())).toEqual(["1 09:00-24:00"]);
    act(() => hour.blur());
    expect(day("Monday").queryByRole("alert")).toBeNull();
  });

  it("is text when read only, and in the words of the app", () => {
    render(
      <KitMessagesProvider messages={{ Closed: "Gesloten", "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday": "maandag, dinsdag, woensdag, donderdag, vrijdag, zaterdag, zondag" }}>
        <I18nProvider locale="nl-NL"><WeeklyHoursEditor aria-label="Openingstijden" value={[{ weekday: 1, start: "16:00", end: "24:00" }]} isReadOnly /></I18nProvider>
      </KitMessagesProvider>,
    );
    expect(screen.getByText("16:00 – 00:00")).toBeInTheDocument();
    expect(screen.getByText("maandag")).toBeInTheDocument();
    expect(screen.getAllByText("Gesloten")).toHaveLength(6);
    expect(screen.queryByRole("switch")).toBeNull();
  });

  it("shows hours it cannot read as empty fields that say what to do", () => {
    const { day } = setup([{ weekday: 1, start: "nine", end: "17:00" }]);
    expect(day("Monday").getByRole("alert")).toHaveTextContent("Enter a start and an end.");
  });

  it("leaves the focus alone when the app does not take the change", () => {
    const value = [{ ...MONDAY, end: "12:00" }];
    const { rerender } = render(<I18nProvider locale="en-GB"><WeeklyHoursEditor label="Opening hours" value={value} onChange={() => {}} /></I18nProvider>);
    const add = screen.getByRole("button", { name: "Add hours on Monday" });
    press(add);
    act(() => add.blur());
    rerender(<I18nProvider locale="en-GB"><WeeklyHoursEditor label="Opening hours" value={[...value, { ...MONDAY, start: "13:00" }, { ...MONDAY, start: "18:00", end: "19:00" }]} onChange={() => {}} /></I18nProvider>);
    expect(document.body).toHaveFocus();
  });
});
