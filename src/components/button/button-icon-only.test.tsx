// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { Search } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./button";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

/**
 * jsdom cannot measure; e2e/search-trigger.spec.ts measures the icon's centre in a real render. These pin the contract
 * that makes the measurement hold: an icon-only button is marked and carries classes that win over a forced width or `justify-start`.
 */
describe("Button icon-only contract", () => {
  it.each(["icon-xs", "icon-sm", "icon", "icon-lg"] as const)("size %s is marked icon-only and centred", (size) => {
    render(<Button size={size} aria-label="Search"><Search /></Button>);
    const button = screen.getByRole("button", { name: "Search" });
    expect(button).toHaveAttribute("data-icon-only");
    expect(button.className).toContain("data-icon-only:justify-center");
    expect(button.className).toContain("data-icon-only:px-0");
  });

  it("a text-size button holding only a named icon is centred and squared, and warns in development", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<Button size="sm" aria-label="Search" className="w-9 justify-start"><Search /></Button>);
    const button = screen.getByRole("button", { name: "Search" });
    expect(button).toHaveAttribute("data-icon-only");
    expect(button.className).toContain("data-icon-only:aspect-square");
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"icon-sm"'));
  });

  it("a button with a label is never icon-only, even with an icon", () => {
    render(<Button size="sm" aria-label="Search"><Search /> Search</Button>);
    expect(screen.getByRole("button", { name: "Search" })).not.toHaveAttribute("data-icon-only");
  });

  it("text wrapped in an element is text, not an icon", () => {
    render(<Button size="sm" aria-label="Search"><span>Search</span></Button>);
    expect(screen.getByRole("button", { name: "Search" })).not.toHaveAttribute("data-icon-only");
  });

  it("an unnamed single-icon button is left alone (it needs an aria-label first)", () => {
    render(<Button size="sm"><Search /></Button>);
    expect(screen.getByRole("button")).not.toHaveAttribute("data-icon-only");
  });
});
