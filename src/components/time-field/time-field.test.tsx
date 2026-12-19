// @vitest-environment jsdom
import { parseTime } from "@internationalized/date";
import { cleanup, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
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
});
