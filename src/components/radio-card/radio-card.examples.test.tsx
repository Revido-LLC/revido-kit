// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./radio-card.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a preview where the choice can change", () => {
    render(meta.preview!());
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByRole("radio", { name: /DPD Classic/ })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: /Collect yourself/ }));
    expect(screen.getByRole("radio", { name: /Collect yourself/ })).toBeChecked();
  });
});
