// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./property-number.examples";

afterEach(cleanup);

describe("PropertyNumber preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(screen.getByRole("textbox", { name: "Estimate" })).toHaveValue("3.5");
    expect(container.querySelectorAll('[data-slot="property-number"]')).toHaveLength(1);
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});

describe("PropertyNumber preview interaction", () => {
  it("retains its normal interaction in the compact sample", () => {
    render(meta.preview!());
    const input = screen.getByRole("textbox", { name: "Estimate" });
    fireEvent.change(input, { target: { value: "4.5" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("4.5");
  });
});

describe("PropertyNumber state matrix", () => {
  it("distinguishes a cleared number from zero without losing editing", () => {
    render(examples.find(({ name }) => name === "Empty and zero")!.render());
    const matrix = screen.getByRole("table", { name: "PropertyNumber states" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["Empty", "Zero"]);
    const inputs = within(matrix).getAllByRole("textbox", { name: "Estimate" });
    expect(inputs[0]).toHaveValue("");
    expect(inputs[1]).toHaveValue("0");
    fireEvent.change(inputs[0]!, { target: { value: "2.5" } });
    fireEvent.blur(inputs[0]!);
    expect(inputs[0]).toHaveValue("2.5");
  });
});
