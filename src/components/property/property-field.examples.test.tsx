// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./property-field.examples";

afterEach(cleanup);

describe("PropertyField preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(container.querySelectorAll('[data-slot="property-field"]')).toHaveLength(1);
    const surface = container.querySelector('[data-slot="property-field"]')!.parentElement;
    expect(surface).toHaveClass("w-full", "max-w-(--size-step-72)");
    expect(surface).not.toHaveClass("w-(--size-step-72)");
    expect(screen.getByRole("textbox", { name: "Estimate" })).toHaveValue("3.5");
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});
