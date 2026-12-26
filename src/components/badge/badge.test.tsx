// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BADGE_CATEGORY_TONES, BADGE_STATUS_TONES, BADGE_TONES, BADGE_VARIANTS, Badge, badgeVariants } from "./badge";

afterEach(cleanup);

/** The badge around a text. */
const badge = (text: string) => screen.getByText(text).closest<HTMLElement>('[data-slot="badge"]')!;

describe("Badge", () => {
  it("renders a neutral soft pill by default", () => {
    render(<Badge>Draft</Badge>);
    const element = badge("Draft");
    expect(element.getAttribute("data-slot")).toBe("badge");
    expect(element.getAttribute("data-variant")).toBe("soft");
    expect(element.getAttribute("data-tone")).toBe("neutral");
    expect(element.className).toContain("rounded-badge");
    expect(element.className).toContain("bg-badge-neutral");
  });

  it("tints by tone", () => {
    render(<Badge tone="success">Paid</Badge>);
    const element = badge("Paid");
    expect(element.className).toContain("bg-badge-success");
    expect(element.className).toContain("text-success");
  });

  it("renders a decorative coloured dot for the dot variant", () => {
    render(
      <Badge variant="dot" tone="danger">
        Overdue
      </Badge>,
    );
    const element = badge("Overdue");
    const dot = element.querySelector('[data-slot="badge-dot"]');
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
    expect(dot?.className).toContain("bg-destructive");
    expect(element).toHaveClass("bg-background-raised", "border-border", "text-foreground");
  });

  it("has one vocabulary: soft / outline / dot / plain variants × tones (no shadcn aliases)", () => {
    expect(BADGE_VARIANTS).toEqual(["soft", "outline", "dot", "plain"]);
    expect(badgeVariants({ tone: "primary" })).toContain("bg-badge-primary");
    expect(badgeVariants({ tone: "danger" })).toContain("bg-badge-danger");
    expect(badgeVariants({ variant: "outline" })).toContain("border-border");
    expect(badgeVariants({})).toContain("bg-badge-neutral");
  });

  it.each(BADGE_TONES)("uses an opaque %s surface when a count overlaps an icon", (tone) => {
    render(<Badge tone={tone} variant="soft" size="sm" className="absolute -top-1 -right-1" aria-hidden="true">62</Badge>);
    const element = badge("62");
    expect(element).toHaveClass(`bg-badge-${tone}`, "absolute", "rounded-badge");
    expect(element).toHaveAttribute("aria-hidden", "true");
    expect(badgeVariants({ tone, variant: "outline" })).not.toContain("bg-badge-");
    expect(badgeVariants({ tone, variant: "dot" })).not.toContain("bg-badge-");
  });

  it.each(BADGE_CATEGORY_TONES)("%s is a category tone, not a status", (tone) => {
    render(<Badge tone={tone} variant="soft">Kind</Badge>);
    const element = badge("Kind");
    expect(element.getAttribute("data-tone")).toBe(tone);
    expect(element).toHaveClass(`bg-badge-${tone}`, `text-${tone}`);
    expect(badgeVariants({ tone, variant: "outline" })).toContain(`border-${tone}/40`);
    expect(badgeVariants({ tone, variant: "outline" })).not.toContain("bg-badge-");
    for (const status of BADGE_STATUS_TONES) expect(status).not.toContain("category");
    expect(BADGE_TONES).toEqual([...BADGE_STATUS_TONES, ...BADGE_CATEGORY_TONES]);
  });

  it("renders the dot of a category tone in its own colour", () => {
    render(<Badge variant="dot" tone="category-2">Kind</Badge>);
    expect(badge("Kind").querySelector('[data-slot="badge-dot"]')?.className).toContain("bg-category-2-dot");
  });

  it("draws a category as a dot by default and a state as a tint; an explicit variant wins", () => {
    render(<><Badge tone="category-8">Kind</Badge><Badge tone="info">State</Badge><Badge tone="category-1" variant="soft">Soft kind</Badge><Badge tone="info" variant="dot">Dotted</Badge></>);
    expect(["Kind", "State", "Soft kind", "Dotted"].map((text) => badge(text).dataset.variant)).toEqual(["dot", "soft", "soft", "dot"]);
    expect(badge("State").querySelector('[data-slot="badge-dot"]')).toBeNull();
    // The class helper draws no dot, so it keeps the tint.
    expect(badgeVariants({ tone: "category-1" })).toContain("bg-badge-category-1");
  });

  it("plain is a dot and text without ring, fill or side padding", () => {
    render(<Badge tone="category-1" variant="plain">Kind</Badge>);
    expect(badge("Kind").querySelector('[data-slot="badge-dot"]')).toBeInTheDocument();
    expect(badge("Kind")).toHaveClass("border-transparent", "px-0");
    expect(badge("Kind").className).not.toMatch(/\bbg-|px-[1-9]/);
  });

  it("an icon replaces the dot of a category and stands before the text of a state, hidden from readers", () => {
    render(<><Badge tone="category-1" icon={<svg />}>Kind</Badge><Badge tone="success" icon={<svg />}>Done</Badge></>);
    for (const text of ["Kind", "Done"]) {
      expect(badge(text).querySelector('[data-slot="badge-dot"]')).toBeNull();
      expect(badge(text).firstElementChild).toHaveAttribute("aria-hidden", "true");
      expect(badge(text)).toHaveTextContent(new RegExp(`^${text}$`));
    }
    expect(badge("Kind").firstElementChild).toHaveClass("text-category-1");
  });

  it("ends long text in an ellipsis and never grows past its parent", () => {
    render(<Badge>{"Long "}{3}</Badge>);
    // Text alone stays directly in the badge; beside an icon or dot it needs its own box to be cut.
    expect(screen.getByText("Long 3")).toBe(badge("Long 3"));
    expect(badge("Long 3")).toHaveClass("max-w-full", "truncate", "inline-block");
    cleanup();
    render(<Badge tone="category-1">{"Long "}{3}</Badge>);
    expect(screen.getByText("Long 3")).toHaveClass("min-w-0", "truncate");
    expect(badge("Long 3")).toHaveClass("max-w-full", "inline-flex");
  });

  it("lets className override colours (legacy call sites)", () => {
    render(<Badge className="bg-warning/15 text-warning">Pending</Badge>);
    const element = badge("Pending");
    expect(element.className).toContain("bg-warning/15");
    expect(element.className).not.toContain("bg-badge-neutral");
  });
});
