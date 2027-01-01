// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./calendar.examples";

afterEach(cleanup);

describe("Calendar examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(screen.getAllByRole("grid")).toHaveLength(1);
    expect(screen.getByRole("button", { name: /^Choose month, October \d{4}$/ })).toBeInTheDocument();
    expect(container.querySelector('[data-slot="calendar-summary"]')).toBeNull();
    expect(container.querySelector('[data-slot="calendar-presets"]')).toBeNull();
  });
});
