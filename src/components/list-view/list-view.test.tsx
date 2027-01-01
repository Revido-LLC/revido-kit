// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { DropIndicatorContext } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Avatar } from "../avatar/avatar";
import { ListDropIndicator, ListRow, ListRowGroup, ListView } from "./list-view";

afterEach(cleanup);

const ITEMS = [
  { id: "1", title: "Alpha" },
  { id: "2", title: "Beta" },
];

describe("ListView", () => {
  it("renders a status leading through the option renderer without duplicating its selection mark", () => {
    render(<ListView aria-label="Tasks" selectedKeys={["1"]}><ListRow id="1" title="Alpha" subtitle="Work has started" leading={{ kind: "status", category: "in-progress" }} /></ListView>);
    const row = screen.getByRole("row");
    expect(row.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
    expect(row.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(row.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "status");
    expect(row.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    expect(row.querySelector('[data-slot="option-description"]')).toHaveTextContent("Work has started");
    expect(row.querySelectorAll('[data-slot="option-selection"]')).toHaveLength(1);
  });

  it("renders rows and reports selection", () => {
    const onSelectionChange = vi.fn();
    render(
      <ListView aria-label="Tasks" items={ITEMS} onSelectionChange={onSelectionChange}>
        {(item) => <ListRow id={item.id} title={item.title} />}
      </ListView>,
    );
    expect(screen.getByRole("grid", { name: "Tasks" })).toBeTruthy();
    fireEvent.click(screen.getByText("Alpha"));
    expect(onSelectionChange).toHaveBeenCalled();
  });

  it("grows two-line rows instead of clipping them into a fixed 36px height", () => {
    render(
      <ListView aria-label="Tasks" items={ITEMS}>
        {(item) => <ListRow id={item.id} title={item.title} subtitle={item.id === "1" ? "REV-412" : undefined} />}
      </ListView>,
    );
    const [twoLine, oneLine] = screen.getAllByRole("row") as [HTMLElement, HTMLElement];
    expect(twoLine.getAttribute("data-lines")).toBe("2");
    expect(twoLine.className).toMatch(/\bmin-h-row\b/);
    expect(twoLine.className).toMatch(/\bpx-4\b/);
    expect(twoLine.className).toMatch(/\bpy-3\b/);
    expect(twoLine.className).toMatch(/\bhover:bg-background-hover\b/);
    expect(twoLine.className).not.toMatch(/(^|\s)h-row(\s|$)/);
    expect(twoLine.querySelector('[data-slot="option-item-content"]')).toHaveClass("items-start");
    expect(oneLine.querySelector('[data-slot="option-item-content"]')).toHaveClass("items-center");
    expect(oneLine.getAttribute("data-lines")).toBe("1");
  });

  it("renders a group heading", () => {
    render(<ListRowGroup label="Done" count={4} />);
    expect(screen.getByText("Done")).toBeTruthy();
    expect(screen.getByText("4")).toBeTruthy();
  });

  it("keeps inset rows off the edge of the list, and lets divided win", () => {
    const view = (props: object) => render(<ListView aria-label="Tasks" {...props}><ListRow id="1" title="One" /></ListView>);
    const { unmount } = view({ inset: "inside" });
    expect(screen.getByRole("grid")).toHaveClass("gap-1", "p-1", "md:p-3");
    expect(screen.getByRole("grid")).toHaveAttribute("data-inset", "inside");
    unmount();
    view({ inset: "inside", divided: true });
    expect(screen.getByRole("grid")).not.toHaveClass("p-1");
    expect(screen.getByRole("grid")).not.toHaveAttribute("data-inset");
  });

  it("insets a divided group heading like the divided rows and the card header", () => {
    const { rerender, container } = render(<ListRowGroup label="Done" />);
    const heading = () => container.querySelector('[data-slot="list-row-group"]')!;
    expect(heading()).toHaveClass("px-2");
    expect(heading()).not.toHaveClass("px-4");
    rerender(<ListRowGroup label="Done" divided />);
    expect(heading()).toHaveClass("px-(--card-inset,var(--size-step-4))");
    expect(heading()).not.toHaveClass("px-2");
  });

  it("draws divided hairlines on the list and keeps rows on the shared rhythm", () => {
    const { container } = render(<ListView aria-label="Tasks" divided><ListRow id="1" title="Alpha" trailing={<span>3</span>} /><ListRow id="2" title="Beta" /></ListView>);
    const list = container.querySelector('[data-slot="list-view"]')!;
    expect(list).toHaveClass("divide-y", "divide-border-subtle", "border-t", "border-border-subtle");
    const [first] = screen.getAllByRole("row");
    expect(first).toHaveClass("px-4", "py-3", "hover:bg-background-hover", "pressed:bg-background-active");
    expect(first).not.toHaveClass("border-b");
    expect(screen.getByText("3").parentElement).toHaveClass("items-center", "self-center", "tabular-nums");
  });
});

describe("ListView selection that stays", () => {
  const list = (props: object) => <ListView aria-label="Messages" selectionMode="single" selectionBehavior="replace" defaultSelectedKeys={["a"]} {...props}><ListRow id="a" title="Alpha" /><ListRow id="b" title="Beta" /></ListView>;
  const row = (name: string) => screen.getByRole("row", { name });
  for (const selectionBehavior of ["toggle", "replace"] as const) it(`keeps the selected row with disallowEmptySelection, ${selectionBehavior}`, () => {
    const onSelectionChange = vi.fn();
    render(list({ selectionBehavior, disallowEmptySelection: true, onSelectionChange }));
    fireEvent.click(row("Alpha"));
    fireEvent.keyDown(row("Alpha"), { key: "Escape" });
    expect(row("Alpha")).toHaveAttribute("aria-selected", "true");
    fireEvent.click(row("Beta"));
    expect(row("Beta")).toHaveAttribute("aria-selected", "true");
    expect(row("Alpha")).toHaveAttribute("aria-selected", "false");
  });
  it("clears the selection without it", () => {
    render(list({ selectionBehavior: "toggle" }));
    fireEvent.click(row("Alpha"));
    expect(row("Alpha")).toHaveAttribute("aria-selected", "false");
  });
});

describe("ListRow leading", () => {
  it("takes an element of the app as well as a semantic visual", () => {
    const { container } = render(<ListView aria-label="People"><ListRow id="a" title="Ada" leading={<Avatar size="md" name="Ada Lovelace" />} /><ListRow id="b" title="Ben" leading={{ kind: "avatar", name: "Ben Okri" }} /></ListView>);
    expect([...container.querySelectorAll('[data-slot="option-leading"]')].map((box) => [box.getAttribute("data-kind"), box.querySelector('[data-slot="avatar"]') !== null])).toEqual([["element", true], ["avatar", true]]);
    expect(screen.getByRole("row", { name: "Ada" })).toBeInTheDocument();
  });
});

describe("ListView reorder", () => {
  const ABC = ["A", "B", "C"].map((id) => ({ id, title: id }));
  const press = (el: HTMLElement) => {
    fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
    fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
    fireEvent.click(el);
  };
  const list = (items: typeof ABC, props: Partial<React.ComponentProps<typeof ListView<(typeof ABC)[number]>>> = {}) => (
    <ListView aria-label="Services" items={items} selectionMode="none" {...props}>
      {(item) => <ListRow id={item.id} title={item.title} />}
    </ListView>
  );

  it("adds nothing without onReorder", () => {
    const { container } = render(list(ABC));
    expect(container.querySelector('[data-slot="list-row-drag-handle"]')).toBeNull();
    expect(container.querySelector('[data-slot="list-row-reorder"]')).toBeNull();
    expect(container.querySelector("[data-allows-dragging]")).toBeNull();
    expect(container.querySelector("[data-reorderable]")).toBeNull();
  });

  it("gives every row a drag handle and move buttons, disabled at the ends", () => {
    const { container } = render(list(ABC, { onReorder: vi.fn() }));
    expect(container.querySelectorAll('[data-slot="list-row-drag-handle"]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-slot="list-row-reorder"]')).toHaveLength(3);
    expect(container.querySelectorAll("[data-allows-dragging]")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Move A up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move A down" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Move C down" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move C up" })).toBeEnabled();
  });

  it("reports a move up and a move down as positional calls, without activating the row", () => {
    const onReorder = vi.fn();
    const onAction = vi.fn();
    render(list(ABC, { onReorder, onAction }));
    press(screen.getByRole("button", { name: "Move B up" }));
    expect(onReorder).toHaveBeenLastCalledWith(["B"], "A", "before");
    press(screen.getByRole("button", { name: "Move B down" }));
    expect(onReorder).toHaveBeenLastCalledWith(["B"], "C", "after");
    expect(onAction).not.toHaveBeenCalled();
  });

  it("follows the new order for the disabled ends", () => {
    const { rerender } = render(list(ABC, { onReorder: vi.fn() }));
    rerender(list([ABC[2]!, ABC[0]!, ABC[1]!], { onReorder: vi.fn() }));
    expect(screen.getByRole("button", { name: "Move C up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move B down" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move A up" })).toBeEnabled();
  });

  it("locks handles and buttons and explains why", () => {
    const { container } = render(list(ABC, { onReorder: vi.fn(), isReorderDisabled: true, reorderDisabledReason: "Saving…" }));
    for (const name of ["Move A down", "Move B up", "Move B down", "Move C up"]) {
      const button = screen.getByRole("button", { name });
      expect(button).toHaveAttribute("aria-disabled", "true");
      expect(button).toHaveAccessibleDescription("Saving…");
    }
    for (const name of ["Drag A", "Drag B", "Drag C"]) expect(screen.getByRole("button", { name })).toBeDisabled();
    expect(container.querySelector("[data-allows-dragging]")).toBeNull();
    for (const handle of container.querySelectorAll('[data-slot="list-row-drag-handle"]')) expect(handle).toBeDisabled();
  });

  it("falls back to a default reason when locked without one", () => {
    render(list(ABC, { onReorder: vi.fn(), isReorderDisabled: true }));
    expect(screen.getByRole("button", { name: "Move B up" })).toHaveAccessibleDescription("Reordering is unavailable right now");
  });

  it("hands focus to the other move button when the pressed one reaches an end", () => {
    const onReorder = vi.fn();
    const { rerender } = render(list(ABC, { onReorder }));
    const up = screen.getByRole("button", { name: "Move B up" });
    up.focus();
    press(up);
    rerender(list([ABC[1]!, ABC[0]!, ABC[2]!], { onReorder }));
    expect(screen.getByRole("button", { name: "Move B up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move B down" })).toHaveFocus();
  });

  it("lets Tab walk into a row's own controls instead of leaving the list", () => {
    const outside = vi.fn();
    render(<div onKeyDown={outside}>{list(ABC, { onReorder: vi.fn() })}</div>);
    const row = screen.getByRole("row", { name: /B/ });
    row.focus();
    // keyboardNavigationBehavior="tab": the row keeps Tab for the browser (next stop: its drag handle / move
    // buttons). In "arrow" mode Tab bubbles up to the list, which sends focus to its last control and out.
    fireEvent.keyDown(row, { key: "Tab" });
    expect(outside).not.toHaveBeenCalled();
  });

  it("keeps the arrow keyboard behavior without onReorder", () => {
    const outside = vi.fn();
    render(<div onKeyDown={outside}>{list(ABC, { onAction: vi.fn() })}</div>);
    const row = screen.getByRole("row", { name: /B/ });
    row.focus();
    fireEvent.keyDown(row, { key: "Tab" });
    expect(outside).toHaveBeenCalled();
  });

  it("finds the move buttons of rows wrapped in a fragment", () => {
    render(
      <ListView aria-label="Static" selectionMode="none" onReorder={vi.fn()}>
        <ListRow id="A" title="A" />
        <>
          <ListRow id="B" title="B" />
          <ListRow id="C" title="C" />
        </>
      </ListView>,
    );
    expect(screen.getByRole("button", { name: "Move A up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move B up" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Move B down" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Move C down" })).toBeDisabled();
  });

  it("orders each grouped list on its own (one ListView per ListRowGroup)", () => {
    render(
      <>
        <ListRowGroup label="Todo" />
        <ListView aria-label="Todo" selectionMode="none" onReorder={vi.fn()}>
          <ListRow id="A" title="A" />
          <ListRow id="B" title="B" />
        </ListView>
        <ListRowGroup label="Done" />
        <ListView aria-label="Done" selectionMode="none" onReorder={vi.fn()}>
          <ListRow id="C" title="C" />
          <ListRow id="D" title="D" />
        </ListView>
      </>,
    );
    expect(screen.getByRole("button", { name: "Move B down" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move C up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move C down" })).toBeEnabled();
  });

  it("warns once in development when a row has no id", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <ListView aria-label="No ids" selectionMode="none" onReorder={vi.fn()}>
        <ListRow title="A" />
      </ListView>,
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("needs an `id`"));
    warn.mockRestore();
  });

  it("styles the dragging row and the drop line", () => {
    const { container } = render(list(ABC, { onReorder: vi.fn() }));
    expect(container.querySelector('[data-slot="list-row"]')?.className).toContain("dragging:opacity-50");
    expect(container.querySelector('[data-slot="list-row"]')?.className).toContain("drop-target:bg-background-hover");
    expect(container.querySelector('[data-slot="list-row"]')).toHaveClass("pressed:bg-background-active", "disabled:cursor-not-allowed", "data-disabled:cursor-not-allowed");
    expect(container.querySelector('[data-slot="list-row-drag-handle"]')).toHaveClass(
      "rounded-sm",
      "hover:bg-background-hover",
      "active:bg-background-active",
      "duration-(--duration-fast)",
      "ease-standard",
      "motion-reduce:transition-none",
    );
    const { container: line } = render(
      <DropIndicatorContext.Provider value={{ render: (props) => <div data-slot={props["data-slot" as keyof typeof props] as string} className={props.className as string} /> }}>
        <ListDropIndicator target={{ type: "item", key: "A", dropPosition: "before" }} />
      </DropIndicatorContext.Provider>,
    );
    const mark = line.querySelector('[data-slot="list-drop-indicator"]');
    expect(mark).not.toBeNull();
    expect(mark?.className).toContain("drop-target:bg-primary");
  });

  it("shows the grab cursor only on rows that can really be dragged", () => {
    // The cursor classes are variants of `data-allows-dragging` / `data-dragging`, which RAC sets only when dragging is on.
    const grab = (container: HTMLElement) => container.querySelector('[data-slot="list-row"]') as HTMLElement;
    const on = render(list(ABC, { onReorder: vi.fn() }));
    expect(grab(on.container)).toHaveAttribute("data-allows-dragging");
    expect(grab(on.container).className).toContain("allows-dragging:cursor-grab");
    expect(grab(on.container).className).toContain("dragging:cursor-grabbing");
    expect(on.container.querySelector('[data-slot="list-row-drag-handle"]')?.className).toContain("enabled:cursor-grab");
    on.unmount();
    const locked = render(list(ABC, { onReorder: vi.fn(), isReorderDisabled: true }));
    expect(grab(locked.container)).not.toHaveAttribute("data-allows-dragging");
    expect(locked.container.querySelector('[data-slot="list-row-drag-handle"]')).toBeDisabled(); // `enabled:cursor-grab` is inert on it
    locked.unmount();
    const plain = render(list(ABC));
    expect(grab(plain.container)).not.toHaveAttribute("data-allows-dragging");
  });

  it("names the move buttons through KitProvider messages", () => {
    render(<KitProvider messages={{ "Move {label} up": "Omhoog: {label}" }}>{list(ABC, { onReorder: vi.fn() })}</KitProvider>);
    expect(screen.getByRole("button", { name: "Omhoog: B" })).toBeInTheDocument();
  });

  it("scopes the move buttons to their own row", () => {
    render(list(ABC, { onReorder: vi.fn() }));
    const row = screen.getByRole("row", { name: /B/ });
    expect(within(row).getAllByRole("button", { name: /^Move B / })).toHaveLength(2);
  });

  describe("dragging from the whole row", () => {
    const dataTransfer = () => ({ items: { add: vi.fn() }, clearData: vi.fn(), setData: vi.fn(), setDragImage: vi.fn(), effectAllowed: "", dropEffect: "" });
    const rows = (props: Record<string, unknown>) =>
      render(
        <ListView aria-label="Tasks" selectionMode="none" {...props}>
          <ListRow id="A" title="Alpha" trailing={<a href="#x">Open A</a>} />
          <ListRow id="B" title="Beta" trailing={<input aria-label="Note B" />} />
        </ListView>,
      );
    const rowOf = (name: string) => screen.getByRole("row", { name: new RegExp(name) });

    it("makes the whole row draggable, not only the handle", () => {
      rows({ onReorder: vi.fn() });
      expect(rowOf("Alpha")).toHaveAttribute("draggable", "true");
      fireEvent.pointerDown(screen.getByText("Alpha"));
      fireEvent.dragStart(screen.getByText("Alpha"), { dataTransfer: dataTransfer() });
      expect(rowOf("Alpha")).toHaveAttribute("data-dragging");
    });

    it("starts a drag from the row body (the row itself)", () => {
      rows({ onReorder: vi.fn() });
      fireEvent.pointerDown(rowOf("Beta"));
      fireEvent.dragStart(rowOf("Beta"), { dataTransfer: dataTransfer() });
      expect(rowOf("Beta")).toHaveAttribute("data-dragging");
    });

    it("never starts a drag from a link, a button or an input inside the row", () => {
      rows({ onReorder: vi.fn() });
      const cases: [string, HTMLElement][] = [
        ["Alpha", screen.getByRole("link", { name: "Open A" })],
        ["Alpha", screen.getByRole("button", { name: "Move Alpha down" })],
        ["Beta", screen.getByRole("textbox", { name: "Note B" })],
      ];
      for (const [row, control] of cases) {
        fireEvent.pointerDown(control);
        const notPrevented = fireEvent.dragStart(rowOf(row), { dataTransfer: dataTransfer() });
        expect(notPrevented).toBe(false);
        expect(rowOf(row)).not.toHaveAttribute("data-dragging");
      }
    });

    it("lets the drag handle start a drag", () => {
      const { container } = rows({ onReorder: vi.fn() });
      fireEvent.pointerDown(container.querySelector('[data-slot="list-row-drag-handle"]')!);
      fireEvent.dragStart(rowOf("Alpha"), { dataTransfer: dataTransfer() });
      expect(rowOf("Alpha")).toHaveAttribute("data-dragging");
    });

    it("does not drag from anywhere while reordering is disabled", () => {
      rows({ onReorder: vi.fn(), isReorderDisabled: true });
      expect(rowOf("Alpha")).not.toHaveAttribute("draggable", "true");
      fireEvent.pointerDown(rowOf("Alpha"));
      fireEvent.dragStart(rowOf("Alpha"), { dataTransfer: dataTransfer() });
      expect(rowOf("Alpha")).not.toHaveAttribute("data-dragging");
    });

    it("does not make rows draggable without onReorder", () => {
      rows({});
      expect(rowOf("Alpha")).not.toHaveAttribute("draggable", "true");
    });
  });
});
