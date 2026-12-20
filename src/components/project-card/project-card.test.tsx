// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProjectCard } from "./project-card";
afterEach(cleanup);
describe("ProjectCard", () => {
  it("shows supplied project context and an explicitly formatted metric", () => {
    const { container } = render(<ProjectCard size="compact" title="Portal" subtitle="Internal" status="On track" metric={{ label: "Labour cost", value: "$6,043", detail: "October" }}>4 people</ProjectCard>);
    expect(screen.getByText("Portal")).toBeInTheDocument();
    expect(screen.getByText("$6,043")).toBeInTheDocument();
    expect(screen.getByText("On track")).toBeInTheDocument();
    expect(screen.getByText("4 people")).toBeInTheDocument();
    const card = container.querySelector('[data-slot="project-card"]')!;
    expect(card).toHaveAttribute("data-size", "compact");
    expect(card).toHaveClass("p-4", "hover:border-primary/40", "hover:shadow-control-hover", "active:shadow-control-active", "duration-(--duration-fast)");
    expect(container.querySelector('[data-slot="project-card-metric"]')).toHaveClass("gap-0.5");
    expect(screen.getByText("$6,043")).toHaveClass("text-xl", "font-semibold", "tracking-tight", "tabular-nums", "text-foreground");
    expect(screen.getByText("Labour cost")).toHaveClass("text-xs", "text-foreground-tertiary");
  });
  it("does not invent a project status or metric", () => {
    const { container } = render(<ProjectCard title="New project" />);
    expect(container.querySelector('[data-slot="project-card-metric"]')).toBeNull();
    expect(screen.queryByText(/track/i)).not.toBeInTheDocument();
  });
});
