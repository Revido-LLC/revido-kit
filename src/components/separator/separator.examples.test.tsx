// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./separator.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
    expect(screen.getByText("Filter")).toBeInTheDocument();
    expect(screen.getByText("Display")).toBeInTheDocument();
  });
});
