// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./property-toggle.examples";

afterEach(cleanup);

describe("PropertyToggle preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(screen.getByRole("button", { name: "Billable" })).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelectorAll('[data-slot="property-toggle"]')).toHaveLength(1);
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});

describe("PropertyToggle preview interaction", () => {
  it("retains its normal interaction in the compact sample", () => {
    render(meta.preview!());
    const button = screen.getByRole("button", { name: "Billable" });
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
  });
});

describe("PropertyToggle state matrix", () => {
  it("labels both initial values and preserves independent toggle state", () => {
    render(examples.find(({ name }) => name === "Off and on with icons")!.render());
    const matrix = screen.getByRole("table", { name: "PropertyToggle states" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["Off", "On"]);
    const buttons = within(matrix).getAllByRole("button", { name: "Billable" });
    expect(buttons[0]).toHaveAttribute("aria-pressed", "false");
    expect(buttons[1]).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(buttons[0]!);
    expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
    expect(buttons[1]).toHaveAttribute("aria-pressed", "true");
  });
});
