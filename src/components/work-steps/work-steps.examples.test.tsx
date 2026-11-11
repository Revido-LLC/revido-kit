// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./work-steps.examples";

afterEach(cleanup);

describe("WorkSteps examples", () => {
  it("renders the preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="work-steps"]')).toBeInTheDocument();
  });

  it("renders the playground with default controls", () => {
    const { container } = render(<>{meta.playground!({ state: meta.controls!.state.default, defaultOpen: meta.controls!.defaultOpen.default }, () => {})}</>);
    expect(container.querySelector('[data-slot="work-steps"]')).toBeInTheDocument();
  });

  it.each(examples)("renders $name", (example) => {
    const { container } = render(<>{example.render()}</>);
    expect(container.querySelector('[data-slot="work-steps"]')).toBeInTheDocument();
  });
});
