// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./slider.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    expect(screen.getAllByRole("slider")).toHaveLength(1);
    const slider = screen.getByRole("slider", { name: "Zoom" });
    expect(slider).toHaveValue("60");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider).toHaveValue("61");
  });
});
