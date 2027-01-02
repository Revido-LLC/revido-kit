// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { I18nProvider } from "react-aria-components";
import { KitMessagesProvider } from "../../providers/kit-messages";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TimeSlotPicker, type TimeSlot, type TimeSlotPickerProps } from "./time-slot-picker";

afterEach(cleanup);

const slots = (day: string, count: number, from = 8): TimeSlot[] => Array.from({ length: count }, (_, index) => ({ start: new Date(Date.parse(`${day}T00:00:00Z`) + (from * 60 + index * 30) * 60_000).toISOString() }));
const picker = (props: TimeSlotPickerProps, locale = "en-GB") => <I18nProvider locale={locale}><TimeSlotPicker label="Time" timeZone="Europe/Amsterdam" {...props} /></I18nProvider>;
const names = () => screen.getAllByRole("radio").map((radio) => radio.closest("label")?.textContent);

describe("TimeSlotPicker", () => {
  it("writes the times in the given zone and the reader's clock", () => {
    const { rerender } = render(picker({ slots: slots("2026-01-12", 3) }));
    expect(names()).toEqual(["09:00", "09:30", "10:00"]);
    rerender(picker({ slots: slots("2026-07-13", 1) }));
    expect(names()).toEqual(["10:00"]);
    rerender(picker({ slots: slots("2026-07-13", 1, 12), hourCycle: 12 }));
    expect(names()[0]).toMatch(/^2:00\s?pm$/i);
  });

  it("chooses with a press or the arrow keys and hands over the slot", () => {
    const onChange = vi.fn();
    const day = [{ id: "a", start: "2026-01-12T08:00:00Z" }, { id: "b", start: "2026-01-12T09:00:00Z", isDisabled: true }, { id: "c", start: "2026-01-12T10:00:00Z" }];
    render(picker({ slots: day, onChange }));
    fireEvent.click(screen.getByRole("radio", { name: "09:00" }));
    expect(onChange).toHaveBeenLastCalledWith("a", day[0]);
    fireEvent.keyDown(screen.getByRole("radio", { name: "09:00" }), { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("c", day[2]);
    expect(screen.getByRole("radio", { name: "11:00" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "10:00" })).toBeDisabled();
  });

  it("splits a long day in parts, each a named group", () => {
    const { rerender } = render(picker({ slots: slots("2026-01-12", 22) }));
    const group = (name: string) => within(screen.getByRole("group", { name })).getAllByRole("radio");
    expect(group("Morning")).toHaveLength(6);
    expect(group("Afternoon")).toHaveLength(12);
    expect(group("Evening")).toHaveLength(4);
    rerender(picker({ slots: slots("2026-01-12", 8) }));
    expect(screen.queryByRole("group")).toBeNull();
    rerender(picker({ slots: slots("2026-01-12", 22), isGrouped: false }));
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("can still be reached with Tab after the chosen time is gone", () => {
    const { rerender } = render(picker({ slots: slots("2026-01-12", 4), value: null }));
    const old = screen.getByRole("radio", { name: "09:30" });
    act(() => old.focus());
    fireEvent.click(old);
    expect(screen.getAllByRole("radio").map((radio) => radio.tabIndex)).toContain(0);
    rerender(picker({ slots: slots("2026-01-13", 4), value: slots("2026-01-12", 4)[1]!.start as string }));
    for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();
    expect(screen.getAllByRole("radio").map((radio) => radio.tabIndex)).toContain(0);
  });

  it("tells the two hours apart when the clocks go back", () => {
    render(picker({ slots: ["2026-10-25T00:30:00Z", "2026-10-25T01:30:00Z", "2026-10-25T02:30:00Z"].map((start) => ({ start })) }));
    const [first, second, third] = names();
    expect(first).toMatch(/^02:30 /);
    expect(second).toMatch(/^02:30 /);
    expect(first).not.toBe(second);
    expect(third).toBe("03:30");
  });

  it("says that it is loading, that there is nothing, and what is wrong", () => {
    const { rerender } = render(picker({ slots: slots("2026-01-12", 3), isLoading: true }));
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Loading times…");
    rerender(picker({ slots: [] }));
    expect(screen.getByText("No times available")).toBeInTheDocument();
    rerender(picker({ slots: [], emptyState: <button type="button">Next free day</button> }));
    expect(screen.getByRole("button", { name: "Next free day" })).toBeInTheDocument();
    rerender(picker({ slots: slots("2026-01-12", 3), isInvalid: true, errorMessage: "Choose a time." }));
    expect(screen.getByRole("radiogroup", { name: "Time" })).toHaveAccessibleDescription("Choose a time.");
  });

  it("skips a start that is no date, and writes UTC on the server when no zone is given", () => {
    render(picker({ slots: [{ start: "soon" }, ...slots("2026-01-12", 1)] }));
    expect(names()).toEqual(["09:00"]);
    expect(renderToString(picker({ slots: slots("2026-01-12", 1), timeZone: undefined }))).toContain("08:00");
  });

  it("knows a slot by its own text, and otherwise by its moment in UTC", () => {
    const start = "2026-01-12T09:00:00+01:00";
    const { rerender } = render(picker({ slots: [{ start }], value: start }));
    expect(screen.getByRole("radio", { name: "09:00" })).toBeChecked();
    rerender(picker({ slots: [{ start: new Date(start) }], value: "2026-01-12T08:00:00.000Z" }));
    expect(screen.getByRole("radio", { name: "09:00" })).toBeChecked();
  });

  it("forgets its own choice when that time is gone", () => {
    const { rerender } = render(picker({ slots: slots("2026-01-12", 2) }));
    fireEvent.click(screen.getByRole("radio", { name: "09:30" }));
    rerender(picker({ slots: slots("2026-01-13", 2) }));
    rerender(picker({ slots: slots("2026-01-12", 2) }));
    for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();
  });

  it("speaks the words of the app", () => {
    const words = { Morning: "Ochtend", "Loading times…": "Tijden laden…", "No times available": "Geen tijden" };
    const inDutch = (props: TimeSlotPickerProps) => <KitMessagesProvider messages={words}>{picker(props, "nl-NL")}</KitMessagesProvider>;
    const { rerender } = render(inDutch({ slots: slots("2026-01-12", 2), isGrouped: true }));
    expect(screen.getByRole("group", { name: "Ochtend" })).toBeInTheDocument();
    rerender(inDutch({ slots: [], isLoading: true }));
    expect(screen.getByRole("status")).toHaveTextContent("Tijden laden…");
    rerender(inDutch({ slots: [] }));
    expect(screen.getByText("Geen tijden")).toBeInTheDocument();
  });

  it("keeps the first part of the day away from the label", () => {
    const { container, rerender } = render(picker({ slots: slots("2026-01-12", 20), isGrouped: true }));
    expect(container.querySelector(".pt-2\\.5")).not.toBeNull();
    rerender(picker({ slots: slots("2026-01-12", 3), isGrouped: false }));
    expect(container.querySelector(".pt-2\\.5")).toBeNull();
  });
});
