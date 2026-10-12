// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./switch.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    const toggle = screen.getByRole("switch", { name: "Email notifications" });
    expect(toggle).toBeChecked();
    fireEvent.click(toggle);
    expect(toggle).not.toBeChecked();
  });

  it("keeps the full comparison in an accessible matrix", () => {
    render(examples.find((example) => example.name === "States")!.render());
    const matrix = screen.getByRole("table", { name: "Switch states" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["Off", "On", "Disabled", "Disabled on"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(4);
    const disabled = within(matrix).getByRole("switch", { name: "Disabled" });
    expect(disabled).toBeDisabled();
    // Native activation honors disabled; synthetic dispatch bypasses that browser rule.
    disabled.click();
    expect(disabled).not.toBeChecked();
    expect(within(matrix).getByRole("switch", { name: "Disabled on" })).toBeChecked();
  });
});
