// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./checkbox.examples";

afterEach(cleanup);

describe("Checkbox examples", () => {
  it("provides a compact, focused gallery preview", () => {
    render(<>{meta.preview!()}</>);
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    const email = screen.getByRole("checkbox", { name: "Email" });
    expect(email).toBeChecked();
    fireEvent.click(email);
    expect(email).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Push" })).toBeDisabled();
  });

  it("keeps selection and validation states in a labelled comparison", () => {
    render(examples.find((example) => example.name === "States")!.render());
    const matrix = screen.getByRole("table", { name: "Checkbox states" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["Unchecked", "Checked", "Indeterminate", "Disabled", "Invalid"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(5);
    expect(within(matrix).getByRole("checkbox", { name: "Checked" })).toBeChecked();
    expect(within(matrix).getByRole("checkbox", { name: "Indeterminate" })).toBePartiallyChecked();
    expect(within(matrix).getByRole("checkbox", { name: "Invalid" })).toHaveAttribute("aria-invalid", "true");
    const disabled = within(matrix).getByRole("checkbox", { name: "Disabled" });
    fireEvent.click(disabled);
    expect(disabled).toBeDisabled();
    expect(disabled).toBeChecked();
    const unchecked = within(matrix).getByRole("checkbox", { name: "Unchecked" });
    fireEvent.click(unchecked);
    expect(unchecked).toBeChecked();
  });
});
