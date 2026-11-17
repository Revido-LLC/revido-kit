// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./launcher-button.examples";

afterEach(cleanup);

describe("LauncherButton examples", () => {
  it("previews one launcher", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelectorAll('[data-slot="launcher-button"]')).toHaveLength(1);
    expect(screen.getByRole("button", { name: /Ask Rev anything…/ })).toBeInTheDocument();
  });

  it("renders every example", () => {
    for (const example of examples) {
      const { container, unmount } = render(<>{example.render()}</>);
      expect(container.querySelector('[data-slot="launcher-button"]'), example.name).toBeInTheDocument();
      unmount();
    }
  });
});
