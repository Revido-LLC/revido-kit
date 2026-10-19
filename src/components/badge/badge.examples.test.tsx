// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./badge.examples";

afterEach(cleanup);

describe("Badge examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelectorAll('[data-slot="badge"]')).toHaveLength(4);
    expect(screen.getByText("Paid")).toHaveAttribute("data-tone", "success");
    expect(screen.getByText("Draft")).toHaveClass("h-5", "text-2xs");
    expect(container.querySelector('[data-slot="example-matrix"]')).toBeNull();
  });

  it("retains every tone, variant and icon size in accessible matrices", () => {
    render(<>{examples[0]!.render()}{examples[2]!.render()}</>);
    const tones = screen.getByRole("table", { name: "Badge tones and variants" });
    const icons = screen.getByRole("table", { name: "Badge tones with icons" });
    expect(within(tones).getAllByRole("cell")).toHaveLength(18);
    expect(within(icons).getAllByRole("cell")).toHaveLength(12);
    expect(within(tones).getAllByText("Danger")).toHaveLength(3);
    expect(within(icons).getAllByText("Success")).toHaveLength(2);
    const sizes = screen.getByRole("table", { name: "Badge icon sizes" });
    expect(within(sizes).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["sm", "md"]);
    expect(within(sizes).getAllByRole("cell")).toHaveLength(2);
    expect(within(sizes).getByText("Small").querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("aligns both badge sizes with their labels", () => {
    render(examples.find((example) => example.name === "Sizes")!.render());
    const matrix = screen.getByRole("table", { name: "Badge sizes" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["sm", "md"]);
    expect(within(matrix).getByText("Small")).toHaveClass("h-5", "text-2xs");
    expect(within(matrix).getByText("Medium")).toHaveClass("h-6", "text-xs");
  });
});
