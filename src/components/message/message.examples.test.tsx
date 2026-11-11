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

  it("renders its preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="message"]')).toBeInTheDocument();
  });

  it("renders its playground with default controls", () => {
    const { container } = render(<>{meta.playground!({ from: meta.controls!.from.default, status: meta.controls!.status.default }, () => {})}</>);
    expect(container.querySelector('[data-slot="message"]')).toBeInTheDocument();
  });

  for (const example of examples) {
    it(`renders ${example.name}`, () => {
      const { container } = render(<>{example.render()}</>);
      expect(container.querySelector('[data-slot="message"]')).toBeInTheDocument();
    });
  }
});
