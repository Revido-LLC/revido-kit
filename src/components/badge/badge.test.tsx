// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Badge, badgeVariants } from "./badge";

afterEach(cleanup);

describe("Badge", () => {
  it("renders a neutral soft pill by default", () => {
    render(<Badge>Draft</Badge>);
    const badge = screen.getByText("Draft");
    expect(badge.getAttribute("data-slot")).toBe("badge");
    expect(badge.getAttribute("data-variant")).toBe("soft");
    expect(badge.getAttribute("data-tone")).toBe("neutral");
    expect(badge.className).toContain("rounded-pill");
    expect(badge.className).toContain("bg-background-active");
  });

  it("tints by tone", () => {
    render(<Badge tone="success">Paid</Badge>);
    const badge = screen.getByText("Paid");
    expect(badge.className).toContain("bg-success-subtle");
    expect(badge.className).toContain("text-success");
  });

  it("renders a decorative coloured dot for the dot variant", () => {
    render(
      <Badge variant="dot" tone="danger">
        Overdue
      </Badge>,
    );
    const badge = screen.getByText("Overdue");
    const dot = badge.querySelector('[data-slot="badge-dot"]');
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
    expect(dot?.className).toContain("bg-destructive");
    expect(badge.className).toContain("text-foreground-secondary");
  });

  it("maps the deprecated shadcn variants to tones", () => {
    expect(badgeVariants({ variant: "default" })).toContain("bg-primary-subtle");
    expect(badgeVariants({ variant: "secondary" })).toContain("bg-background-active");
    expect(badgeVariants({ variant: "destructive" })).toContain("bg-destructive-subtle");
    expect(badgeVariants({ variant: "outline" })).toContain("border-border");
    // An explicit tone wins over the legacy mapping.
    expect(badgeVariants({ variant: "default", tone: "success" })).toContain("bg-success-subtle");
  });

  it("lets className override colours (legacy call sites)", () => {
    render(<Badge className="bg-warning/15 text-warning">Pending</Badge>);
    const badge = screen.getByText("Pending");
    expect(badge.className).toContain("bg-warning/15");
    expect(badge.className).not.toContain("bg-background-active");
  });
});
