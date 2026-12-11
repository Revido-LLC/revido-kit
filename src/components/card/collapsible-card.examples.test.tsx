// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./collapsible-card.examples";

afterEach(cleanup);

describe("CollapsibleCard examples", () => {
  it("declares the component contract", () => {
    expect(meta.component).toBe("CollapsibleCard");
    expect(meta.category).toBe("layout");
    expect(examples.length).toBeGreaterThan(0);
  });

  it("renders the gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="collapsible-card"]')).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /details/i })).toBeInTheDocument();
  });
});
