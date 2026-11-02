// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CursorPagination } from "./cursor-pagination";

afterEach(cleanup);

describe("CursorPagination", () => {
  it("uses cursor availability without inventing counts and blocks invalid navigation", () => {
    const onPrevious = vi.fn(), onNext = vi.fn();
    render(<CursorPagination hasPrevious={false} hasNext onPrevious={onPrevious} onNext={onNext} summary="20 gaps in this window" />);
    expect(screen.getByRole("button", { name: "Previous results" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Previous results" }));
    fireEvent.click(screen.getByRole("button", { name: "Next results" }));
    expect(onPrevious).not.toHaveBeenCalled();
    expect(onNext).toHaveBeenCalledOnce();
    expect(screen.queryByText(/\/|of \d/)).not.toBeInTheDocument();
    expect(screen.getByText("20 gaps in this window")).toHaveAttribute("title", "20 gaps in this window");
  });

  it("disables both directions while pending and restores owner-supplied availability", () => {
    const onPrevious = vi.fn(), onNext = vi.fn();
    const view = render(<CursorPagination hasPrevious hasNext onPrevious={onPrevious} onNext={onNext} isPending />);
    for (const button of screen.getAllByRole("button")) { expect(button).toBeDisabled(); fireEvent.click(button); }
    expect(onPrevious).not.toHaveBeenCalled();
    expect(onNext).not.toHaveBeenCalled();
    view.rerender(<CursorPagination hasPrevious hasNext={false} onPrevious={onPrevious} onNext={onNext} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous results" }));
    expect(onPrevious).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Next results" })).toBeDisabled();
  });
});
