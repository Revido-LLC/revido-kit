// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./list-view.examples";

afterEach(cleanup);

describe("ListView preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(screen.getByRole("grid", { name: "Tasks" })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="list-row"]')).toHaveLength(1);
    expect(screen.getByText("Client portal")).toBeInTheDocument();
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});

describe("ListView preview interaction", () => {
  it("retains its normal interaction in the compact sample", () => {
    render(meta.preview!());
    const row = screen.getByRole("row", { name: /Client portal/ });
    fireEvent.click(row);
    expect(row).toHaveAttribute("aria-selected", "true");
  });
});

describe("ListView sortable example", () => {
  it("moves a row when its move down button is pressed", () => {
    const example = examples.find((entry) => entry.name === "Sortable");
    expect(example).toBeDefined();
    render(<>{example!.render()}</>);
    const order = () => screen.getAllByRole("button", { name: /^Move .* up$/ }).map((button) => button.getAttribute("aria-label")!.replace(/^Move | up$/g, ""));
    const before = order();
    fireEvent.click(screen.getByRole("button", { name: `Move ${before[0]} down` }));
    expect(order()).toEqual([before[1], before[0], before[2]]);
  });

  it("renders the locked example with every move button disabled", () => {
    const example = examples.find((entry) => entry.name === "Locked while saving");
    render(<>{example!.render()}</>);
    for (const button of screen.getAllByRole("button", { name: /^Move .* (up|down)$/ })) expect(button).toHaveAttribute("aria-disabled", "true");
  });
});
