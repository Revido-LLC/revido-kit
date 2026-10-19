// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { interpolate, wcagContrast } from "culori";
import { resolver } from "../../tokens/contrast";
import { revidoTheme } from "../../tokens/theme";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { STATUS_CATEGORIES, StatusIcon, StatusLabel } from "./status-icon";

afterEach(cleanup);

describe("StatusIcon", () => {
  it("keeps every ERP workflow glyph above AA non-text contrast on light and dark popovers", () => {
    const css = readFileSync("../../apps/web/src/styles/app-tokens.css", "utf8");
    const hues = [...css.matchAll(/--status-[a-z-]+:\s*(#[a-f0-9]+);/g)].map((match) => match[1]!);
    expect(hues).toHaveLength(15);
    for (const mode of ["light", "dark"] as const) {
      const { solid } = resolver(revidoTheme, mode);
      for (const hue of hues) {
        const ink = interpolate([hue, solid("foreground")], "oklab")(0.5);
        expect(wcagContrast(ink, solid("background-raised")), `${mode}: ${hue}`).toBeGreaterThanOrEqual(3);
      }
    }
    const { container } = render(<StatusIcon category="in-progress" color="var(--warning)" />);
    expect(container.querySelector("circle")).toHaveAttribute("stroke", "color-mix(in oklab, currentColor 50%, var(--foreground))");
  });

  it.each([0.25, 0.5, 0.75])("draws a %s filled progress disc", (progress) => {
    const { container } = render(<StatusIcon category="in-progress" progress={progress} />);
    const svg = container.querySelector("svg")!;
    expect(svg.style.getPropertyValue("--status-progress")).toBe(String(progress));
    const disc = svg.querySelector('[data-slot="status-progress"]')!;
    expect(disc).toHaveAttribute("pathLength", "1");
    expect(disc).toHaveAttribute("stroke-dasharray", "var(--status-progress, 0.5) 1");
  });

  it("clamps progress and leaves terminal glyphs independent of progress", () => {
    const { container, rerender } = render(<StatusIcon category="in-review" progress={2} />);
    expect(container.querySelector("svg")!.style.getPropertyValue("--status-progress")).toBe("1");
    rerender(<StatusIcon category="done" progress={0.25} />);
    expect(container.querySelector('[data-slot="status-progress"]')).toBeNull();
    expect(container.querySelector("mask path")).toHaveAttribute("d", "M4.25 7.25 L6.1 9.1 L9.75 5.1");
  });

  it("distinguishes a blocked stop bar from a cancelled cross", () => {
    const { container, rerender } = render(<StatusIcon category="blocked" />);
    expect(container.querySelector("path")).toHaveAttribute("d", "M4 7 H10");
    rerender(<StatusIcon category="cancelled" />);
    expect(container.querySelector("mask path")).toHaveAttribute("d", "M4.9 4.9 L9.1 9.1 M9.1 4.9 L4.9 9.1");
  });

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
    expect(svg.style.getPropertyValue("--status-color")).toBe("var(--info)");
    expect(svg).toHaveClass("text-(--status-color)");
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
