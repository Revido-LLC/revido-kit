// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./timeline.examples";

afterEach(cleanup);
describe("Timeline examples", () => {
  it("demonstrates semantic markers and exact event timestamps", () => {
    const { container } = render(<>{examples[0]!.render()}</>);
    expect(meta.status).toBe("stable");
    expect(container.querySelectorAll('[data-slot="timeline-item"]')).toHaveLength(4);
    expect(screen.getAllByText("System")[0]!.closest('[data-slot="timeline-item"]')).toHaveAttribute("data-tone", "warning");
    expect(screen.getByText("Nora")).toBeInTheDocument();
    expect(screen.getByText("Assistant")).toBeInTheDocument();
  });
  it("shows the remaining example history on demand", () => {
    const { container } = render(<>{examples[1]!.render()}</>);
    expect(container.querySelectorAll('[data-slot="timeline-item"]')).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Show 2 more" }));
    expect(container.querySelectorAll('[data-slot="timeline-item"]')).toHaveLength(3);
  });
  it("lists the dated-values example by name", () => {
    expect(examples.map((example) => example.name)).toEqual(["Markers and tones", "Collapsed history", "Dated values per row", "Invoice history", "Latest update only", "Dutch labels (nl-NL)", "Date and time per row", "24-hour clock"]);
  });
  it("shows the full date and time on each row with timeFormat dateTime", () => {
    const { container } = render(<>{examples[6]!.render()}</>);
    const time = container.querySelector("time")!;
    expect(time).toHaveTextContent(/\d{4}.*\d{1,2}:\d{2}/);
    expect(time).not.toHaveAttribute("title");
  });
  it("shows a signed trailing value per row, grouped by day in the given zone", () => {
    const { container } = render(<>{examples[2]!.render()}</>);
    const trailing = [...container.querySelectorAll('[data-slot="timeline-trailing"]')].map((node) => node.textContent);
    expect(trailing).toHaveLength(3);
    expect(trailing[0]).toContain("+6");
    expect(trailing[1]).toContain("1.5");
    expect(screen.getByRole("heading", { name: "Today" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Yesterday" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "1 Oct" })).toBeVisible();
    expect(container.querySelector("time")).toHaveTextContent(/\d{1,2}:\d{2}/);
  });
  it("shows Dutch day titles and labels through the Kit locale and the label props", () => {
    render(<>{examples[5]!.render()}</>);
    expect(screen.getByRole("heading", { name: "Vandaag" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Toon nog 2" }));
    expect(screen.getByRole("heading", { name: "Gisteren" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Eerder" })).toBeVisible();
    expect(screen.getByText("Tijd onbekend")).toBeVisible();
    expect(screen.getByRole("button", { name: "Toon minder" })).toBeVisible();
  });
});
