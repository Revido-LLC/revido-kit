// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./field.examples";

afterEach(cleanup);

describe("FieldLabel examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(screen.getByRole("textbox", { name: "Reference" })).toHaveValue("INV-26");
    expect(container.querySelector('[data-slot="field-label"]')).toHaveClass("shrink-0");
    expect(container.querySelector('[data-slot="field-description"]')).toBeNull();
    expect(container.querySelector('[data-slot="field-error"]')).toBeNull();
  });

  it("shows no React Aria TextField, which shares its name with the Kit's and is used in another way", () => {
    for (const example of examples) expect(example.code, example.name).not.toMatch(/<TextField className=\{fieldStyles/);
    for (const name of ["Help text", "Field anatomy"]) {
      const { container, unmount } = render(<>{examples.find((example) => example.name === name)!.render()}</>);
      const input = screen.getByRole("textbox", { name: name === "Help text" ? "Invoice reference" : "Brand color" });
      expect(input).toHaveAccessibleDescription(/Shown on/);
      expect(container.querySelector('[data-slot="field-label"]')).not.toBeNull();
      unmount();
    }
  });
});
