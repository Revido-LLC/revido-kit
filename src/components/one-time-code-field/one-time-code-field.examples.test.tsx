// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./one-time-code-field.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    render(meta.preview!());
    expect(screen.getByRole("group", { name: "Verification code" })).toBeInTheDocument();
    expect(screen.getAllByRole("textbox").map((box) => (box as HTMLInputElement).value).join("")).toBe("482");
  });

  it("drives length, grouping and state from the playground controls", () => {
    render(meta.playground!({ size: "lg", length: 4, groupSize: "2", disabled: true, invalid: true }, () => {}));
    const group = screen.getByRole("group", { name: "Code" });
    expect(within(group).getAllByRole("textbox")).toHaveLength(4);
    expect(group.children).toHaveLength(2);
    expect(within(group).getAllByRole("textbox")[0]).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("Enter the code from your app.");
  });

  it("keeps the size comparison in an accessible matrix", () => {
    render(examples.find(({ name }) => name === "Sizes")!.render());
    const matrix = screen.getByRole("table", { name: "OneTimeCodeField sizes" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["sm", "md", "lg"]);
    expect(within(matrix).getAllByRole("group")).toHaveLength(3);
  });

  it("verifies the two-factor example on completion", () => {
    render(examples.find(({ name }) => name === "Two-factor sign-in")!.render());
    const first = screen.getByRole("textbox", { name: "Digit 1 of 6" });
    fireEvent.paste(first, { clipboardData: { getData: () => "111111" } });
    expect(screen.getByRole("alert")).toHaveTextContent("That code didn't work.");
    fireEvent.paste(first, { clipboardData: { getData: () => "123456" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByText("Verified")).toBeInTheDocument();
  });
});
