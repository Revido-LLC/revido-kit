// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./meter.examples";

afterEach(cleanup);
describe("Meter examples", () => {
  it("documents the adopted component and required states", () => {
    expect(meta.status).toBe("stable");
    expect(examples.map((example) => example.name)).toEqual(["Single and stacked", "With legend", "Sizes", "Empty", "Overflow guard"]);
    render(meta.preview!());
    expect(screen.getByRole("progressbar", { name: "Features" })).toHaveAttribute("aria-valuemax", "26");
  });
  it.each(["Single and stacked", "With legend", "Sizes", "Empty", "Overflow guard"])("renders %s", (name) => {
    render(examples.find((example) => example.name === name)!.render());
    expect(screen.getAllByRole("progressbar").length).toBeGreaterThan(0);
    if (name === "Overflow guard") expect(screen.getByText(/rejected/i)).toBeInTheDocument();
  });
});
