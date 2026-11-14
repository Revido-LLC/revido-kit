// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RecordPreview } from "./record-preview";

afterEach(cleanup);
describe("RecordPreview direct props", () => {
  it("shows a linked header, status and at most five property rows without actions", () => {
    const { container } = render(<RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" href="/features/1" status={{ label: "In review", tone: "info" }} properties={Array.from({ length: 7 }, (_, i) => ({ label: `Field ${i}`, value: <strong>{i}</strong> }))} />);
    expect(screen.getByRole("link", { name: /HBR-WEB-1 Navigation/ })).toHaveAttribute("href", "/features/1");
    expect(screen.getByText("In review")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="record-preview-status"] svg')).toHaveAttribute("data-category", "in-review");
    expect(container.querySelectorAll('[data-slot="property-grid"] > div')).toHaveLength(5);
    expect(screen.queryByText("Field 5")).toBeNull();
    expect(container.querySelector("button")).toBeNull();
  });
  it("renders skeleton and error states", () => {
    const { rerender, container } = render(<RecordPreview loading />);
    expect(container.querySelector('[data-slot="record-preview"]')).toHaveAttribute("aria-busy", "true");
    rerender(<RecordPreview error="Preview could not load" />);
    expect(screen.getByRole("status")).toHaveTextContent("Preview could not load");
  });
});
