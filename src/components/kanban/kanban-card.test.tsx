// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KanbanCard, KanbanCardMenuButton, KanbanCardTag, WorkItemKanbanCard } from "./kanban-card";

afterEach(cleanup);

describe("KanbanCard", () => {
  it("forwards the drag ref and DOM handlers without owning the app's drag state", () => {
    const setNodeRef = vi.fn();
    const ref = { current: null };
    const onClick = vi.fn();
    const { unmount } = render(<KanbanCard ref={ref} setNodeRef={setNodeRef} onClick={onClick} aria-label="Issue" tabIndex={0}>Issue</KanbanCard>);
    const card = screen.getByLabelText("Issue");
    expect(ref.current).toBe(card);
    expect(setNodeRef).toHaveBeenCalledWith(card);
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledOnce();
    unmount();
    expect(ref.current).toBeNull();
    expect(setNodeRef).toHaveBeenLastCalledWith(null);
  });
});

describe("WorkItemKanbanCard", () => {
  it("composes the shared work-item anatomy in reading order", () => {
    const { container } = render(<WorkItemKanbanCard displayId="ACME-12" title="Client portal"
      menu={<KanbanCardMenuButton label="Issue actions" />} priority={<span>High</span>}
      tags={<KanbanCardTag>Portal</KanbanCardTag>} client="Acme" points="3 SP" assignee={<span>AN</span>} />);
    const text = container.textContent ?? "";
    const order = ["ACME-12", "Client portal", "High", "Portal", "Acme", "3 SP", "AN"].map((part) => text.indexOf(part));
    expect(order.every((position) => position >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(screen.getByRole("button", { name: "Issue actions" })).toBeInTheDocument();
    expect(container.querySelector('[data-slot="kanban-card-title"]')).toHaveClass("text-body", "line-clamp-2");
  });

  it("omits empty optional rows", () => {
    const { container } = render(<WorkItemKanbanCard title="Client portal" />);
    expect(screen.getByText("Client portal")).toBeInTheDocument();
    for (const slot of ["header", "tags", "footer"]) expect(container.querySelector(`[data-slot="kanban-card-${slot}"]`)).toBeNull();
  });
});

describe("KanbanCardMenuButton", () => {
  it("opens the app menu without opening the card", () => {
    const onCard = vi.fn();
    const onMenu = vi.fn();
    render(<KanbanCard onClick={onCard}><KanbanCardMenuButton onClick={onMenu} label="Issue actions" /></KanbanCard>);
    fireEvent.click(screen.getByRole("button", { name: "Issue actions" }));
    expect(onMenu).toHaveBeenCalledOnce();
    expect(onCard).not.toHaveBeenCalled();
  });
});
