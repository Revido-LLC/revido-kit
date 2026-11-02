// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./toast.examples";
import { Toaster } from "./toast";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", async () => {
    render(<>{meta.preview!()}<Toaster id="app-toast" /></>);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Show toast" }));
    expect(await screen.findByText("Project saved")).toBeInTheDocument();
    expect(screen.getAllByText("Project saved")).toHaveLength(1);
    expect(document.querySelectorAll('[data-sonner-toaster]')).toHaveLength(1);
  });
});

describe("Toaster kind matrix", () => {
  it("labels every demonstrated kind and shows the chosen notification", async () => {
    const { container } = render(examples.find(({ name }) => name === "Kinds")!.render());
    const matrix = screen.getByRole("table", { name: "Toaster kinds" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["Message", "Success", "Error"]);
    fireEvent.click(within(within(matrix).getAllByRole("row")[2]!).getByRole("button"));
    expect(await screen.findByText("Proposal sent")).toBeInTheDocument();
    expect(screen.getAllByText("Proposal sent")).toHaveLength(1);
    expect(container.querySelector(".flex-wrap")).toBeNull();
  });
});
