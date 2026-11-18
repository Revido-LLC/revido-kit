// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./attachment-preview.examples";

afterEach(cleanup);

describe("AttachmentPreview examples", () => {
  it("renders the preview and default playground", () => {
    const preview = render(<>{meta.preview!()}</>);
    expect(document.querySelector('[data-slot="attachment-preview"]')).toBeInTheDocument();
    preview.unmount();
    const playground = render(<>{meta.playground!({ kind: "error" }, () => {})}</>);
    expect(document.querySelector('[data-slot="attachment-preview"]')).toBeInTheDocument();
    playground.unmount();
  });
  it.each(examples)("renders $name", (example) => {
    render(<>{example.render()}</>);
    expect(document.querySelector('[data-slot="attachment-preview"]')).toBeInTheDocument();
  });
});
