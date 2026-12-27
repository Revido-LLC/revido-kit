// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RecordPreview } from "./record-preview";
import type { KnownRecordType, RecordSummary } from "./types";

afterEach(cleanup);
describe("RecordPreview direct props", () => {
  it("uses the copy table's context labels, never Context, and respects summary overrides", () => {
    const labels: Record<KnownRecordType, string> = { person: "Role", client: "Main contact", deal: "Client", proposal: "Client", project: "Client", feature: "Project", module: "Project", task: "Assignee", bug: "Project", meeting: "Client", doc: "Folder" };
    const summary: RecordSummary = { type: "deal", id: "1", title: "Record", leading: { kind: "icon", icon: "deal" }, context: "Acme", fields: [] };
    for (const [type, label] of Object.entries(labels) as [KnownRecordType, string][]) {
      const { container, unmount } = render(<RecordPreview summary={{ ...summary, type }} />);
      expect(container.querySelector('[data-slot="property-grid"]')).toHaveTextContent(`${label}Acme`);
      expect(screen.queryByText("Context")).toBeNull();
      unmount();
    }
    const contact = render(<RecordPreview summary={{ ...summary, type: "person", typeLabel: "Contact" }} />);
    expect(screen.getByText("Client")).toBeInTheDocument();
    contact.unmount();
    render(<RecordPreview summary={{ ...summary, contextLabel: "Account" }} />);
    expect(screen.getByText("Account")).toBeInTheDocument();
  });
  it("aligns preview labels and values on the first baseline", () => {
    const { container } = render(<RecordPreview type="feature" title="Navigation" properties={[{ label: "Project", value: "Harbor Web" }]} />);
    const row = container.querySelector('[data-slot="property-grid"] > div');
    expect(row).toHaveClass("items-baseline");
    expect(row?.querySelector('[data-slot="record-preview-value"]')).not.toHaveClass("py-1.5");
  });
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
