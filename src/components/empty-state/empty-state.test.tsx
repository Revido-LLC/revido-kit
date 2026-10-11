// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmptyState } from "./empty-state";

afterEach(cleanup);

describe("EmptyState", () => {
  it("renders icon, title, description and fires the action", () => {
    const onAction = vi.fn();
    render(
      <EmptyState
        icon={Inbox}
        title="No deals yet"
        description="Create a deal to start tracking your pipeline."
        actionLabel="New deal"
        onAction={onAction}
      />,
    );
    expect(screen.getByText("No deals yet")).toBeTruthy();
    expect(screen.getByText("Create a deal to start tracking your pipeline.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "New deal" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("omits the action when onAction is missing", () => {
    render(<EmptyState icon={Inbox} title="Empty" description="Nothing here." actionLabel="Add" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("marks compact density on the root", () => {
    const { container } = render(
      <EmptyState icon={Inbox} title="Empty" description="Nothing here." density="compact" />,
    );
    expect(container.querySelector("[data-slot=empty-state]")?.getAttribute("data-density")).toBe("compact");
  });
});
