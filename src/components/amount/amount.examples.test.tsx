// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples } from "./amount.examples";

afterEach(cleanup);

describe("Amount examples", () => {
  it("publishes the four documented examples", () => {
    expect(examples.map(({ name }) => name)).toEqual([
      "Signs and tones",
      "Money, percent and units",
      "In a stat and a table cell",
      "Missing value",
    ]);
  });

  it("renders every example without app context", () => {
    for (const example of examples) {
      expect(() => render(<>{example.render()}</>), example.name).not.toThrow();
      cleanup();
    }
  });
});
