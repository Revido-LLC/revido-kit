// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { Input, TextField } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { FieldDescription, FieldError, FieldLabel, fieldControlVariants } from "./field";
import { splitDataAttributes } from "../../lib/split-data-attributes";

afterEach(cleanup);

describe("Field parts", () => {
  it("wire label, description and error to the control inside a React Aria field", () => {
    render(
      <TextField isInvalid>
        <FieldLabel>Reference</FieldLabel>
        <Input />
        <FieldDescription>Shown on the PDF.</FieldDescription>
        <FieldError>Required.</FieldError>
      </TextField>,
    );
    const input = screen.getByRole("textbox", { name: "Reference" });
    expect(input).toHaveAccessibleDescription(/Shown on the PDF\./);
    expect(input).toHaveAccessibleDescription(/Required\./);
    expect(screen.getByText("Reference").className).toContain("text-xs");
    expect(screen.getByText("Shown on the PDF.").className).toContain("text-foreground-tertiary");
    expect(screen.getByText("Required.").className).toContain("text-destructive");
  });

  it("styles the required marker from the field root's data-required", () => {
    const { container } = render(
      <TextField isRequired className="group/field">
        <FieldLabel>Reference</FieldLabel>
        <Input />
      </TextField>,
    );
    expect(container.firstElementChild?.hasAttribute("data-required")).toBe(true);
    expect(screen.getByText("Reference").className).toContain("group-data-[required]/field:after:content-['*']");
  });

  it("does not render the error row while valid", () => {
    render(
      <TextField>
        <FieldLabel>Name</FieldLabel>
        <Input />
        <FieldError>Required.</FieldError>
      </TextField>,
    );
    expect(screen.queryByText("Required.")).toBeNull();
  });

  it("sizes the control frame", () => {
    expect(fieldControlVariants()).toContain("h-control-height-md");
    expect(fieldControlVariants({ size: "compact" })).toContain("h-control-height-sm");
  });

  it("splits data attributes from other props", () => {
    const { data, rest } = splitDataAttributes({ "data-testid": "x", id: "a" });
    expect(data).toEqual({ "data-testid": "x" });
    expect(rest).toEqual({ id: "a" });
  });
});
