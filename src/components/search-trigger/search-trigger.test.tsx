// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PageBar } from "../page/page-bar";
import { PageProvider } from "../page/page-context";
import { SearchTrigger } from "./search-trigger";

afterEach(cleanup);

/**
 * jsdom has no layout or container queries: e2e/search-trigger.spec.ts measures that the collapsed icon is centred in its
 * box and that the trigger expands with its container. These pin the markup and class contract that measurement relies on.
 */
describe("SearchTrigger", () => {
  it("is named by its label at every width and opens on press", () => {
    const onPress = vi.fn();
    render(<SearchTrigger label="Search Revido" shortcut="mod+k" onPress={onPress} />);
    const button = screen.getByRole("button", { name: "Search Revido" });
    expect(button).toHaveAttribute("aria-haspopup", "dialog");
    fireEvent.click(button);
    expect(onPress).toHaveBeenCalledOnce();
  });

  it("is exactly an icon-sm outline Button when collapsed: square, centred, no padding", () => {
    render(<SearchTrigger label="Search" />);
    const button = screen.getByRole("button", { name: "Search" });
    expect(button).toHaveAttribute("data-search-trigger");
    expect(button).toHaveAttribute("data-size", "icon-sm");
    expect(button).toHaveAttribute("data-variant", "outline");
    expect(button.className).toContain("size-control-height-sm");
    expect(button.className).toContain("data-icon-only:justify-center");
    // Padding and start-justification exist only behind the container query.
    for (const token of button.className.split(/\s+/)) if (/^(px-|justify-start|gap-2)/.test(token)) throw new Error(`unconditional ${token}`);
  });

  it("shows the label and the shortcut only from its container's expand width", () => {
    render(<SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom="3xl" width="lg" />);
    const button = screen.getByRole("button", { name: "Search Revido" });
    expect(button.className).toContain("@3xl:justify-start!");
    expect(button.className).toContain("@3xl:w-(--size-step-80)");
    expect(button.className).toContain("@3xl:px-3!");
    expect(button.querySelector('[data-slot="search-trigger-label"]')?.className).toContain("hidden");
    expect(button.querySelector('[data-slot="search-trigger-label"]')?.className).toContain("@3xl:inline");
    const hint = button.querySelector('[data-slot="search-trigger-shortcut"]')!;
    expect(hint).toHaveAttribute("aria-hidden", "true");
    expect(hint.className).toContain("hidden");
    expect(hint.className).toContain("@3xl:inline-flex");
  });

  it("uses logical alignment only", () => {
    const { container } = render(<SearchTrigger label="Search" shortcut="mod+k" />);
    expect(container.innerHTML).not.toMatch(/\b(ml-|mr-|pl-|pr-|text-left|text-right|left-|right-)/);
  });

  it("omits the hint when there is no shortcut", () => {
    render(<SearchTrigger label="Search" />);
    expect(document.querySelector('[data-slot="search-trigger-shortcut"]')).toBeNull();
  });

  it("is a first-class PageBar slot that leaves only on the narrowest bars", () => {
    render(<PageProvider><PageBar crumbs={[{ label: "Invoices" }]} search={<SearchTrigger label="Search Revido" />} trailing={<button>Account</button>} /></PageProvider>);
    const item = screen.getByRole("button", { name: "Search Revido" }).closest('[data-slot="page-bar-item"]')!;
    expect(item).toHaveAttribute("data-priority", "high");
    expect(item.className).toContain("@max-[22rem]/page-bar:hidden");
    // Keyboard order: search before the app's trailing controls.
    expect(screen.getByRole("button", { name: "Search Revido" }).compareDocumentPosition(screen.getByRole("button", { name: "Account" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
