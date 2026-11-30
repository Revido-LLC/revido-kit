// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { CardFooter } from "../card/card";
import { DialogFooter } from "../dialog/dialog";
import { ActionRow, orderActions } from "./action-row";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const labels = () => screen.getAllByRole("button").map((button) => button.textContent);

describe("ActionRow", () => {
  it("renders one end-aligned wrapping row", () => {
    const { container } = render(<ActionRow stack="never"><Button>Save</Button></ActionRow>);
    const row = container.firstElementChild!;
    expect(row).toHaveAttribute("data-slot", "action-row");
    expect(row).toHaveClass("flex", "flex-wrap", "justify-end", "gap-2");
  });

  it("moves the primary action last and the destructive one before it, keeping the rest in place", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<ActionRow><Button>Save</Button><Button variant="danger">Delete</Button><Button variant="secondary">Cancel</Button><Button variant="ghost">Help</Button></ActionRow>);
    expect(labels()).toEqual(["Cancel", "Help", "Delete", "Save"]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("primary action must come last"));
  });

  it("treats a Button without a variant as primary and ranks inside fragments", () => {
    render(<ActionRow><><Button>Send</Button></><Button variant="outline">Preview</Button></ActionRow>);
    expect(labels()).toEqual(["Preview", "Send"]);
  });

  it("leaves a correct order untouched and silent", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<ActionRow><Button variant="secondary">Cancel</Button><Button>Save</Button></ActionRow>);
    expect(labels()).toEqual(["Cancel", "Save"]);
    expect(warn).not.toHaveBeenCalled();
  });

  it("warns about a second primary action", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<ActionRow><Button>One</Button><Button variant="primary">Two</Button></ActionRow>);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("more than one primary"));
  });

  it("ignores non-button children and false values", () => {
    expect(orderActions([<span key="a">hint</span>, false, null, <Button key="b" variant="secondary">x</Button>]).length).toBe(2);
  });

  it("puts the helper first at the inline start, the actions after it", () => {
    const { container } = render(<ActionRow helper="Saved just now"><Button variant="secondary">Cancel</Button><Button>Save</Button></ActionRow>);
    const body = container.querySelector('[data-slot="action-row-body"]')!;
    expect(body.children[0]).toHaveAttribute("data-slot", "action-row-helper");
    expect(body.children[0]).toHaveTextContent("Saved just now");
    expect(body.children[1]).toHaveClass("justify-end");
    expect(body).toHaveClass("justify-end");
    expect(labels()).toEqual(["Cancel", "Save"]);
  });

  it("is a query container that stacks full width only in auto mode", () => {
    const { container, rerender } = render(<ActionRow><Button>Save</Button></ActionRow>);
    expect(container.firstElementChild).toHaveClass("@container/action-row");
    expect(container.querySelector('[data-slot="action-row-body"]')?.className).toContain("@max-xs/action-row:flex-col");
    rerender(<ActionRow stack="never"><Button>Save</Button></ActionRow>);
    expect(container.firstElementChild).not.toHaveClass("@container/action-row");
    expect(container.innerHTML).not.toContain("@max-xs/action-row");
  });

  it("names a group and uses logical alignment only", () => {
    const { container } = render(<ActionRow aria-label="Invoice actions" helper="x"><Button>Save</Button></ActionRow>);
    expect(container.firstElementChild).toHaveAttribute("role", "group");
    expect(container.innerHTML).not.toMatch(/\b(ml|mr|pl|pr|text-left|text-right)-/);
  });
});

describe("footers are action rows", () => {
  it("CardFooter orders actions and shows a helper", () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<CardFooter helper="Last sent 12 Nov"><Button>Create</Button><Button variant="outline">Open</Button></CardFooter>);
    expect(labels()).toEqual(["Open", "Create"]);
    expect(screen.getByText("Last sent 12 Nov")).toBeInTheDocument();
  });
  it("DialogFooter orders actions and keeps its slot and inset", () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { container } = render(<DialogFooter><Button>Confirm</Button><Button variant="secondary">Cancel</Button></DialogFooter>);
    expect(labels()).toEqual(["Cancel", "Confirm"]);
    expect(container.firstElementChild).toHaveAttribute("data-slot", "dialog-footer");
    expect(container.firstElementChild).toHaveClass("px-5", "pb-5");
  });
});
