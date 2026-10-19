// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { STATUS_CATEGORIES, StatusIcon, StatusLabel } from "./status-icon";

afterEach(cleanup);

describe("StatusIcon", () => {
  it("draws a glyph for every category", () => {
    for (const category of STATUS_CATEGORIES) {
      const { container, unmount } = render(<StatusIcon category={category} />);
      const svg = container.querySelector("svg")!;
      expect(svg.getAttribute("data-category")).toBe(category);
      expect(svg.children.length).toBeGreaterThan(0);
      unmount();
    }
  });

  it("is decorative without a label and an image with one", () => {
    const { container } = render(<StatusIcon category="todo" />);
    expect(container.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    render(<StatusIcon category="blocked" label="Blocked" />);
    expect(screen.getByRole("img", { name: "Blocked" })).toBeTruthy();
  });

  it("uses the category token colour by default and a custom colour when given", () => {
    const { container, rerender } = render(<StatusIcon category="in-progress" />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("class")).toContain("text-warning");
    rerender(<StatusIcon category="in-progress" color="var(--info)" />);
    expect(svg.getAttribute("class")).not.toContain("text-warning");
    expect(svg.style.color).toBe("var(--info)");
  });

  it("sizes the svg", () => {
    const { container } = render(<StatusIcon category="done" size={20} />);
    expect(container.querySelector("svg")!.getAttribute("width")).toBe("20");
  });

  it("gives each filled glyph its own mask id", () => {
    const { container } = render(
      <>
        <StatusIcon category="done" />
        <StatusIcon category="cancelled" />
      </>,
    );
    const ids = [...container.querySelectorAll("mask")].map((m) => m.id);
    expect(new Set(ids).size).toBe(2);
  });
});

describe("StatusLabel", () => {
  it("renders the icon decoratively next to the status name", () => {
    render(<StatusLabel category="in-review">In review</StatusLabel>);
    const label = screen.getByText("In review").closest('[data-slot="status-label"]')!;
    expect(label.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
  });
});
