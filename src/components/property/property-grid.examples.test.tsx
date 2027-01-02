// @vitest-environment jsdom

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./property-grid.examples";

afterEach(cleanup);

describe("PropertyGrid preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(container.querySelector('[data-slot="property-grid"]')!.className).toContain("grid-cols-[repeat(auto-fill,");
    expect(container.querySelectorAll('[data-slot="property-field"]')).toHaveLength(2);
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });

  it("stacks labels over both controls in the narrow two-column preview", () => {
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    const fields = container.querySelectorAll('[data-slot="property-field"]');
    for (const field of fields) expect(field).toHaveAttribute("data-layout", "stacked");
    expect(container.querySelector('input[aria-label="Estimate"]')).toHaveValue("3.5");
    expect(container.querySelector('input[aria-label="Actual"]')).toHaveValue("2.5");
  });
});
