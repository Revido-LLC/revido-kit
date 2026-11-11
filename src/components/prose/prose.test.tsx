// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Prose } from "./prose";

afterEach(cleanup);

describe("Prose", () => {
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
