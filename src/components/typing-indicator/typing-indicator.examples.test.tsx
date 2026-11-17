// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./typing-indicator.examples";

afterEach(cleanup);

describe("TypingIndicator examples", () => {
  it("renders its preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="typing-indicator"]')).toBeInTheDocument();
  });

  it("renders its playground with default controls", () => {
    const { container } = render(<>{meta.playground!({ label: meta.controls!.label.default }, () => {})}</>);
    expect(container.querySelector('[data-slot="typing-indicator"]')).toBeInTheDocument();
  });

  for (const example of examples) {
    it(`renders ${example.name}`, () => {
      const { container } = render(<>{example.render()}</>);
      expect(container.querySelector('[data-slot="typing-indicator"]')).toBeInTheDocument();
    });
  }
});
