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
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.getByText("Rev")).toBeInTheDocument();
  });
  it("shows the remaining example history on demand", () => {
    const { container } = render(<>{examples[1]!.render()}</>);
    expect(container.querySelectorAll('[data-slot="timeline-item"]')).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Show 2 more" }));
    expect(container.querySelectorAll('[data-slot="timeline-item"]')).toHaveLength(3);
  });
});
