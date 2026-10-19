// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./textarea.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    const textarea = screen.getByRole("textbox", { name: "Note" });
    expect(textarea).toHaveAttribute("rows", "2");
    expect(textarea).toHaveClass("w-full");
    fireEvent.change(textarea, { target: { value: "Ready to review" } });
    expect(textarea).toHaveValue("Ready to review");
  });

  it("keeps the full comparison in an accessible matrix", () => {
    render(examples.find((example) => example.name === "States")!.render());
    const matrix = screen.getByRole("table", { name: "Textarea states" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["Invalid", "Disabled"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(2);
    expect(within(matrix).getByRole("textbox", { name: "Invalid" })).toHaveAttribute("aria-invalid", "true");
    expect(within(matrix).getByRole("textbox", { name: "Disabled" })).toBeDisabled();
  });
});
