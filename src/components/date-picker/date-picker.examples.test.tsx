// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./date-picker.examples";

afterEach(cleanup);

describe("DatePicker examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(screen.getByRole("group", { name: "Due date" })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="date-picker"]')).toHaveLength(1);
    expect(container.querySelector('[data-slot="field-label"]')).toBeNull();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("aligns display formats across both sizes without wrapping comparisons", () => {
    render(<>{examples.find((example) => example.name === "Display formats")!.render()}</>);
    expect(screen.getByRole("table", { name: "DatePicker formats and sizes" })).toBeInTheDocument();
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["numeric", "month-day", "day-month"]);
    expect(screen.getAllByRole("cell")).toHaveLength(6);
    expect(screen.getAllByRole("group")).toHaveLength(6);
  });

  it("keeps compact and invalid states in aligned labelled rows", () => {
    render(<>{examples.find((example) => example.name === "Compact and invalid")!.render()}</>);
    expect(screen.getByRole("table", { name: "DatePicker states" })).toBeInTheDocument();
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Compact", "Invalid"]);
    expect(screen.getByText("Pick a date after the start.")).toBeInTheDocument();
  });
});
