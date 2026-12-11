// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./icon.examples";

afterEach(cleanup);

describe("Icon preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    const plain = container.querySelectorAll('[data-slot="icon"]:not([data-slot="icon-tile"] [data-slot="icon"])');
    expect(plain).toHaveLength(5);
    expect(Array.from(plain, (icon) => icon.getAttribute("data-size"))).toEqual(Array(5).fill("md"));
    expect(new Set(Array.from(plain, (icon) => icon.getAttribute("data-tone"))).size).toBe(5);
    expect(container.querySelectorAll('[data-slot="icon-tile"]')).toHaveLength(1);
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});


describe("Icon example matrices", () => {
  it("keeps every optical size and tone at their labelled intersection", () => {
    render(examples[0]!.render());
    const table = screen.getByRole("table", { name: "Icon sizes and tones" });
    expect(within(table).getAllByRole("rowheader")).toHaveLength(5);
    expect(within(table).getAllByRole("columnheader").filter((header) => header.textContent)).toHaveLength(8);
    expect(table.querySelectorAll('[data-slot="icon"]')).toHaveLength(40);
    expect(within(table).getByRole("img", { name: "xl danger" })).toHaveAttribute("data-size", "xl");
  });

  it("keeps shape and variant rows paired with all tile tones", () => {
    render(examples[1]!.render());
    const table = screen.getByRole("table", { name: "IconTile shapes, variants and tones" });
    expect(within(table).getAllByRole("rowheader")).toHaveLength(8);
    expect(table.querySelectorAll('[data-slot="icon-tile"]')).toHaveLength(64);
    expect(within(table).getByRole("img", { name: "danger circle solid" })).toHaveAttribute("data-variant", "solid");
    expect(within(table).getByRole("img", { name: "primary circle ring" })).toHaveAttribute("data-variant", "ring");
  });

  it("pairs every tile size with its marker", () => {
    render(examples.find((example) => example.name === "Tile sizes")!.render());
    const table = screen.getByRole("table", { name: "IconTile sizes" });
    expect(within(table).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["sm", "md", "lg"]);
    for (const size of ["sm", "md", "lg"]) expect(within(table).getByRole("img", { name: `${size} tile` })).toHaveAttribute("data-size", size);
  });
});
