// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./phone-field.examples";

afterEach(cleanup);

const values = { size: "md", defaultCountry: "NL", required: false, disabled: false, readOnly: false, invalid: false };

describe("PhoneField playground", () => {
  it("is beta until a product screen adopts it, with size, country and state controls", () => {
    expect(meta.status).toBe("beta");
    expect(meta.controls).toMatchObject({ size: { options: ["sm", "md", "lg"] }, defaultCountry: { default: "NL" } });
  });

  it("uses the chosen country and states", () => {
    const { rerender } = render(<>{meta.playground!({ ...values, defaultCountry: "BE" }, () => {})}</>);
    expect(screen.getByRole("combobox", { name: /^Country code/ })).toHaveValue("+32");
    rerender(<>{meta.playground!({ ...values, disabled: true }, () => {})}</>);
    expect(screen.getByRole("textbox", { name: "Phone" })).toBeDisabled();
  });
});

describe("PhoneField examples", () => {
  it("renders the controlled example with its E.164 readout", () => {
    render(examples.find(({ name }) => name === "Controlled E.164 value")!.render());
    fireEvent.change(screen.getByRole("textbox", { name: "Mobile" }), { target: { value: "0201234567" } });
    expect(screen.getByText(/\+31201234567/)).toBeInTheDocument();
  });

  it("labels the state matrix and shows the translated invalid message", () => {
    render(examples.find(({ name }) => name === "States")!.render());
    const matrix = screen.getByRole("table", { name: "PhoneField states" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["Invalid", "Disabled", "Read-only"]);
    expect(within(matrix).getAllByText("Vul een geldig telefoonnummer in.").length).toBeGreaterThan(0);
  });

  it("renders a compact preview", () => {
    render(meta.preview!());
    expect(screen.getByRole("textbox", { name: "Phone" })).toHaveValue("06 12345678");
  });
});
