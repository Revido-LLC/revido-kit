// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

afterEach(cleanup);

describe("Card", () => {
  it("right-aligns footer actions", () => {
    const { container } = render(<CardFooter>Actions</CardFooter>);
    expect(container.querySelector('[data-slot="card-footer"]')?.className).toContain("justify-end");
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
    for (const token of ["rounded-card", "bg-card", "border-border", "shadow-card"]) {
      expect(card.className).toContain(token);
    }
  });

  it("adds a hover border for the interactive variant", () => {
    render(<Card variant="interactive">Body</Card>);
    const card = screen.getByText("Body");
    expect(card.getAttribute("data-variant")).toBe("interactive");
    expect(card.className).toContain("hover:border-border-strong");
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
