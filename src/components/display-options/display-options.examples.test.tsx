// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./display-options.examples";

afterEach(cleanup);

describe("DisplayOptions examples", () => {
  it("provides a compact, focused gallery preview", () => {
    render(<>{meta.preview!()}</>);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    const trigger = screen.getByRole("button", { name: "Display" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("DisplayOptions state matrix", () => {
  it("identifies the default and customised view beside working controls", () => {
    const { container } = render(examples.find(({ name }) => name === "Default vs customised")!.render());
    const matrix = screen.getByRole("table", { name: "DisplayOptions states" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["Default", "Customised"]);
    expect(within(matrix).getByRole("button", { name: "Display" })).not.toHaveAttribute("data-active");
    const changed = within(matrix).getByRole("button", { name: "Display, customised" });
    expect(changed).toHaveAttribute("data-active", "true");
    fireEvent.click(changed);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(container.querySelector(".flex-wrap")).toBeNull();
  });
});
