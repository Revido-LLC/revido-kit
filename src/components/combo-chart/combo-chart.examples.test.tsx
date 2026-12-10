// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./combo-chart.examples";

afterEach(cleanup);

describe("ComboChart examples", () => {
  it("declares the component contract", () => {
    expect(meta.component).toBe("ComboChart");
    expect(meta.category).toBe("data-display");
    expect(examples.length).toBeGreaterThan(0);
  });

  it("renders the gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="combo-chart"]')).toBeInTheDocument();
    expect(screen.getByRole("img")).toBeInTheDocument();
  });
});
