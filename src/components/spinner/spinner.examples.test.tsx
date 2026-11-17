// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./spinner.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    const { container } = render(meta.preview!());
    expect(screen.getByRole("status", { name: "Syncing" })).toHaveTextContent("Syncing…");
    expect(container.querySelectorAll('[data-slot="spinner"]')).toHaveLength(1);
    expect(container.querySelector('[data-slot="spinner"]')).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps the full comparison in an accessible matrix", () => {
    render(examples.find((example) => example.name === "Sizes")!.render());
    const matrix = screen.getByRole("table", { name: "Spinner sizes" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["sm", "md", "lg"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(3);
    expect(within(matrix).getByRole("status", { name: "Loading sm" }).firstElementChild).toHaveClass("size-(--size-step-3-5)");
    expect(within(matrix).getByRole("status", { name: "Loading lg" }).firstElementChild).toHaveClass("size-(--size-step-6)");
  });
});
