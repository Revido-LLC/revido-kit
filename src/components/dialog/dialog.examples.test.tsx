// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./dialog.examples";

afterEach(cleanup);

describe("Dialog examples", () => {
  it("provides a compact, focused gallery preview", () => {
    render(<>{meta.preview!()}</>);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Rename project" }));
    expect(screen.getByRole("dialog", { name: "Rename project" })).toBeInTheDocument();
  });
});

describe("Dialog size matrix", () => {
  it("labels all five sizes and keeps each dialog trigger interactive", () => {
    const { container } = render(examples.find(({ name }) => name === "Sizes")!.render());
    const matrix = screen.getByRole("table", { name: "Dialog sizes" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["sm", "md", "lg", "xl", "full"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(5);
    fireEvent.click(within(within(matrix).getAllByRole("row")[3]!).getByRole("button"));
    expect(screen.getByRole("dialog", { name: "Size lg" })).toBeInTheDocument();
    expect(container.querySelector(".flex-wrap")).toBeNull();
  });
});
