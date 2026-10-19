// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./radio-group.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.getByRole("radio", { name: "Hourly" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "Fixed price" }));
    expect(screen.getByRole("radio", { name: "Fixed price" })).toBeChecked();
  });
});
