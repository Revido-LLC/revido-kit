// @vitest-environment jsdom
import { parseTime } from "@internationalized/date";
import { cleanup, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { KitMessagesProvider } from "../../providers/kit-messages";
import * as kit from "../../index";
import { TimeField } from "./time-field";

afterEach(cleanup);

describe("TimeField", () => {
  it("renders a label and editable time segments", () => {
    render(
      <I18nProvider locale="en-US">
        <TimeField label="Starts at" defaultValue={parseTime("09:30")} />
      </I18nProvider>,
    );
    expect(screen.getByText("Starts at")).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveTextContent("9");
    expect(screen.getByRole("spinbutton", { name: /minute/i })).toHaveTextContent("30");
  });

  it("supports a 24-hour clock", () => {
    render(
      <I18nProvider locale="en-US">
        <TimeField label="Starts at" hourCycle={24} defaultValue={parseTime("14:30")} />
      </I18nProvider>,
    );
    expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveTextContent("14");
    expect(screen.getByRole("spinbutton", { name: /minute/i })).toHaveTextContent("30");
  });

  it("wires isInvalid and errorMessage through aria-describedby", () => {
    render(<TimeField label="Starts at" isInvalid errorMessage="Pick a time." />);
    const error = screen.getByText("Pick a time.");
    const input = document.querySelector('[data-slot="time-field-input"]');
    expect(input).not.toBeNull();
    expect(input!.getAttribute("aria-describedby")?.split(" ")).toContain(error.id);
    expect(input).toHaveAttribute("data-invalid", "true");
  });

  it("keeps the shared control height for each size", () => {
    const { container, rerender } = render(<TimeField aria-label="Time" size="md" />);
    const frame = () => container.querySelector('[data-slot="time-field-control"]');
    expect(frame()).toHaveClass("h-control-height-md");
    rerender(<TimeField aria-label="Time" size="sm" />);
    expect(frame()).toHaveClass("h-control-height-sm");
    rerender(<TimeField aria-label="Time" size="lg" />);
    expect(frame()).toHaveClass("h-control-height-lg");
  });

  it("names the segments with the app's translation", () => {
    render(
      <I18nProvider locale="en-US">
        <KitMessagesProvider messages={{ Hour: "Ora", Minute: "Minuta", "AM/PM": "PD/MD", Empty: "Bosh" }}>
          <TimeField label="Fillon" />
        </KitMessagesProvider>
      </I18nProvider>,
    );
    const segments = screen.getAllByRole("spinbutton");
    expect(segments.map((segment) => segment.getAttribute("aria-label")?.replace(/,\s*$/, ""))).toEqual(["Ora", "Minuta", "PD/MD"]);
    expect(segments[0]).toHaveAttribute("aria-valuetext", "Bosh");
  });

  it("shows two-digit hours on request", () => {
    render(<I18nProvider locale="en-US"><TimeField label="Starts" hourCycle={24} shouldForceLeadingZeros defaultValue={parseTime("09:05")} /></I18nProvider>);
    expect(screen.getByRole("spinbutton", { name: /hour/i })).toHaveTextContent("09");
  });

  it("gives the segments of size lg a 44px touch target", () => {
    render(<TimeField label="Starts" size="lg" />);
    for (const segment of screen.getAllByRole("spinbutton")) expect(segment).toHaveClass("pointer-coarse:h-(--size-step-11)", "pointer-coarse:min-w-(--size-step-11)");
  });

  it("takes the time that the Kit's own parseTime makes", () => {
    render(<I18nProvider locale="en-US"><TimeField label="Starts" hourCycle={24} defaultValue={kit.parseTime("14:30")} /></I18nProvider>);
    expect(screen.getAllByRole("group", { name: "Starts" })[0]).toHaveTextContent("14:30");
  });
});
