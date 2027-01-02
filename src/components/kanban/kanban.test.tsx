// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { surfaceTier } from "../../lib/surface-styles";
import { KitProvider } from "../../providers/kit-provider";
import { Page, PageContent } from "../page/page";
import { KanbanBoard, KanbanCard, KanbanColumn, KanbanEmptyState } from "./kanban";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("KanbanBoard", () => {
  it("keeps End navigation working when the visible End label is translated", () => {
    const scrollTo = vi.fn();
    render(<KitProvider motion={false} messages={{ "End": "Einde" }}><KanbanBoard aria-label="Board" /></KitProvider>);
    const board = screen.getByRole("region", { name: "Board" });
    Object.defineProperties(board, { clientWidth: { value: 400 }, scrollWidth: { value: 1200 }, scrollTo: { value: scrollTo } });
    fireEvent.keyDown(board, { key: "End" });
    expect(scrollTo).toHaveBeenCalledWith({ left: 800, behavior: "auto" });
  });

  it("aligns padding and snap positions with the page gutter at both breakpoints", () => {
    render(<PageContent><Page bleed fill><KanbanBoard aria-label="Issues">
      <KanbanColumn name="Todo" count={0} />
    </KanbanBoard></Page></PageContent>);
    expect(screen.getByRole("region", { name: "Issues" })).toHaveClass(
      "px-4", "md:px-6", "scroll-px-4", "md:scroll-px-6", "snap-x", "snap-proximity", "overflow-x-auto", "items-stretch",
    );
  });

  it("does not double the gutter of an inset Page", () => {
    render(<PageContent><Page><KanbanBoard aria-label="Inset issues" /></Page></PageContent>);
    expect(screen.getByRole("region", { name: "Inset issues" })).toHaveClass("px-0", "scroll-px-0");
    expect(screen.getByRole("region", { name: "Inset issues" })).not.toHaveClass("px-4", "md:px-6");
  });

  it("fades only overflowing boards and remeasures when a column changes size", () => {
    let width = 200;
    const observers: ResizeObserverCallback[] = [];
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: ResizeObserverCallback) { observers.push(callback); }
      observe() {} disconnect() {}
    });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(() => width);
    render(<KanbanBoard aria-label="Board"><KanbanColumn name="Todo" count={0} /></KanbanBoard>);
    const board = screen.getByRole("region", { name: "Board" });
    expect(board).not.toHaveClass("scroll-fade-x");
    width = 700;
    act(() => observers.forEach((callback) => callback([], {} as ResizeObserver)));
    expect(board).toHaveClass("scroll-fade-x");
    expect(board).toHaveAttribute("data-scrollable", "true");
    width = 200;
    act(() => observers.forEach((callback) => callback([], {} as ResizeObserver)));
    expect(board).not.toHaveClass("scroll-fade-x");
  });

  it("scrolls by columns with arrow keys and reaches both ends without stealing card keys", () => {
    const scrollTo = vi.fn();
    render(<KanbanBoard aria-label="Board"><KanbanColumn name="Todo" count={1}><button>Card action</button></KanbanColumn></KanbanBoard>);
    const board = screen.getByRole("region", { name: "Board" });
    Object.defineProperties(board, {
      clientWidth: { value: 400 }, scrollWidth: { value: 1200 }, scrollLeft: { value: 0, writable: true }, scrollTo: { value: scrollTo },
    });
    const column = screen.getByRole("region", { name: "Todo" });
    Object.defineProperty(column, "offsetWidth", { value: 320 });
    fireEvent.keyDown(board, { key: "ArrowRight" });
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 332, behavior: "auto" });
    fireEvent.keyDown(board, { key: "End" });
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 800, behavior: "auto" });
    fireEvent.keyDown(board, { key: "Home" });
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: "auto" });
    scrollTo.mockClear();
    fireEvent.keyDown(screen.getByRole("button", { name: "Card action" }), { key: "ArrowRight" });
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

describe("KanbanColumn", () => {
  it("labels the status, counts and add action; attaches the app's drop ref to the body", () => {
    const setNodeRef = vi.fn();
    const onAdd = vi.fn();
    render(<KanbanColumn name="Doing" count={2} statusIcon="in-progress" isOver setNodeRef={setNodeRef}
      secondaryCount={{ value: 16, label: "16 features in this column's modules" }} addAction={{ label: "Add module to Doing", onPress: onAdd }}>
      <KanbanEmptyState isOver message="No modules" />
    </KanbanColumn>);
    const column = screen.getByRole("region", { name: "Doing" });
    expect(column).toHaveStyle({ width: "var(--kanban-column-width, min(calc(var(--spacing) * 80), var(--kanban-column-room, 100vw)))" });
    expect(column).toHaveClass("snap-start", "h-full", "min-h-0");
    expect(column.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    expect(screen.getByLabelText("16 features in this column's modules")).toHaveTextContent("(16)");
    expect(setNodeRef).toHaveBeenCalledWith(column.querySelector('[data-slot="kanban-column-body"]'));
    expect(column.querySelector('[data-slot="kanban-column-scroll"]')).toHaveClass("overflow-y-auto", "relative");
    expect(column.querySelector('[data-slot="kanban-column-body"]')).toHaveAttribute("data-over", "true");
    expect(screen.getByText("Drop here")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add module to Doing" }));
    expect(onAdd).toHaveBeenCalledOnce();
  });

  it("renders a keyboard accessible empty action and omits optional counts", () => {
    const onAction = vi.fn();
    render(<KanbanColumn name="Todo" count={0}><KanbanEmptyState message="No items" actionLabel="Add feature" onAction={onAction} /></KanbanColumn>);
    expect(screen.queryByText(/\(\d+\)/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Add feature" }));
    expect(onAction).toHaveBeenCalledOnce();
  });
});

describe("KanbanColumn surface", () => {
  it("is opaque, so a page or a dragged card does not show through it", () => {
    render(<KanbanColumn name="Todo" count={0} />);
    const fills = screen.getByRole("region", { name: "Todo" }).className.split(" ").filter((name) => name.startsWith("bg-"));
    expect(fills).toEqual([surfaceTier.lane]);
    expect(surfaceTier.lane).not.toMatch(/\/\d|transparent/);
  });
});

describe("KanbanCard", () => {
  it("preserves focus, selected, drag and overlay treatments and app DOM props", () => {
    const setNodeRef = vi.fn();
    const { rerender } = render(<KanbanCard setNodeRef={setNodeRef} isSelected isDragging tabIndex={0} aria-label="Issue">Card</KanbanCard>);
    const card = screen.getByLabelText("Issue");
    expect(setNodeRef).toHaveBeenCalledWith(card);
    expect(card).toHaveAttribute("data-selected", "true");
    expect(card).toHaveAttribute("data-dragging", "true");
    expect(card).toHaveClass("p-3", "gap-2", "opacity-50", "border-primary", "focus-visible:ring-2", "rounded-card");
    rerender(<KanbanCard isOverlay aria-label="Issue">Card</KanbanCard>);
    expect(screen.getByLabelText("Issue")).toHaveClass("shadow-lg", "rotate-1");
    expect(screen.getByLabelText("Issue")).not.toHaveClass("opacity-50");
  });
});

describe("KanbanColumn secondary count", () => {
  it.each([["Story points", "Story points: 8"], ["8 story points", "8 story points"], ["Points planned for 2028", "Points planned for 2028: 8"], ["Points (8)", "Points (8)"], ["1.8 points each", "1.8 points each: 8"]])("announces the number once for the label %s", (label, name) => {
    render(<KanbanBoard><KanbanColumn name="Todo" count={3} secondaryCount={{ value: 8, label }} /></KanbanBoard>);
    expect(screen.getByRole("button", { name })).toBeVisible();
  });
});

describe("KanbanEmptyState message and action", () => {
  it("shows both, only the drop hint during a drag, and only the button without words", () => {
    const empty = (props: object) => <KanbanEmptyState message="No items yet" actionLabel="Add item" onAction={() => {}} {...props} />;
    const { rerender } = render(empty({}));
    expect(screen.getByText("No items yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add item" })).toBeInTheDocument();
    rerender(empty({ isOver: true }));
    expect(screen.getByRole("status")).toHaveTextContent(/^Drop here$/);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(empty({ message: "" }));
    expect(document.querySelector('[data-slot="kanban-empty-state"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Add item" })).toBeInTheDocument();
  });
});

it("draws the focus ring of a filling board on top of its viewport, where nothing cuts it off", () => {
  render(<KanbanBoard aria-label="Filling" />);
  const board = screen.getByRole("region", { name: "Filling" });
  expect(board).not.toHaveClass("focus-visible:ring-2");
  const viewport = board.closest("[data-slot=kanban-viewport]")!;
  expect(viewport.className).toContain("has-[>[data-slot=kanban-board]:focus-visible]:after:ring-2");
  cleanup();
  render(<KanbanBoard aria-label="Free" fill={false} />);
  expect(screen.getByRole("region", { name: "Free" })).toHaveClass("focus-visible:ring-2");
});

it("leaves its first measurement to the browser, which knows the layout by then", () => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  const width = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get");
  render(<KanbanBoard aria-label="Board"><KanbanColumn name="Todo" count={0} /></KanbanBoard>);
  expect(width).not.toHaveBeenCalled();
  width.mockRestore();
  vi.unstubAllGlobals();
});
