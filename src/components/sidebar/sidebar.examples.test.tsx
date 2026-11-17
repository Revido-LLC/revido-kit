// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./sidebar.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    expect(screen.getByRole("complementary", { name: "Preview navigation" })).toHaveClass("max-md:block");
    expect(screen.getByRole("complementary", { name: "Preview navigation" })).not.toHaveClass("w-full");
    expect(screen.getAllByRole("button")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Inbox" }));
    expect(screen.getByRole("button", { name: "Inbox" })).toHaveAttribute("aria-current", "page");
  });
});
