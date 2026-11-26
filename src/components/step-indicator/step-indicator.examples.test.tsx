// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./step-indicator.examples";

afterEach(cleanup);

describe("StepIndicator examples", () => {
  it("renders the preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="step-indicator"]')).toBeInTheDocument();
  });

  it("renders the playground with default controls", () => {
    const { container } = render(<>{meta.playground!({ currentStep: meta.controls!.currentStep.default }, () => {})}</>);
    expect(container.querySelector('[data-slot="step-indicator"]')).toBeInTheDocument();
  });

  it.each(examples)("renders $name", (example) => {
    const { container } = render(<>{example.render()}</>);
    expect(container.querySelector('[data-slot="step-indicator"]')).toBeInTheDocument();
  });
});
