// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./address-fields.examples";

afterEach(cleanup);

const values = { country: "NL", houseNumber: "auto", addressLines: "2", hideOptional: false, size: "md", disabled: false, readOnly: false };

describe("AddressFields playground", () => {
  it("is beta until a product screen adopts it, with country, house number and state controls", () => {
    expect(meta.status).toBe("beta");
    expect(meta.controls).toMatchObject({ country: { default: "NL" }, houseNumber: { options: ["auto", "separate", "inline"] } });
  });

  it("follows the chosen country and house number mode", () => {
    const { rerender } = render(<>{meta.playground!({ ...values, country: "US" }, () => {})}</>);
    expect(screen.getByRole("textbox", { name: "ZIP code" })).toBeInTheDocument();
    rerender(<>{meta.playground!({ ...values, houseNumber: "inline" }, () => {})}</>);
    expect(screen.getByRole("textbox", { name: "Street address" })).toBeInTheDocument();
    rerender(<>{meta.playground!({ ...values, country: "GB", addressLines: "3" }, () => {})}</>);
    expect(screen.getByRole("textbox", { name: "Address line 3" })).toBeInTheDocument();
    rerender(<>{meta.playground!({ ...values, disabled: true }, () => {})}</>);
    expect(screen.getByRole("textbox", { name: "Street" })).toBeDisabled();
  });
});

describe("AddressFields examples", () => {
  it("labels the country matrix and shows each country's own fields", () => {
    render(examples.find(({ name }) => name === "Follows the country")!.render());
    const matrix = screen.getByRole("table", { name: "AddressFields by country" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["NL", "GB", "US", "JP"]);
    expect(within(matrix).getByRole("textbox", { name: "House number" })).toBeInTheDocument();
    expect(within(matrix).getByRole("textbox", { name: "Post town" })).toBeInTheDocument();
    expect(within(matrix).getByText("Prefecture")).toBeInTheDocument();
  });

  it("prints the controlled address as it changes", () => {
    render(examples.find(({ name }) => name === "Controlled value")!.render());
    fireEvent.change(screen.getByRole("textbox", { name: "Postal code" }), { target: { value: "1012 LG" } });
    expect(screen.getByText(/1012 LG AMSTERDAM/)).toBeInTheDocument();
    expect(screen.getByText(/valid/)).toHaveTextContent(/\bvalid$/);
  });

  it("shows app rules and slots: three lines, limits, the country last", () => {
    render(examples.find(({ name }) => name === "App rules and slots")!.render());
    expect(screen.getByRole("textbox", { name: "Street address" })).toHaveAttribute("maxlength", "35");
    expect(screen.getByRole("textbox", { name: "Address line 3" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Recipient" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Delivery note" })).toBeInTheDocument();
  });

  it("shows server errors and Dutch labels", () => {
    render(examples.find(({ name }) => name === "Errors")!.render());
    expect(screen.getByText("PostNL doesn't know this postcode.")).toBeInTheDocument();
    cleanup();
    render(examples.find(({ name }) => name === "Dutch labels")!.render());
    expect(screen.getByRole("textbox", { name: "Huisnummer" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Land" })).toHaveValue("België");
  });

  it("renders a compact preview", () => {
    render(meta.preview!());
    expect(screen.getByRole("textbox", { name: "Postal code" })).toHaveValue("1012 LG");
  });
});
