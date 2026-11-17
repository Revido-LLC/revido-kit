// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./list-view.examples";

afterEach(cleanup);

describe("ListView preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(screen.getByRole("grid", { name: "Tasks" })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="list-row"]')).toHaveLength(1);
    expect(screen.getByText("Client portal")).toBeInTheDocument();
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});

describe("ListView preview interaction", () => {
  it("retains its normal interaction in the compact sample", () => {
    render(meta.preview!());
    const row = screen.getByRole("row", { name: /Client portal/ });
    fireEvent.click(row);
    expect(row).toHaveAttribute("aria-selected", "true");
  });
});
