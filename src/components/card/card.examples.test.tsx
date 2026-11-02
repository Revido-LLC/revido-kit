// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./card.examples";

afterEach(cleanup);

describe("Card examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelectorAll('[data-slot="card"]')).toHaveLength(1);
    expect(container.querySelector('[data-slot="card"]')).toHaveClass("w-full", "rounded-card");
    expect(screen.getByText("Pipeline")).toBeInTheDocument();
    expect(screen.getByText("€48,000")).toBeInTheDocument();
  });
});
