// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

afterEach(cleanup);

describe("Card", () => {
  it.each([["sm", "p-3"], ["md", "p-4"], ["lg", "p-(--card-inset)"]] as const)("padding=%s applies %s", (padding, cls) => {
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
    // One edge for the three parts: 24px, and 16px on a phone.
    expect(cls("card")).toContain("[--card-inset:var(--size-step-4)] md:[--card-inset:var(--size-step-6)]");
    expect(cls("card-header")).toContain("pt-(--card-inset,");
    expect(cls("card-header")).toMatch(/\bpb-4\b/);
    expect(cls("card-content")).toContain("pb-(--card-inset,");
    expect(cls("card-footer")).toContain("pb-(--card-inset,");
    for (const slot of ["card-header", "card-content", "card-footer"]) expect(cls(slot)).toContain("px-(--card-inset,");
  });

  it("lets a consumer override part padding without leftovers", () => {
    const { container } = render(<CardContent className="p-4">B</CardContent>);
    const cls = container.querySelector('[data-slot="card-content"]')?.className ?? "";
    expect(cls).toContain("p-4");
    expect(cls).not.toContain("--card-inset");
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

  it("puts a line under the header only when the table lies on the card itself", () => {
    render(<CardHeader data-testid="header"><CardTitle>Work</CardTitle></CardHeader>);
    const classes = screen.getByTestId("header").className.split(" ").filter((name) => name.includes("data-table"));
    expect(classes.length).toBeGreaterThan(0);
    for (const name of classes.filter((entry) => entry.includes(">[data-slot=data-table]"))) expect(name).toMatch(/^card-flush:.*:not\(\[data-slot=card-content\]\)>/);
  });

  it("moves two or more header actions below the text in a narrow card, and leaves one beside it", () => {
    const below = "@max-md/card-header:row-start-3";
    const { rerender } = render(<CardAction data-testid="action"><button>Add</button></CardAction>);
    expect(screen.getByTestId("action")).not.toHaveClass(below);
    rerender(<CardAction data-testid="action"><><button>Filter</button>{null}<button>Add</button></></CardAction>);
    expect(screen.getByTestId("action")).toHaveClass(below);
  });

  it("marks an action with two or more parts, which a narrow card puts under the title", () => {
    const { rerender } = render(<CardAction data-testid="action"><button>Add</button></CardAction>);
    expect(screen.getByTestId("action")).not.toHaveAttribute("data-several");
    rerender(<CardAction data-testid="action"><span>New</span><button>Add</button></CardAction>);
    expect(screen.getByTestId("action")).toHaveAttribute("data-several");
  });
});
