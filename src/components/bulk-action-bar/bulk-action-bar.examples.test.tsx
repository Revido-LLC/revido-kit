// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./bulk-action-bar.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a preview with a live selection", () => {
    render(meta.preview!());
    expect(screen.getByRole("status")).toHaveTextContent("2 selected");
  });
});
