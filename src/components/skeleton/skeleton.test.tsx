// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Skeleton } from "./skeleton";

afterEach(cleanup);

describe("Skeleton", () => {
  it("is a hidden pulsing placeholder that stops under reduced motion", () => {
    const { container } = render(<Skeleton className="h-(--size-step-4) w-(--size-step-20)" />);
    const el = container.querySelector('[data-slot="skeleton"]')!;
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.className).toContain("animate-pulse");
    expect(el.className).toContain("motion-reduce:animate-none");
    expect(el.className).toContain("bg-background-active");
    expect(el.className).not.toContain("bg-background-sunken");
    expect(el.className).toContain("h-(--size-step-4)");
  });

  it("lets className override the radius", () => {
    const { container } = render(<Skeleton className="rounded-pill" />);
    const el = container.querySelector('[data-slot="skeleton"]')!;
    expect(el.className).toContain("rounded-pill");
    expect(el.className).not.toContain("rounded-control");
  });

  it("matches list row height and exposes only the enclosing loading announcement", () => {
    const { container } = render(<Skeleton variant="list" rows={2} />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    const rows = container.querySelectorAll('[data-slot="skeleton-row"]');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveClass("h-row", "px-4");
    expect(container.querySelectorAll('[data-variant="block"]')).toHaveLength(6);
  });

  it("matches table header/cell counts and clamps invalid row/column counts", () => {
    const view = render(<Skeleton variant="table" rows={2} columns={3} />);
    expect(view.container.querySelectorAll('[data-slot="skeleton-header"]')).toHaveLength(1);
    expect(view.container.querySelectorAll('[data-slot="skeleton-row"]')).toHaveLength(2);
    expect(view.container.querySelectorAll('[data-variant="block"]')).toHaveLength(9);
    view.rerender(<Skeleton variant="table" rows={0} columns={-1} />);
    expect(view.container.querySelectorAll('[data-slot="skeleton-row"]')).toHaveLength(1);
    expect(view.container.querySelectorAll('[data-variant="block"]')).toHaveLength(2);
  });

  it.each(["card", "stat"] as const)("uses semantic surface and card radius for the %s preset", (variant) => {
    const { container } = render(<Skeleton variant={variant} />);
    expect(container.firstChild).toHaveClass("rounded-card", "bg-background-raised", "border-border");
    expect(container.querySelectorAll('[data-variant="block"]')).toHaveLength(3);
  });
});
