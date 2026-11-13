// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { examples, meta } from "./meter.examples";

afterEach(cleanup);
describe("Meter examples", () => {
  it("documents the adopted component and required states", () => {
    expect(meta.status).toBe("stable");
    expect(examples.map((example) => example.name)).toEqual(["Threshold with a percentage scale", "Single and stacked", "With legend", "Target and markers", "Over target", "Sizes", "Empty", "Overflow guard"]);
    render(meta.preview!());
    expect(screen.getByRole("progressbar", { name: "Features" })).toHaveAttribute("aria-valuemax", "26");
  });
  it("marks the goal and ticks in the target examples", () => {
    const { container } = render(examples.find((example) => example.name === "Target and markers")!.render());
    expect(screen.getByRole("progressbar", { name: "Monthly goal" })).toHaveAttribute("aria-valuemax", "150");
    expect(container.querySelector("[data-meter-target]")).toBeTruthy();
    expect(container.querySelector('[data-variant="projected"]')).toBeTruthy();
    cleanup();
    const over = render(examples.find((example) => example.name === "Over target")!.render());
    expect(over.container.querySelector('[data-slot="meter"]')).toHaveAttribute("data-over-target");
    expect(screen.getByText("Milestone 2")).toBeInTheDocument();
  });
  it.each(["Threshold with a percentage scale", "Single and stacked", "With legend", "Target and markers", "Over target", "Sizes", "Empty", "Overflow guard"])("renders %s", (name) => {
    render(examples.find((example) => example.name === name)!.render());
    expect(screen.getAllByRole("progressbar").length).toBeGreaterThan(0);
    if (name === "Overflow guard") expect(screen.getByText(/rejected/i)).toBeInTheDocument();
  });
  it("formats the Balance meter in the Kit locale", () => {
    render(<KitProvider locale="nl-NL" motion={false}>{examples.find((example) => example.name === "With legend")!.render()}</KitProvider>);
    const balance = screen.getByRole("progressbar", { name: "Balance" });
    expect(balance.getAttribute("aria-valuetext")).toMatch(/Paid: €\s1\.200 of €\s2\.000/);
    expect(screen.getByText(/^€\s1\.200 of €\s2\.000$/)).toBeInTheDocument();
  });
});
