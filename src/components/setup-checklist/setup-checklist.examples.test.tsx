// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./setup-checklist.examples";

afterEach(cleanup);

describe("SetupChecklist examples", () => {
  it("declares the component contract", () => {
    expect(meta.component).toBe("SetupChecklist");
    expect(meta.category).toBe("feedback");
    expect(examples.length).toBeGreaterThan(0);
  });

  it("renders the gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="setup-checklist"]')).toBeInTheDocument();
    expect(screen.getByText("Billing setup")).toBeInTheDocument();
  });
});
