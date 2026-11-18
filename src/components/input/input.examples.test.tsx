// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./input.examples";

afterEach(cleanup);

describe("Input preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(screen.getByRole("textbox", { name: "Project name" })).toHaveAttribute("placeholder", "Website redesign");
    expect(container.querySelectorAll("input")).toHaveLength(1);
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});

describe("Input preview interaction", () => {
  it("retains its normal interaction in the compact sample", () => {
    render(meta.preview!());
    const input = screen.getByRole("textbox", { name: "Project name" });
    fireEvent.change(input, { target: { value: "New portal" } });
    expect(input).toHaveValue("New portal");
  });
});

describe("Input state matrix", () => {
  it("keeps placeholder, invalid and disabled inputs in labelled rows", () => {
    const { container } = render(examples.find(({ name }) => name === "States")!.render());
    const matrix = screen.getByRole("table", { name: "Input states" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["Placeholder", "Invalid", "Disabled"]);
    expect(within(matrix).getByRole("textbox", { name: "Invalid" })).toHaveAttribute("aria-invalid", "true");
    expect(within(matrix).getByRole("textbox", { name: "Disabled" })).toBeDisabled();
    const input = within(matrix).getByRole("textbox", { name: "Placeholder" });
    fireEvent.change(input, { target: { value: "New client" } });
    expect(input).toHaveValue("New client");
    expect(container.querySelector(".flex-wrap")).toBeNull();
  });
});
