// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./context-meter.examples";

afterEach(cleanup);
describe("ContextMeter examples", () => {
  it("renders preview, playground and every example", () => {
    const values = Object.fromEntries(Object.entries(meta.controls!).map(([key, control]) => [key, control.default]));
    for (const renderExample of [meta.preview!, () => meta.playground!(values as never, () => {}), ...examples.map((example) => example.render)]) {
      const { container } = render(renderExample());
      expect(container.querySelector('[data-slot="context-meter"]')).toBeInTheDocument();
      cleanup();
    }
  });
});
