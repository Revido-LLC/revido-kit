// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./work-item.examples";

afterEach(cleanup);

describe("WorkItemRow examples", () => {
  it("opens the record independently of its completion controls", () => {
    const { container } = render(<>{examples[2]!.render()}</>);
    expect(container.querySelectorAll('[data-slot="work-item-row"]')).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Complete Analytics widgets" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Analytics widgets" }));
    expect(screen.getByRole("status")).toHaveTextContent("Opened: Analytics widgets");
  });
  it("shows an identifier and semantic glyph in its compact gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(screen.getByText("APP-13")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    expect(container.querySelector('[data-slot="work-item-row"]')).toHaveAttribute("data-density", "compact");
  });
  it("keeps compact status, priority and assignee controls visible with labels only in their picker", () => {
    const { container } = render(<>{examples[2]!.render()}</>);
    expect(container.querySelectorAll('[data-slot="property-select"][data-presentation="icon"]')).toHaveLength(6);
    expect(container.querySelectorAll("button button")).toHaveLength(0);
    for (const controls of container.querySelectorAll('[data-slot="work-item-controls"]')) expect(controls).not.toHaveClass("hidden");
    fireEvent.click(screen.getAllByRole("button", { name: "Priority: High" })[0]!);
    fireEvent.click(screen.getByRole("option", { name: "Low" }));
    expect(screen.getAllByRole("button", { name: "Priority: Low" })).toHaveLength(2);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
