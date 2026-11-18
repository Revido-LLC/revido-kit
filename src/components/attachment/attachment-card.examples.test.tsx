// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./attachment-card.examples";

afterEach(cleanup);

describe("AttachmentCard examples", () => {
  it("renders its preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="attachment-card"]')).toBeInTheDocument();
  });

  it("renders its playground with default controls", () => {
    const { container } = render(<>{meta.playground!({ kind: meta.controls!.kind.default }, () => {})}</>);
    expect(container.querySelector('[data-slot="attachment-card"]')).toBeInTheDocument();
  });

  for (const example of examples) {
    it(`renders ${example.name}`, () => {
      const { container } = render(<>{example.render()}</>);
      expect(container.querySelector('[data-slot="attachment-card"]')).toBeInTheDocument();
    });
  }
});
