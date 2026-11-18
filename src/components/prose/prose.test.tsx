// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Prose } from "./prose";

afterEach(cleanup);

describe("Prose", () => {
  it("uses the 536px conversation body without a text cap and enlarges only the first direct paragraph", () => {
    const { container } = render(<div className="w-[536px]"><Prose density="compact" lead><p>Final answer</p><p>Detail</p><table><tbody><tr><td>Module</td><td>Status</td><td>Estimate</td><td>Actual</td><td>Note</td></tr></tbody></table></Prose></div>);
    const prose = container.querySelector('[data-slot="prose"]')!;
    expect(prose).toHaveClass("[&>p:first-child]:text-base", "[&_table]:table-fixed", "[&_table]:border-separate", "[&_td]:break-words");
    expect(prose).not.toHaveClass("max-w-prose");
  });
  it("uses document scale by default and renders children", () => {
    const { container } = render(<Prose><h1>Release notes</h1><p>Changes</p></Prose>);
    const prose = container.querySelector('[data-slot="prose"]');
    expect(prose).toHaveAttribute("data-density", "default");
    expect(prose).toHaveClass("[&_h1]:text-2xl");
    expect(screen.getByRole("heading", { level: 1, name: "Release notes" })).toBeInTheDocument();
    expect(screen.getByText("Changes")).toBeInTheDocument();
  });

  it("replaces document heading scale in compact density", () => {
    const { container } = render(<Prose density="compact"><h1>Answer</h1></Prose>);
    const prose = container.querySelector('[data-slot="prose"]');
    expect(prose).toHaveAttribute("data-density", "compact");
    expect(prose).toHaveClass("[&_h1]:text-base");
    expect(prose).not.toHaveClass("[&_h1]:text-2xl", "[&_h2]:text-xl", "[&_h3]:text-lg");
  });
  it.each(["default", "compact"] as const)("gives %s links a cobalt token and visible underline", (density) => {
    const { container } = render(<Prose density={density}><p>Read the <a href="https://example.test">guide</a>.</p></Prose>);
    const prose = container.querySelector('[data-slot="prose"]');
    expect(prose).toHaveClass("[&_a]:text-primary-text", "[&_a]:underline");
    expect(screen.getByRole("link", { name: "guide" })).toBeInTheDocument();
  });

  it("uses full width by default and limits readable measure", () => {
    const { container, rerender } = render(<Prose><p>Answer</p></Prose>);
    const prose = container.querySelector('[data-slot="prose"]');
    expect(prose).not.toHaveClass("max-w-prose");
    rerender(<Prose measure="readable"><p>Answer</p></Prose>);
    expect(prose).toHaveClass("max-w-prose");
  });

  it("lets a caller's className override readable measure", () => {
    const { container } = render(<Prose measure="readable" className="max-w-none"><p>Answer</p></Prose>);
    const prose = container.querySelector('[data-slot="prose"]');
    expect(prose).toHaveClass("max-w-none");
    expect(prose).not.toHaveClass("max-w-prose");
  });

  it("renders already-sanitised HTML passed through DOM props", () => {
    render(<Prose dangerouslySetInnerHTML={{ __html: "<h2>Title</h2><p>Body</p>" }} />);
    expect(screen.getByRole("heading", { level: 2, name: "Title" })).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
  });

  it("forwards ref, className and remaining DOM props", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Prose ref={ref} className="custom-prose" aria-label="Article" id="article" />);
    expect(ref.current).toHaveAttribute("data-slot", "prose");
    expect(ref.current).toHaveClass("custom-prose");
    expect(ref.current).toHaveAttribute("aria-label", "Article");
    expect(ref.current).toHaveAttribute("id", "article");
  });
});
