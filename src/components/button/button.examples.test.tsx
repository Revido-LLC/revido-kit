// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./button.examples";

afterEach(cleanup);

describe("Button examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(screen.getAllByRole("button")).toHaveLength(4);
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("data-variant", "primary");
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveAttribute("data-variant", "secondary");
    for (const button of screen.getAllByRole("button")) expect(button).toHaveAttribute("data-size", "xs");
    expect(container.querySelector('[data-slot="example-matrix"]')).toBeNull();
  });

  it("retains each variant and size as a working matrix cell", () => {
    render(<>{examples[0]!.render()}</>);
    const matrix = screen.getByRole("table", { name: "Button variants and sizes" });
    expect(within(matrix).getAllByRole("cell")).toHaveLength(28);
    for (const variant of ["primary", "secondary", "outline", "ghost", "quiet", "danger", "link"]) {
      const row = within(matrix).getByRole("rowheader", { name: new RegExp(`^${variant}$`, "i") }).parentElement!;
      const buttons = within(row).getAllByRole("button");
      expect(buttons).toHaveLength(4);
      for (const [index, size] of ["xs", "sm", "md", "lg"].entries()) {
        expect(buttons[index]).toHaveAttribute("data-variant", variant);
        expect(buttons[index]).toHaveAttribute("data-size", size);
      }
    }
    expect(within(matrix).getAllByRole("button", { name: "Delete" })).toHaveLength(4);
  });

  it("retains every icon variant and size in the accessible matrix", () => {
    render(<>{examples[4]!.render()}</>);
    const matrix = screen.getByRole("table", { name: "Icon button variants and sizes" });
    expect(within(matrix).getAllByRole("cell")).toHaveLength(16);
    expect(within(matrix).getAllByRole("button")).toHaveLength(16);
    fireEvent.click(within(matrix).getByRole("button", { name: "More (primary, icon-xs)" }));
    expect(within(matrix).getByRole("button", { name: "More (primary, icon-xs)" })).toHaveAttribute("data-size", "icon-xs");
  });

  it("keeps text sizes and action states in labelled comparisons", () => {
    render(examples.find((example) => example.name === "Sizes")!.render());
    const sizes = screen.getByRole("table", { name: "Button sizes" });
    expect(within(sizes).getAllByRole("button").map(button => button.getAttribute("data-size"))).toEqual(["xs", "sm", "md", "lg"]);
    expect(within(sizes).getByRole("columnheader", { name: "LG · 40 px" })).toBeInTheDocument();
    render(examples.find((example) => example.name === "States")!.render());
    const states = screen.getByRole("table", { name: "Button states" });
    expect(within(states).getAllByRole("cell")).toHaveLength(3);
    expect(within(states).getByRole("button", { name: "Saving" })).toBeDisabled();
    expect(within(states).getByRole("button", { name: "Disabled" })).toBeDisabled();
    expect(within(states).getByRole("link", { name: "As link" })).toHaveAttribute("href", "/design");
  });

  it("keeps pressed toggles interactive across their variants", () => {
    render(examples.find((example) => example.name === "Toggle (pressed)")!.render());
    const matrix = screen.getByRole("table", { name: "Button pressed variants" });
    const buttons = within(matrix).getAllByRole("button");
    expect(buttons).toHaveLength(3);
    for (const button of buttons) expect(button).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(buttons[0]!);
    for (const button of buttons) expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("shows a focusable disabled button that explains itself", () => {
    render(examples.find((example) => example.name === "Disabled with a reason")!.render());
    const button = screen.getByRole("button", { name: "Send reminder" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    expect(button).toHaveAccessibleDescription("You can send another reminder in 5 hours.");
  });

  it("shows full page navigation as plain anchors, one of them unreachable", () => {
    render(examples.find((example) => example.name === "Full page navigation")!.render());
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(links.every((link) => link.tagName === "A")).toBe(true);
    expect(links[0]).toHaveAttribute("href", "/design");
    expect(links[1]).toHaveAttribute("rel", "noopener noreferrer");
    expect(links[2]).not.toHaveAttribute("href");
  });
});
