// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./skeleton.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    const { container } = render(meta.preview!());
    expect(screen.getByRole("status", { name: "Loading task" })).toHaveClass("w-full");
    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(3);
    expect(container.querySelector('[data-slot="skeleton"]')).toHaveClass("rounded-pill");
  });
});
