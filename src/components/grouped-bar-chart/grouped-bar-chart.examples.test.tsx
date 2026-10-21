// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./grouped-bar-chart.examples";

afterEach(cleanup);

describe("GroupedBarChart examples", () => {
  it("declares the component contract", () => {
    expect(meta.component).toBe("GroupedBarChart");
    expect(meta.category).toBe("data-display");
    expect(examples.length).toBeGreaterThan(0);
  });
});

describe("GroupedBarChart orientation matrix", () => {
  it("renders the orientations example", () => {
    const orientations = examples.find((example) => example.name === "Orientations");
    expect(orientations).toBeDefined();
    render(<>{orientations!.render()}</>);
    expect(
      screen.getByRole("table", { name: "GroupedBarChart orientations" }),
    ).toBeInTheDocument();
  });
});
