// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PropertySelect } from "../property/property-select";
import { StatusIcon } from "../status-icon/status-icon";
import { ProgressPill } from "../progress-pill/progress-pill";
import { WorkItemList, WorkItemRow } from "./work-item";

afterEach(cleanup);
const item = { id: "feature-1", name: "Analytics widgets" };

describe("WorkItemColumns", () => {
  it("places estimate, progress and quick properties in stable trailing slots, including empty values", () => {
    const status = <PropertySelect label="Feature status" presentation="icon" size="xs" value="active" onChange={vi.fn()} options={[{ id: "active", label: "Started", leading: { kind: "status", category: "in-progress" } }]} />;
    const { container } = render(<WorkItemList compact aria-label="Features">
      <WorkItemRow item={item} leading={<>{status}<PropertySelect label="Feature priority" presentation="icon" size="xs" value={null} options={[]} onChange={vi.fn()} /></>} metadata={<><span>8 SP</span><ProgressPill value={40} /></>} actions={<PropertySelect label="Feature assignee" presentation="icon" size="xs" value={null} options={[]} onChange={vi.fn()} />} actionsAlwaysVisible />
      <WorkItemRow item={{ id: "empty", name: "Unestimated" }} />
    </WorkItemList>);
    const rows = container.querySelectorAll('[data-slot="work-item-row"]');
    for (const row of rows) {
      expect(Array.from(row.querySelectorAll('[data-work-item-column]')).map((node) => node.getAttribute("data-work-item-column"))).toEqual(["estimate", "progress", "status", "assignee", "priority"]);
    }
    expect(rows[0]!.querySelector('[data-work-item-column="status"]')).toContainElement(screen.getByRole("button", { name: "Feature status: Started" }));
    expect(rows[1]!.querySelector('[data-work-item-column="estimate"]')).toBeEmptyDOMElement();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByRole("progressbar")).toHaveClass("text-2xs", "text-foreground-tertiary", "tabular-nums");
    expect(rows[0]!.querySelector('[data-slot="status-icon"]')).toHaveStyle({ "--status-progress": "0.4" });
  });

  it.each([0, 100])("omits uninformative %s percent progress without removing its column", (value) => {
    const { container } = render(<WorkItemRow compact item={item} metadata={<><span>0 SP</span><span role="progressbar" aria-valuenow={value}>{value}%</span></>} />);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.getByText("0 SP")).toBeInTheDocument();
    expect(container.querySelector('[data-work-item-column="progress"]')).toBeEmptyDOMElement();
  });

  it.each(["done", "cancelled"] as const)("omits even partial progress for %s work", (category) => {
    render(<WorkItemRow compact item={item} leading={<StatusIcon category={category} />} metadata={<ProgressPill value={40} />} />);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("names progress in a tooltip while keeping its visible value accessible", async () => {
    render(<WorkItemRow compact item={item} metadata={<span role="progressbar" aria-label="Analytics widgets progress" aria-valuenow={40}>40%</span>} />);
    const progress = screen.getByRole("progressbar", { name: "Analytics widgets progress" });
    expect(progress).toHaveTextContent("40%");
    expect(progress).toHaveAttribute("aria-valuemin", "0");
    expect(progress).toHaveAttribute("aria-valuemax", "100");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => progress.focus());
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Progress · 40%");
  });
  it("keeps explicit zero estimates distinct from missing values when a composition omits the value", () => {
    const { container } = render(<WorkItemList compact>
      <WorkItemRow item={{ ...item, estimated_units: 0 }} />
      <WorkItemRow item={{ id: "missing", name: "Missing estimate", estimated_units: null }} />
    </WorkItemList>);
    expect(screen.getByText("0 SP")).toBeInTheDocument();
    expect(container.querySelectorAll('[data-work-item-column="estimate"]')[1]).toBeEmptyDOMElement();
  });
  it("aligns an estimate supplied by an app display component", () => {
    function Estimate() { return <span><span aria-hidden="true">8 SP</span></span>; }
    render(<WorkItemRow item={item} compact metadata={<Estimate />} />);
    expect(screen.getByText("8 SP").parentElement).toHaveStyle({ gridColumn: "3" });
  });
  it("aligns Kit controls composed inside an app component without moving their DOM", () => {
    function ComposedControls() {
      return <div><PropertySelect label="Status" presentation="icon" size="xs" value="done" onChange={vi.fn()} options={[{ id: "done", label: "Done", leading: { kind: "status", category: "done" } }]} /></div>;
    }
    render(<WorkItemRow item={item} compact leading={<ComposedControls />} metadata={<ProgressPill value={40} />} />);
    expect(screen.getByRole("button", { name: "Status: Done" })).toHaveStyle({ gridColumn: "5" });
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});
