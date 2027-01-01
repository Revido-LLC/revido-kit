// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Badge } from "../badge/badge";
import { PropertyField, PropertyGrid } from "./property-field";
import { PropertyRailContext } from "../../lib/property-context";
import { PropertyNumber } from "./property-number";
import { PropertyValue } from "./property-value";

afterEach(cleanup);

describe("PropertyGrid", () => {
  it("shares a content-sized label track and flexible value track across rail rows", () => {
    const { container } = render(<PropertyRailContext.Provider value>
      <PropertyGrid columns={2}>
        <PropertyField label="QA due"><span>Tomorrow · Auto</span></PropertyField>
        <PropertyField label="Video recording link" span={2}><span>Add credential</span></PropertyField>
      </PropertyGrid>
    </PropertyRailContext.Provider>);
    const grid = container.querySelector('[data-slot="property-grid"]') as HTMLElement;
    expect(grid).toHaveStyle({ gridTemplateColumns: "var(--record-label-width, var(--size-step-28)) minmax(0, 1fr)" });
    expect(grid).not.toHaveClass("grid-cols-2");
    for (const field of container.querySelectorAll('[data-slot="property-field"]')) {
      expect(field).toHaveAttribute("data-rail", "true");
      expect(field).toHaveClass("grid", "grid-cols-subgrid", "col-span-full");
      expect(field).not.toHaveClass("flex", "col-span-2");
    }
  });

  it("keeps ordinary two-column form grids independent from rail layout", () => {
    const { container } = render(<PropertyGrid columns={2}><PropertyField label="Notes" span={2}><textarea aria-label="Notes" /></PropertyField></PropertyGrid>);
    const grid = container.querySelector('[data-slot="property-grid"]') as HTMLElement;
    const field = container.querySelector('[data-slot="property-field"]')!;
    expect(grid.className).toContain("grid-cols-[repeat(auto-fill,");
    expect(grid.style.gridTemplateColumns).toBe("");
    expect(field).toHaveAttribute("data-span", "2");
    expect(field).not.toHaveClass("grid-cols-subgrid");
  });
});

describe("PropertyField", () => {
  it("marks an app-owned empty control and a read-only placeholder as empty", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertyField label="Due" isEmpty><PropertyValue isEmpty>Add dates</PropertyValue></PropertyField></PropertyRailContext.Provider>);
    expect(container.querySelector('[data-slot="property-field"]')).toHaveAttribute("data-empty", "true");
    expect(container.querySelector('[data-slot="property-control"]')).toHaveAttribute("data-empty", "true");
    expect(container.querySelector('[data-slot="property-value"]')).toHaveAttribute("data-empty", "true");
    expect(screen.getByText("Add dates")).toBeInTheDocument();
  });
  it("includes the full value of a rail text control in its tooltip", () => {
    const name = "Avery — product owner for the mobile application";
    const { container } = render(<PropertyRailContext.Provider value><PropertyGrid><PropertyField label="Owner"><input aria-label="Owner" value={name} readOnly /></PropertyField></PropertyGrid></PropertyRailContext.Provider>);
    expect(container.querySelector('[data-slot="property-control"]')).toHaveAttribute("title", name);
  });

  it("uses an independent two-track rail layout without a surrounding PropertyGrid", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertyField label="QA due"><span>Tomorrow · Auto</span></PropertyField></PropertyRailContext.Provider>);
    const field = container.querySelector('[data-slot="property-field"]')!;
    expect(field).toHaveAttribute("data-rail", "true");
    expect(field).toHaveClass("grid");
    expect(field).not.toHaveClass("grid-cols-subgrid");
    expect(field).toHaveStyle({ gridTemplateColumns: "var(--record-label-width, var(--size-step-28)) minmax(0, 1fr)" });
    expect(field).toContainElement(screen.getByText("Tomorrow · Auto"));
  });

  it("reveals the full rendered value of an opaque badge in the rail wrapper title", async () => {
    function Readiness() { return <Badge tone="warning">Partial · 8 missing checks</Badge>; }
    const { container } = render(<PropertyRailContext.Provider value><PropertyGrid><PropertyField label="QA readiness"><Readiness /></PropertyField></PropertyGrid></PropertyRailContext.Provider>);
    const control = container.querySelector('[data-slot="property-control"]')!;
    await waitFor(() => expect(control).toHaveAttribute("title", "Partial · 8 missing checks"));
    expect(control).not.toHaveAttribute("title", "QA readiness");
    expect(control).toContainElement(screen.getByText("Partial · 8 missing checks"));
  });

  it("updates the wrapper title when an opaque child changes asynchronously", async () => {
    let resolveReadiness!: (value: string) => void;
    const readiness = new Promise<string>((resolve) => { resolveReadiness = resolve; });
    function AsyncReadiness() {
      const [text, setText] = useState("Loading checks");
      useEffect(() => { void readiness.then(setText); }, []);
      return <Badge tone="warning">{text}</Badge>;
    }
    const { container } = render(<PropertyRailContext.Provider value><PropertyGrid><PropertyField label="QA readiness"><AsyncReadiness /></PropertyField></PropertyGrid></PropertyRailContext.Provider>);
    const control = container.querySelector('[data-slot="property-control"]')!;
    await waitFor(() => expect(control).toHaveAttribute("title", "Loading checks"));
    await act(async () => { resolveReadiness("Review discrepancy before QA"); });
    await waitFor(() => expect(control).toHaveAttribute("title", "Review discrepancy before QA"));
    expect(control).not.toHaveAttribute("title", "Loading checks");
  });

  it("removes stale full-value disclosure when the rendered value is cleared", async () => {
    const { container, rerender } = render(<PropertyRailContext.Provider value><PropertyGrid><PropertyField label="Readiness"><Badge>Review discrepancy before QA</Badge></PropertyField></PropertyGrid></PropertyRailContext.Provider>);
    const control = container.querySelector('[data-slot="property-control"]')!;
    await waitFor(() => expect(control).toHaveAttribute("title", "Review discrepancy before QA"));
    rerender(<PropertyRailContext.Provider value><PropertyGrid><PropertyField label="Readiness"><span /></PropertyField></PropertyGrid></PropertyRailContext.Provider>);
    await waitFor(() => expect(control).not.toHaveAttribute("title", "Review discrepancy before QA"));
    expect(control.textContent).toBe("");
  });

  it("discloses the visible computed value without repeating screen-reader-only context", async () => {
    function RecordedActual() { return <span><span className="sr-only">Story points: </span>7 story points</span>; }
    const { container } = render(<PropertyRailContext.Provider value><PropertyGrid><PropertyField label="Recorded actual"><RecordedActual /></PropertyField></PropertyGrid></PropertyRailContext.Provider>);
    const control = container.querySelector('[data-slot="property-control"]')!;
    await waitFor(() => expect(control).toHaveAttribute("title", "7 story points"));
    expect(control).toHaveTextContent("Story points: 7 story points");
  });

  it("caps long rail labels and preserves their complete text in a native tooltip", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertyGrid><PropertyField label="Video recording link"><span>Add credential</span></PropertyField></PropertyGrid></PropertyRailContext.Provider>);
    const label = container.querySelector("label")!;
    expect(label).toHaveAttribute("title", "Video recording link");
    expect(label).toHaveClass("max-w-(--size-step-28)", "h-control-height-sm");
    expect(label).not.toHaveClass("w-(--size-step-32)");
    expect(screen.getByText("Video recording link")).toHaveClass("truncate");
    expect(screen.getByText("Add credential")).toBeInTheDocument();
  });

  it("retains multiline rail values without clipping their container", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertyGrid><PropertyField label="QA readiness"><div><p>Partial · 8 missing checks</p><p>Review discrepancy before QA</p></div></PropertyField></PropertyGrid></PropertyRailContext.Provider>);
    const field = container.querySelector('[data-slot="property-field"]')!;
    const control = container.querySelector('[data-slot="property-control"]')!;
    expect(field).toHaveClass("items-start", "min-w-0");
    expect(control).toHaveClass("min-w-0", "items-start");
    expect(control).not.toHaveClass("overflow-hidden", "truncate");
    expect(control).toContainElement(screen.getByText("Partial · 8 missing checks"));
    expect(control).toContainElement(screen.getByText("Review discrepancy before QA"));
  });

  it("keeps the inherited label associated with an editable rail value", () => {
    const { container } = render(<PropertyRailContext.Provider value><PropertyGrid><PropertyField label="Story points" icon={<svg data-testid="estimate-icon" />}><PropertyNumber label="Story points" value={7} suffix="SP" onChange={vi.fn()} /></PropertyField></PropertyGrid></PropertyRailContext.Provider>);
    const input = screen.getByRole("textbox", { name: "Story points" });
    expect(input).toHaveValue("7");
    expect(container.querySelector("label")).toHaveAttribute("for", input.id);
    expect(screen.getByLabelText("Story points", { selector: "input" })).toBe(input);
    expect(screen.getByTestId("estimate-icon").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("SP")).toBeInTheDocument();
  });
});
