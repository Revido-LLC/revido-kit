// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

afterEach(cleanup);

describe("Card", () => {
  it.each([["sm", "p-3"], ["md", "p-4"], ["lg", "p-6"]] as const)("padding=%s applies %s", (padding, cls) => {
    render(<Card padding={padding}>x</Card>);
    const card = screen.getByText("x");
    expect(card).toHaveClass(cls);
    expect(card).toHaveAttribute("data-padding", padding);
  });
  it("has no padding class by default", () => {
    render(<Card>x</Card>);
    const card = screen.getByText("x");
    expect(card.className).not.toMatch(/(^|\s)p-\d/);
    expect(card).toHaveAttribute("data-padding", "none");
  });
  it.each([2, 3] as const)("preserves a stored module edge at width %s", (width) => {
    render(<Card accent={{ color: "#4460e6", width }}>Module</Card>);
    const card = screen.getByText("Module");
    expect(card.style.getPropertyValue("--card-accent")).toBe("#4460e6");
    expect(card).toHaveClass(`border-s-${width}`, "border-s-(--card-accent)", "bg-background-raised");
  });
  it("preserves a brand-preview pair through scoped variables on the card or header", () => {
    const colors = { background: "#4460e6", foreground: "#ffffff" };
    const view = render(<Card colors={colors}>Brand preview</Card>);
    const card = screen.getByText("Brand preview");
    expect(card.style.getPropertyValue("--card-brand-background")).toBe(colors.background);
    expect(card.style.getPropertyValue("--card-brand-foreground")).toBe(colors.foreground);
    expect(card).toHaveClass("bg-(--card-brand-background)", "text-(--card-brand-foreground)");
    view.rerender(<Card><CardHeader colors={colors}>Brand header</CardHeader><CardContent>Ordinary content</CardContent></Card>);
    expect(screen.getByText("Brand header").style.getPropertyValue("--card-brand-background")).toBe(colors.background);
    expect(view.container.firstChild).toHaveClass("bg-background-raised", "text-card-foreground");
    expect(screen.getByText("Ordinary content").style.getPropertyValue("--card-brand-background")).toBe("");
  });
  it("right-aligns footer actions", () => {
    const { container } = render(<CardFooter>Actions</CardFooter>);
    expect(container.querySelector('[data-slot="card-footer"]')?.className).toContain("justify-end");
  });
  it("gives header, body and footer real vertical padding", () => {
    const { container } = render(
      <Card>
        <CardHeader>H</CardHeader>
        <CardContent>B</CardContent>
        <CardFooter>F</CardFooter>
      </Card>,
    );
    const cls = (slot: string) => container.querySelector(`[data-slot="${slot}"]`)?.className ?? "";
    expect(cls("card")).not.toMatch(/\bp[yt]?-\d/);
    expect(cls("card-header")).toMatch(/\bpt-6\b/);
    expect(cls("card-header")).toMatch(/\bpb-4\b/);
    expect(cls("card-content")).toMatch(/\bpb-6\b/);
    expect(cls("card-footer")).toMatch(/\bpb-6\b/);
    for (const slot of ["card-header", "card-content", "card-footer"]) expect(cls(slot)).toMatch(/\bpx-6\b/);
  });

  it("lets a consumer override part padding without leftovers", () => {
    const { container } = render(<CardContent className="p-4">B</CardContent>);
    const cls = container.querySelector('[data-slot="card-content"]')?.className ?? "";
    expect(cls).toContain("p-4");
    expect(cls).not.toMatch(/\bpx-6\b|\bpb-6\b/);
  });

  it("keeps the shadcn data-slot anatomy", () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Description</CardDescription>
          <CardAction>Action</CardAction>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );
    const slots = [...container.querySelectorAll("[data-slot]")].map((el) => el.getAttribute("data-slot"));
    expect(slots).toEqual([
      "card",
      "card-header",
      "card-title",
      "card-description",
      "card-action",
      "card-content",
      "card-footer",
    ]);
  });

  it("uses Kit surface tokens", () => {
    render(<Card>Body</Card>);
    const card = screen.getByText("Body");
    for (const token of ["rounded-card", "bg-background-raised", "border-border", "shadow-card"]) {
      expect(card.className).toContain(token);
    }
  });

  it("adds hover border for the interactive variant", () => {
    render(<Card variant="interactive">Body</Card>);
    const card = screen.getByText("Body");
    expect(card.getAttribute("data-variant")).toBe("interactive");
    expect(card.className).toContain("hover:border-border-strong");
    expect(card.className).toContain("active:bg-background-hover");
    expect(card.className).toContain("focus-within:ring-2");
    expect(card.className).toContain("focus-within:border-ring");
  });

  it("forwards DOM props and lets className win", () => {
    render(
      <Card id="c" className="rounded-none" onClick={() => {}}>
        Body
      </Card>,
    );
    const card = screen.getByText("Body");
    expect(card.id).toBe("c");
    expect(card.className).toContain("rounded-none");
    expect(card.className).not.toContain("rounded-card");
  });
});
