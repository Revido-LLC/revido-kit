// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./breadcrumbs.examples";

afterEach(cleanup);

describe("Breadcrumbs examples", () => {
  it("provides a compact, focused gallery preview", () => {
    render(<>{meta.preview!()}</>);
    expect(screen.getByRole("navigation", { name: "Breadcrumbs" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Willow" })).toHaveAttribute("href", "/projects/willow");
    expect(screen.getByText("REV-8").closest("[aria-current]")).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
