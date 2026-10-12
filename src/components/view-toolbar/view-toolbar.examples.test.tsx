// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./view-toolbar.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    expect(screen.getByRole("group", { name: "Task filters" })).toHaveClass("flex-nowrap");
    const input = screen.getByRole("searchbox", { name: "Search tasks" });
    fireEvent.change(input, { target: { value: "invoice" } });
    expect(input).toHaveValue("invoice");
    expect(screen.getByRole("button", { name: /Filter/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Display/ })).toBeInTheDocument();
  });
});
