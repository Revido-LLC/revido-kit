// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples } from "./breakdown.examples";

afterEach(cleanup);

describe("Breakdown examples", () => {
  it("publishes the four documented examples", () => {
    expect(examples.map(({ name }) => name)).toEqual([
      "Operators and result",
      "Multiplication chain with subtotals",
      "Nested and muted lines",
      "Compact",
    ]);
  });

  it("renders every example without app context", () => {
    for (const example of examples) {
      expect(() => render(<>{example.render()}</>), example.name).not.toThrow();
      cleanup();
    }
  });
});
