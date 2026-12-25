// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BADGE_CATEGORY_TONES, BADGE_STATUS_TONES, BADGE_TONES, BADGE_VARIANTS, Badge, badgeVariants } from "./badge";

afterEach(cleanup);

describe("Badge", () => {
  it("renders a neutral soft pill by default", () => {
    render(<Badge>Draft</Badge>);
    const badge = screen.getByText("Draft");
    expect(badge.getAttribute("data-slot")).toBe("badge");
    expect(badge.getAttribute("data-variant")).toBe("soft");
    expect(badge.getAttribute("data-tone")).toBe("neutral");
    expect(badge.className).toContain("rounded-badge");
    expect(badge.className).toContain("bg-badge-neutral");
  });

  it("tints by tone", () => {
    render(<Badge tone="success">Paid</Badge>);
    const badge = screen.getByText("Paid");
    expect(badge.className).toContain("bg-badge-success");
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

  it("has one vocabulary: soft / outline / dot variants × tones (no shadcn aliases)", () => {
    expect(BADGE_VARIANTS).toEqual(["soft", "outline", "dot"]);
    expect(badgeVariants({ tone: "primary" })).toContain("bg-badge-primary");
    expect(badgeVariants({ tone: "danger" })).toContain("bg-badge-danger");
    expect(badgeVariants({ variant: "outline" })).toContain("border-border");
    expect(badgeVariants({})).toContain("bg-badge-neutral");
  });

  it.each(BADGE_TONES)("uses an opaque %s surface when a count overlaps an icon", (tone) => {
    render(<Badge tone={tone} size="sm" className="absolute -top-1 -right-1" aria-hidden="true">62</Badge>);
    const badge = screen.getByText("62");
    expect(badge).toHaveClass(`bg-badge-${tone}`, "absolute", "rounded-badge");
    expect(badge).toHaveAttribute("aria-hidden", "true");
    expect(badgeVariants({ tone, variant: "outline" })).not.toContain("bg-badge-");
    expect(badgeVariants({ tone, variant: "dot" })).not.toContain("bg-badge-");
  });

  it.each(BADGE_CATEGORY_TONES)("%s is a category tone, not a status", (tone) => {
    render(<Badge tone={tone}>Kind</Badge>);
    const badge = screen.getByText("Kind");
    expect(badge.getAttribute("data-tone")).toBe(tone);
    expect(badge).toHaveClass(`bg-badge-${tone}`, `text-${tone}`);
    expect(badgeVariants({ tone, variant: "outline" })).toContain(`border-${tone}/40`);
    expect(badgeVariants({ tone, variant: "outline" })).not.toContain("bg-badge-");
    for (const status of BADGE_STATUS_TONES) expect(status).not.toContain("category");
    expect(BADGE_TONES).toEqual([...BADGE_STATUS_TONES, ...BADGE_CATEGORY_TONES]);
  });

  it("renders the dot of a category tone in its own colour", () => {
    render(<Badge variant="dot" tone="category-2">Kind</Badge>);
    expect(screen.getByText("Kind").querySelector('[data-slot="badge-dot"]')?.className).toContain("bg-category-2");
  });

  it("lets className override colours (legacy call sites)", () => {
    render(<Badge className="bg-warning/15 text-warning">Pending</Badge>);
    const badge = screen.getByText("Pending");
    expect(badge.className).toContain("bg-warning/15");
    expect(badge.className).not.toContain("bg-badge-neutral");
  });
});
