// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { Timeline, TimelineItem } from "./timeline";

afterEach(cleanup);
const event = { id: "a", action: "moved", createdAt: "2026-10-12T14:05:00Z" };
const now = new Date("2026-10-12T16:00:00Z");

describe("Timeline hourCycle", () => {
  const time = (props: object, locale = "en-US") => {
    const { container, unmount } = render(<I18nProvider locale={locale}><Timeline items={[event]} now={now} timeZone="UTC" {...props} /></I18nProvider>);
    const element = container.querySelector("time")!;
    const found = { text: element.textContent, title: element.title };
    unmount();
    return found;
  };

  it("follows the locale, or the hours the app asks for", () => {
    expect(time({ timeFormat: "time" }).text).toMatch(/^2:05\sPM$/);
    expect(time({ timeFormat: "time", hourCycle: 24 }).text).toBe("14:05");
    expect(time({ timeFormat: "time", hourCycle: 12 }, "nl-NL").text).toMatch(/^2:05\sp\.?m\.?$/i);
  });

  it("writes the date with the same hours, also in the tooltip and in other languages", () => {
    expect(time({ timeFormat: "dateTime", hourCycle: 24 }).text).toBe("12 Oct 2026, 14:05");
    expect(time({ hourCycle: 24 }).title).toBe("12 Oct 2026, 14:05");
    expect(time({ timeFormat: "dateTime", hourCycle: 12 }, "nl-NL").text).toMatch(/2:05\sp\.?m\.?$/i);
    expect(time({ timeFormat: "dateTime", hourCycle: 24 }, "es-MX").text).toMatch(/14:05$/);
  });

  it("works on an item by itself", () => {
    const { container } = render(<TimelineItem as="div" event={event} now={now} timeZone="UTC" timeFormat="time" hourCycle={24} />);
    expect(container.querySelector("time")).toHaveTextContent("14:05");
  });
});
