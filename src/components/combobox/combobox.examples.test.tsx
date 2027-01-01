// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./combobox.examples";

afterEach(cleanup);

describe("ComboBox examples", () => {
  it("provides a compact, focused gallery preview", () => {
    render(<>{meta.preview!()}</>);
    const input = screen.getByRole("combobox", { name: "Client" });
    expect(input).toHaveAttribute("placeholder", "Search clients");
    expect(input.closest('[data-slot="combobox"]')).toHaveClass("w-full");
    fireEvent.change(input, { target: { value: "zzzz" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.queryByRole("option", { name: "Willow Clinic Amsterdam" })).not.toBeInTheDocument();
  });
});
