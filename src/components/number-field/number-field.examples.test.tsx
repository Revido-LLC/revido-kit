// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./number-field.examples";

afterEach(cleanup);

describe("NumberField playground", () => {
  const values = {
    size: "md",
    format: "plain",
    minValue: 0,
    maxValue: 100,
    step: 0.5,
    showStepper: true,
    disabled: false,
    invalid: false,
  };

  it("exposes adopted status and the formatting and validation controls", () => {
    expect(meta.status).toBe("stable");
    expect(meta.controls).toMatchObject({
      format: { options: ["plain", "currency EUR", "percent", "hours"] },
      minValue: { type: "number" },
      maxValue: { type: "number" },
      step: { type: "number" },
      invalid: { type: "boolean" },
    });
  });

  it("uses the selected range and step", () => {
    render(meta.playground!(values, () => {}));
    const input = screen.getByRole("textbox", { name: "Value" });
    fireEvent.change(input, { target: { value: "99.5" } });
    fireEvent.blur(input);
    fireEvent.click(screen.getByRole("button", { name: /increase/i }));
    expect(input).toHaveValue("100");
    expect(screen.getByRole("button", { name: /increase/i })).toBeDisabled();
  });

  it("formats percent fractions and hours without steppers", () => {
    const { rerender } = render(
      <I18nProvider locale="en-US">
        {meta.playground!({ ...values, format: "percent", step: 0.01, showStepper: false }, () => {})}
      </I18nProvider>
    );
    expect(screen.getByRole("textbox", { name: "Value" })).toHaveValue("15%");
    expect(screen.queryByRole("button", { name: /increase/i })).not.toBeInTheDocument();
    rerender(
      <I18nProvider locale="en-US">
        {meta.playground!({ ...values, format: "hours", showStepper: false }, () => {})}
      </I18nProvider>
    );
    const input = screen.getByRole("textbox", { name: "Value" });
    fireEvent.change(input, { target: { value: "8" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("8 hr");
  });

  it("formats EUR in Dutch and renders disabled and invalid states", () => {
    const { rerender } = render(
      <I18nProvider locale="nl-NL">
        {meta.playground!({ ...values, format: "currency EUR" }, () => {})}
      </I18nProvider>
    );
    expect(screen.getByRole("textbox", { name: "Value" })).toHaveValue(
      "€ 8,00"
    );
    rerender(
      <>
        {meta.playground!(
          { ...values, disabled: true, invalid: true },
          () => {}
        )}
      </>
    );
    expect(screen.getByRole("textbox", { name: "Value" })).toBeDisabled();
    expect(screen.getByText("Enter a valid value.")).toBeInTheDocument();
  });
});
