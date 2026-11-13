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
    expect(container.querySelector('[data-slot="project-card"]')).toHaveAttribute("data-size", "compact");
  });
  it("does not invent a project status or metric", () => {
    const { container } = render(<ProjectCard title="New project" />);
    expect(container.querySelector('[data-slot="project-card-metric"]')).toBeNull();
    expect(screen.queryByText(/track/i)).not.toBeInTheDocument();
  });
});
