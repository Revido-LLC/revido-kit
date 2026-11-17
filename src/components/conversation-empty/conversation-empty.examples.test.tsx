// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./conversation-empty.examples";

afterEach(cleanup);

describe("ConversationEmpty examples", () => {
  it("renders the preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="conversation-empty"]')).toBeInTheDocument();
  });

  it("renders the playground with default controls", () => {
    const defaults = Object.fromEntries(Object.entries(meta.controls!).map(([name, control]) => [name, control.default])) as Parameters<NonNullable<typeof meta.playground>>[0];
    const { container } = render(<>{meta.playground!(defaults, () => {})}</>);
    expect(container.querySelector('[data-slot="conversation-empty"]')).toBeInTheDocument();
  });

  it.each(examples)("renders $name", (example) => {
    const { container } = render(<>{example.render()}</>);
    expect(container.querySelector('[data-slot="conversation-empty"]')).toBeInTheDocument();
  });
});
