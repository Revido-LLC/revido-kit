// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./color-picker.examples";

afterEach(cleanup);

describe("ColorPicker examples", () => {
  it("provides a compact, focused gallery preview", () => {
    render(<>{meta.preview!()}</>);
    expect(screen.getByRole("button", { name: "Brand color" })).toBeInTheDocument();
    expect(screen.getByText("#4460E6")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
