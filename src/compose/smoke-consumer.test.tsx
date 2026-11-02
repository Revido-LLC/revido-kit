// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Demo } from "../../smoke/shared/demo";

afterEach(cleanup);

describe("compose consumer smoke", () => {
  it("validates and renders portable Kit components with a visible invalid-node placeholder", () => {
    render(<Demo />);
    expect(screen.getByTestId("compose-validation")).toHaveTextContent("valid");
    const composed = screen.getByTestId("composed-page");
    expect(composed.querySelector('[data-slot="card"]')).toBeTruthy();
    expect(within(composed).getByText("Published composition")).toBeVisible();
    expect(within(composed).getByText("Ready")).toBeVisible();
    expect(within(composed).getByRole("button", { name: "Review composition" })).toBeVisible();
    expect(screen.getByTestId("invalid-composition")).toHaveTextContent(/Can't render MissingSmokeWidget/);
  });
});
