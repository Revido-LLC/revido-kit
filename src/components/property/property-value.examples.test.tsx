// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./property-value.examples";

afterEach(cleanup);

describe("PropertyValue preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(container.querySelectorAll('[data-slot="property-value"]')).toHaveLength(1);
    expect(screen.getByText("2h 30m")).toBeInTheDocument();
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});

describe("PropertyValue visual matrices", () => {
  it("labels plain facts and the property icon comparison", () => {
    render(examples.find(({ name }) => name === "Plain facts and property icon")!.render());
    const matrix = screen.getByRole("table", { name: "PropertyValue property visuals" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["Plain", "Icon"]);
    expect(matrix.querySelectorAll('[data-slot="property-value"]')).toHaveLength(2);
  });

  it("keeps all six value visuals in labelled grid rows", () => {
    const { container } = render(examples.find(({ name }) => name === "Every value visual")!.render());
    const matrix = screen.getByRole("table", { name: "PropertyValue leading visuals" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["icon", "status", "priority", "avatar", "company", "color"]);
    expect(matrix.querySelectorAll('[data-slot="property-value"]')).toHaveLength(6);
    expect(container.querySelector(".flex-wrap")).toBeNull();
  });
});
