// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./badge.examples";

afterEach(cleanup);

describe("Badge examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelectorAll('[data-slot="badge"]')).toHaveLength(4);
    expect(screen.getByText("Paid")).toHaveAttribute("data-tone", "success");
    expect(screen.getByText("Draft")).toHaveClass("h-(--size-step-5)", "text-2xs");
    expect(container.querySelector('[data-slot="example-matrix"]')).toBeNull();
  });

  it("retains every tone, variant and icon size in accessible matrices", () => {
    render(<>{examples[0]!.render()}{examples[2]!.render()}</>);
    const tones = screen.getByRole("table", { name: "Badge tones and variants" });
    const icons = screen.getByRole("table", { name: "Badge tones with icons" });
    expect(within(tones).getAllByRole("cell")).toHaveLength(18);
    expect(within(icons).getAllByRole("cell")).toHaveLength(12);
    expect(within(tones).getAllByText("Danger")).toHaveLength(3);
    expect(within(icons).getAllByText("Success")).toHaveLength(2);
    const sizes = screen.getByRole("table", { name: "Badge icon sizes" });
    expect(within(sizes).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["sm", "md"]);
    expect(within(sizes).getAllByRole("cell")).toHaveLength(2);
    expect(within(sizes).getByText("Small").querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("shows the four category tones as kinds, with an icon so colour is not the only signal", () => {
    render(examples.find((example) => example.name === "Category tones")!.render());
    const matrix = screen.getByRole("table", { name: "Badge category tones" });
    expect(within(matrix).getAllByRole("cell")).toHaveLength(12);
    expect(within(matrix).getAllByText("Home delivery")).toHaveLength(3);
    expect(within(matrix).getAllByText("Home delivery")[0]).toHaveAttribute("data-tone", "category-1");
    expect(within(matrix).getAllByText("Signature")[0]!.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("aligns both badge sizes with their labels", () => {
    render(examples.find((example) => example.name === "Sizes")!.render());
    const matrix = screen.getByRole("table", { name: "Badge sizes" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["sm", "md"]);
    expect(within(matrix).getByText("Small")).toHaveClass("h-(--size-step-5)", "text-2xs");
    expect(within(matrix).getByText("Medium")).toHaveClass("h-(--size-step-6)", "text-xs");
  });

  it("documents overlapping counts with accessible labels and opaque soft surfaces", () => {
    render(examples.find((example) => example.name === "Notification counts")!.render());
    for (const [name, tone] of [["Notifications (62 unread)", "primary"], ["Notifications (99+ unread, critical)", "danger"]]) {
      const button = screen.getByRole("button", { name });
      const badge = button.querySelector('[data-slot="badge"]');
      expect(badge).toHaveClass(`bg-badge-${tone}`);
      expect(badge).toHaveAttribute("aria-hidden", "true");
      expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    }
  });
});
