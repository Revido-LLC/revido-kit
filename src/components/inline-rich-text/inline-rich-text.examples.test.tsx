// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./inline-rich-text.examples";

afterEach(cleanup);

describe("InlineRichText examples", () => {
  it("renders the preview and playground at default controls", () => {
    for (const view of [meta.preview!(), meta.playground!({ text: "[D-1](https://x.test/dash/deals/D-1) is **on_track**", linkVariant: "default" }, () => {})]) {
      const { container, unmount } = render(<>{view}</>);
      expect(container.querySelector('[data-slot="link"]')).toBeInTheDocument();
      expect(container.querySelector("strong")).toHaveTextContent("on_track");
      unmount();
    }
  });

  it("renders every example without app context", () => {
    for (const example of examples) {
      const { container, unmount } = render(<>{example.render()}</>);
      if (example.name === "Kept literal") {
        expect(container).toHaveTextContent("<b>html</b>");
        expect(container.querySelector("b, a, strong")).toBeNull();
      } else {
        expect(container.querySelector('[data-slot="link"]')).toBeInTheDocument();
      }
      unmount();
    }
    expect(screen.queryByRole("link")).toBeNull();
  });
});
