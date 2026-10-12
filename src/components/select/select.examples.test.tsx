// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./select.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    const trigger = screen.getByRole("button", { name: /Status/ });
    expect(trigger).toHaveTextContent("In progress");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyUp(trigger, { key: "ArrowDown" });
    fireEvent.click(screen.getByRole("option", { name: "Done" }));
    expect(trigger).toHaveTextContent("Done");
  });
});

describe("Select state matrix", () => {
  it("labels the compact placeholder and required error with operable selects", () => {
    const { container } = render(examples.find(({ name }) => name === "Compact, placeholder and error")!.render());
    const matrix = screen.getByRole("table", { name: "Select states" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["Compact placeholder", "Required error"]);
    expect(within(matrix).getByText("Pick an owner.")).toBeInTheDocument();
    fireEvent.click(within(matrix).getByRole("button", { name: /Priority/ }));
    expect(screen.getByRole("option", { name: "High" })).toBeInTheDocument();
    expect(container.querySelector(".flex-wrap")).toBeNull();
  });
});
