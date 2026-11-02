// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./avatar.examples";

afterEach(cleanup);

describe("Avatar examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelectorAll('[data-slot="avatar"]')).toHaveLength(4);
    expect(container.querySelector('[data-slot="example-matrix"]')).toBeNull();
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Acme Corp" })).toBeInTheDocument();
  });

  it("retains every shape and size in an accessible matrix", () => {
    render(<>{examples[0]!.render()}</>);
    const matrix = screen.getByRole("table", { name: "Avatar sizes and shapes" });
    expect(within(matrix).getAllByRole("rowheader")).toHaveLength(2);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(10);
    expect(within(matrix).getAllByRole("img", { name: "Ada Lovelace" })).toHaveLength(5);
    expect(within(matrix).getAllByRole("img", { name: "Acme Corp" })).toHaveLength(5);
  });
});
