// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./stat-card.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    const { container } = render(meta.preview!());
    expect(screen.getByText("Receivables")).toBeInTheDocument();
    expect(screen.getByText("$73.5k")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "View outstanding" })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="stat-card"]')).toHaveLength(1);
    expect(container.querySelector('[data-slot="stat-card"]')).toHaveClass("w-full", "rounded-card");
  });
});
