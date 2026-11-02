// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./stacked-bar-chart.examples";

afterEach(cleanup);

describe("StackedBarChart examples", () => {
  it("declares the component contract", () => {
    expect(meta.component).toBe("StackedBarChart");
    expect(meta.category).toBe("data-display");
    expect(examples.length).toBeGreaterThan(0);
  });
});

describe("StackedBarChart orientation matrix", () => {
  it("renders the orientations example", () => {
    const orientations = examples.find((example) => example.name === "Orientations");
    expect(orientations).toBeDefined();
    render(<>{orientations!.render()}</>);
    expect(
      screen.getByRole("table", { name: "StackedBarChart orientations" }),
    ).toBeInTheDocument();
  });
});
