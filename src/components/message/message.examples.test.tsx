// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./message.examples";

afterEach(cleanup);

describe("Message examples", () => {
  it("lists the copy action and demonstrates it alongside a custom action", () => {
    expect(meta.subcomponents).toContain("MessageCopyButton");
    const copyExample = examples.find((example) => example.name === "Copy a reply")!;
    const { container } = render(<>{copyExample.render()}</>);
    expect(container.querySelector('[data-slot="message-copy-button"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="message-actions"]')).toContainElement(container.querySelector('[data-slot="message-copy-button"]'));
  });

  it("demonstrates editing a user message in place", () => {
    expect(meta.subcomponents).toContain("MessageEditButton");
    const example = examples.find((entry) => entry.name === "User message being edited")!;
    const { container } = render(<>{example.render()}</>);
    expect(container.querySelector('[data-slot="message"]')).toHaveAttribute("data-editing", "true");
    expect(container.querySelector('[data-slot="message-editor"] [role="textbox"]')).toBeInTheDocument();
  });

  it("renders its preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="message"]')).toBeInTheDocument();
  });

  it("renders its playground with default controls", () => {
    const values = Object.fromEntries(Object.entries(meta.controls!).map(([key, control]) => [key, control.default]));
    const { container } = render(<>{meta.playground!(values as never, () => {})}</>);
    expect(container.querySelector('[data-slot="message"]')).toBeInTheDocument();
  });

  for (const example of examples) {
    it(`renders ${example.name}`, () => {
      const { container } = render(<>{example.render()}</>);
      expect(container.querySelector('[data-slot="message"]')).toBeInTheDocument();
    });
  }
});
