// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./popover.examples";

afterEach(cleanup);

describe("Popover preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(screen.getByRole("button", { name: "Estimate: 3 pts" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});

describe("Popover preview interaction", () => {
  it("retains its normal interaction in the compact sample", () => {
    render(meta.preview!());
    fireEvent.click(screen.getByRole("button", { name: "Estimate: 3 pts" }));
    fireEvent.click(screen.getByRole("button", { name: "5" }));
    expect(screen.getByRole("button", { name: "Estimate: 5 pts" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Popover placement matrix", () => {
  it("labels every placement and opens the panel from its own cell", () => {
    const { container } = render(examples.find(({ name }) => name === "Placements")!.render());
    const matrix = screen.getByRole("table", { name: "Popover placements" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["bottom start", "bottom", "top", "end", "start"]);
    fireEvent.click(within(within(matrix).getAllByRole("row")[3]!).getByRole("button"));
    expect(screen.getByRole("dialog", { name: "top" })).toBeInTheDocument();
    expect(container.querySelector(".flex-wrap")).toBeNull();
  });
});
