// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./attachment.examples";

afterEach(cleanup);
describe("Attachment examples", () => {
  it("renders the preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="attachment-chip"], [data-slot="attachment-card"]')).toBeInTheDocument();
  });
  it("renders the default playground", () => {
    const { container } = render(<>{meta.playground!({ status: meta.controls!.status.default }, () => {})}</>);
    expect(container.querySelector('[data-slot="attachment-chip"]')).toBeInTheDocument();
  });
  it.each(examples)("renders $name", (example) => {
    const { container } = render(<>{example.render()}</>);
    expect(container.querySelector('[data-slot="attachment-chip"], [data-slot="attachment-card"]')).toBeInTheDocument();
  });
});
