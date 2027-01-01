// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StatCard, StatCardAction } from "./stat-card";

afterEach(cleanup);

describe("StatCard", () => {
  it("shows a labelled metric and context on the card surface", () => {
    render(<StatCard label="Net credit" value="2.25 SP" detail="This period" />);
    expect(screen.getByText("Net credit")).toBeTruthy();
    expect(screen.getByText("2.25 SP")).toBeTruthy();
    expect(screen.getByText("This period")).toBeTruthy();
    expect(document.querySelector("[data-slot=stat-card]")).toBeTruthy();
  });

  it("pins the action under the detail so footer actions share a baseline", () => {
    const onPress = vi.fn();
    const { container } = render(
      <StatCard
        label="Receivables"
        value="$73k"
        detail="12 open"
        action={<StatCardAction onPress={onPress}>View outstanding</StatCardAction>}
      />,
    );

    expect(screen.getByText("12 open")).toBeTruthy();
    const actionRow = container.querySelector("[data-slot=stat-card-action-row]");
    expect(actionRow?.className).toMatch(/self-end|justify-end|pt-/);
    fireEvent.click(screen.getByRole("button", { name: "View outstanding" }));
    expect(onPress).toHaveBeenCalledOnce();
  });

  it("renders as a ghost control, not plain body text", () => {
    render(
      <StatCard
        label="Invoices"
        value="18"
        action={<StatCardAction href="/dash/finance/invoices">View invoices</StatCardAction>}
      />,
    );

    const action = screen.getByRole("link", { name: "View invoices" });
    expect(action).toHaveAttribute("href", "/dash/finance/invoices");
    expect(action.className).toMatch(/rounded-button/);
  });

  it("ranks value, then label, then action: the label is secondary text and the action is quieter", () => {
    render(
      <StatCard
        label="Invoices"
        value="18"
        action={<StatCardAction href="/dash/finance/invoices">View invoices</StatCardAction>}
      />,
    );

    const label = screen.getByText("Invoices");
    const action = screen.getByRole("link", { name: "View invoices" });
    expect(label.className).toContain("text-foreground-secondary");
    expect(label.className).not.toContain("text-foreground-tertiary");
    expect(screen.getByText("18").className).toContain("text-foreground");
    expect(action.className).toContain("text-foreground-tertiary");
    expect(action.className).toContain("underline");
    expect(action.className.split(" ")).not.toContain("text-primary-text");
    expect(action.className).toContain("hover:text-primary-text");
  });
});

describe("a value in a narrow card", () => {
  const narrow = (widthAt: (fit: string | undefined) => number) => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) { return widthAt(this.dataset.fit); });
    const { container } = render(<StatCard label="Revenue" value="€1.284.500,00" />);
    return container.querySelector("[data-slot=stat-card-value]")!;
  };
  afterEach(() => vi.restoreAllMocks());
  it("keeps its size while it fits", () => {
    const value = narrow(() => 100);
    expect(value).not.toHaveAttribute("data-fit");
    expect(value).toHaveClass("wrap-normal");
  });
  it("gets smaller until it is whole", () => {
    expect(narrow((fit) => fit === undefined ? 140 : fit === "1" ? 118 : 99)).toHaveAttribute("data-fit", "2");
  });
  it("breaks only at the smallest size", () => {
    const value = narrow(() => 400);
    expect(value).toHaveAttribute("data-fit", "4");
    expect(value).toHaveClass("data-[fit=4]:wrap-anywhere");
  });
});
