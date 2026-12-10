// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./tag-field.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("shows the preview with its tags", () => {
    render(meta.preview!());
    expect(screen.getByRole("button", { name: "Remove roses" })).toBeInTheDocument();
  });

  it.each(examples)("renders $name", (example) => {
    render(<>{example.render()}</>);
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });
});
