// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Notice } from "./notice";

afterEach(cleanup);

describe("Notice", () => {
  it("keeps a label-only action static when it has no destination or handler", () => {
    render(<Notice tone="warning" action={{ label: "Review" }}>Review discrepancy</Notice>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });
  it("announces a compact warning and invokes its optional action", () => {
    const review = vi.fn();
    const { container } = render(<Notice tone="warning" action={{ label: "Review", onPress: review }}>Review discrepancy</Notice>);
    expect(screen.getByRole("status")).toHaveTextContent("Review discrepancy");
    expect(screen.getByRole("status")).toHaveClass("bg-warning-subtle", "text-xs");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Review" })).toHaveTextContent("Review discrepancy");
    expect(screen.getByRole("button", { name: "Review" })).toHaveClass("w-full", "hover:bg-background-hover", "active:bg-background-active");
    fireEvent.click(screen.getByRole("button", { name: "Review" }));
    expect(review).toHaveBeenCalledOnce();
  });

  it("uses alert urgency for danger and omits an absent action", () => {
    render(<Notice tone="danger">Unable to save</Notice>);
    expect(screen.getByRole("alert")).toHaveTextContent("Unable to save");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("alert")).not.toHaveClass("cursor-pointer", "hover:bg-background-hover", "active:bg-background-active");
  });
});
