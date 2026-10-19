// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./empty-state.examples";

afterEach(cleanup);

describe("EmptyState examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="empty-state"]')).toHaveClass("flex-col", "text-center", "py-4");
    expect(screen.getByRole("heading", { name: "No projects" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New" })).toBeInTheDocument();
    expect(screen.queryByText("Start a project to organise modules, features and tasks.")).not.toBeInTheDocument();
  });
});
