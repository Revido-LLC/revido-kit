// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./kanban.examples";

afterEach(cleanup);

describe("KanbanBoard examples", () => {
  it("documents the adopted stable API and renders without app context", () => {
    expect(meta.status).toBe("stable");
    for (const example of examples) {
      render(example.render());
      if (example.name === "Card actions button") {
        expect(screen.getByRole("button", { name: "Actions for Fernwood rebrand" })).toHaveAttribute("data-slot", "button");
      } else {
        expect(document.querySelector('[data-slot="kanban-column"], [data-slot="kanban-card"]')).not.toBeNull();
      }
      cleanup();
    }
  });

  it("demonstrates a selectable work-item card in the workflow board", () => {
    const workflow = examples.find((example) => example.name === "Workflow board");
    expect(workflow).toBeDefined();
    render(workflow!.render());
    const card = screen.getByText("Client portal").closest('[data-slot="kanban-card"]');
    expect(card).not.toHaveAttribute("data-selected");
    fireEvent.click(card!);
    expect(card).toHaveAttribute("data-selected", "true");
    fireEvent.click(card!);
    expect(card).not.toHaveAttribute("data-selected");
  });
});

describe("KanbanBoard preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(container.querySelectorAll('[data-slot="kanban-card"]')).toHaveLength(1);
    expect(screen.getByText("Client portal")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="kanban-board"]')).not.toBeInTheDocument();
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});

describe("Kanban state matrices", () => {
  it("labels card states and preserves the matching state attributes", () => {
    const { container } = render(examples.find(({ name }) => name === "Card states")!.render());
    const matrix = screen.getByRole("table", { name: "Kanban card states" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["Default", "Selected", "Dragging", "Overlay"]);
    const cards = matrix.querySelectorAll('[data-slot="kanban-card"]');
    expect(cards).toHaveLength(4);
    expect(cards[0]).toHaveAttribute("tabindex", "0");
    expect(cards[1]).toHaveAttribute("data-selected", "true");
    expect(cards[2]).toHaveAttribute("data-dragging", "true");
    expect(cards[3]).toHaveClass("rotate-1", "shadow-lg");
    expect(container.querySelector(".flex-wrap")).toBeNull();
  });

  it("labels empty and drag-over lanes independently of the workflow board", () => {
    render(examples.find(({ name }) => name === "Drop and empty states")!.render());
    const matrix = screen.getByRole("table", { name: "Kanban drop states" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["Empty", "Drag over"]);
    const columns = matrix.querySelectorAll('[data-slot="kanban-column-body"]');
    expect(columns).toHaveLength(2);
    expect(columns[0]).not.toHaveAttribute("data-over");
    expect(columns[1]).toHaveAttribute("data-over", "true");
  });
});
