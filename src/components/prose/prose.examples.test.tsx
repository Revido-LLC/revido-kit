// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./prose.examples";

afterEach(cleanup);

describe("Prose examples", () => {
  it("renders the preview and playground at default controls", () => {
    for (const view of [meta.preview!(), meta.playground!({ density: meta.controls!.density.default, measure: meta.controls!.measure.default }, () => {})]) {
      const { container, unmount } = render(<>{view}</>);
      expect(container.querySelector('[data-slot="prose"]')).toBeInTheDocument();
      unmount();
    }
  });

  it("renders every example", () => {
    for (const example of examples) {
      const { container, unmount } = render(<>{example.render()}</>);
      expect(container.querySelector('[data-slot="prose"]')).toBeInTheDocument();
      unmount();
    }
  });
});
