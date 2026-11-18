// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./pagination.examples";

afterEach(cleanup);

describe("Pagination preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toHaveAttribute("data-compact", "true");
    expect(container.querySelectorAll("button")).toHaveLength(2);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});

describe("Pagination preview interaction", () => {
  it("retains its normal interaction in the compact sample", () => {
    render(meta.preview!());
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByLabelText("Page 2 of 3")).toBeInTheDocument();
  });
});
