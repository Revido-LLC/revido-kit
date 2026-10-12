// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples } from "./inline-add-row.examples";

afterEach(cleanup);

describe("InlineAddRow examples", () => {
  it("creates records in the working example and keeps the editor open", async () => {
    render(<>{examples[0]!.render()}</>);
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "A real example task" } });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    await waitFor(() => expect(screen.getByText("A real example task")).toBeInTheDocument());
    expect(screen.getByRole("textbox")).toHaveValue("");
  });
  it("demonstrates retained failed drafts", async () => {
    render(<>{examples[1]!.render()}</>);
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Keep me" } });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Could not create the task"));
    expect(screen.getByRole("textbox")).toHaveValue("Keep me");
  });
});
