// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./field.examples";

afterEach(cleanup);

describe("FieldLabel examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(screen.getByRole("textbox", { name: "Reference" })).toHaveValue("INV-26");
    expect(container.querySelector('[data-slot="field-label"]')).toHaveClass("shrink-0");
    expect(container.querySelector('[data-slot="field-description"]')).toBeNull();
    expect(container.querySelector('[data-slot="field-error"]')).toBeNull();
  });
});
