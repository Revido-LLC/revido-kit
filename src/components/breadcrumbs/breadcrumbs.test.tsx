// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BreadcrumbParentContext } from "../../lib/breadcrumb-context";
import { Breadcrumbs } from "./breadcrumbs";

afterEach(cleanup);

const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};

const SHORT = [
  { label: "Projects", href: "/dash/projects" },
  { label: "Website redesign", href: "/dash/projects/42" },
  { label: "Tasks" },
];

const LONG = [
  { label: "Clients", href: "/dash/clients" },
  { label: "Acme", href: "/dash/clients/1" },
  { label: "Projects", href: "/dash/clients/1/projects" },
  { label: "Website", href: "/dash/clients/1/projects/42" },
  { label: "Tasks", href: "/dash/clients/1/projects/42/tasks" },
  { label: "REV-128" },
];

describe("Breadcrumbs", () => {
  it("discloses a clipped record UUID on the current crumb container", () => {
    const id = "12345678-1234-4234-8234-123456789abc";
    render(<Breadcrumbs items={[{ label: "A long project name" }, { label: id }]} />);
    expect(screen.getByText(id).closest("[title]")).toHaveAttribute("title", id);
  });
  it("breadcrumb items can act in place", () => {
    const onAction = vi.fn();
    render(<Breadcrumbs items={[{ label: "Acme", href: "/p" }, { label: "Messaging", onAction }, { label: "ACME-8" }]} />);
    press(screen.getByRole("button", { name: "Messaging" }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  it.each(["Enter", " "])("activates an in-place ancestor with the %s key", (key) => {
    const onAction = vi.fn();
    render(<Breadcrumbs items={[{ label: "Messaging", onAction }, { label: "ACME-8" }]} />);
    const crumb = screen.getByRole("button", { name: "Messaging" });
    fireEvent.keyDown(crumb, { key });
    fireEvent.keyUp(crumb, { key });
    expect(onAction).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "ACME-8" })).toHaveAttribute("aria-current", "page");
  });

  it("keeps in-place actions working in the overflow menu", () => {
    const onAction = vi.fn();
    render(<Breadcrumbs items={[LONG[0]!, { label: "Acme", onAction }, ...LONG.slice(2)]} />);
    fireEvent.click(screen.getByRole("button", { name: "Show hidden breadcrumbs" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Acme" }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  it("uses href navigation when an item has both href and onAction", () => {
    const onAction = vi.fn();
    render(<Breadcrumbs items={[{ label: "Messaging", href: "/project", onAction }, { label: "ACME-8" }]} />);
    expect(screen.getByRole("link", { name: "Messaging" })).toHaveAttribute("href", "/project");
    expect(screen.queryByRole("button", { name: "Messaging" })).toBeNull();
  });

  it("renders a navigation landmark with links and a current page", () => {
    render(<Breadcrumbs items={SHORT} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumbs" });
    const links = within(nav).getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(links[0]).toHaveAttribute("href", "/dash/projects");
    expect(links[2]).toHaveAttribute("aria-current", "page");
    expect(links[0]!.className).toContain("text-foreground-tertiary");
    expect(links[2]!.className).toContain("current:text-foreground");
  });

  it("keeps up to four items visible", () => {
    render(<Breadcrumbs items={LONG.slice(0, 4)} />);
    expect(screen.getAllByRole("link")).toHaveLength(4);
    expect(screen.queryByRole("button", { name: "Show hidden breadcrumbs" })).toBeNull();
  });

  it("collapses the middle of long trails into a menu", () => {
    render(<Breadcrumbs items={LONG} />);
    const visible = screen.getAllByRole("link").map((link) => link.textContent);
    expect(visible).toEqual(["Clients", "Tasks", "REV-128"]);
    fireEvent.click(screen.getByRole("button", { name: "Show hidden breadcrumbs" }));
    const items = within(screen.getByRole("menu")).getAllByRole("menuitem");
    expect(items.map((item) => item.textContent)).toEqual(["Acme", "Projects", "Website"]);
    expect(items[0]).toHaveAttribute("href", "/dash/clients/1");
    for (const item of items) {
      expect(item.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
      expect(item.querySelector('[data-slot="option-label"]')).toHaveClass("truncate");
    }
  });

  it("gives ancestors hover and press backgrounds and keeps the current page plain", () => {
    render(<Breadcrumbs items={SHORT} />);
    const link = screen.getByRole("link", { name: "Projects" });
    expect(link).toHaveClass("hover:bg-background-hover", "pressed:bg-background-active", "rounded-button");
    expect(screen.getByRole("link", { name: "Tasks" })).toHaveAttribute("aria-current", "page");
  });

  it("keeps every item a link when the trail holds only ancestors", () => {
    render(<Breadcrumbs endsAtCurrent={false} items={[{ label: "Projects", href: "/dash/projects" }]} />);
    const link = screen.getByRole("link", { name: "Projects" });
    expect(link).toHaveAttribute("href", "/dash/projects");
    expect(link).not.toHaveAttribute("aria-current");
    expect(link).not.toHaveAttribute("aria-disabled");
    // The separator before the page's own title follows the last ancestor.
    expect(link.parentElement?.querySelector("svg")).not.toBeNull();
  });
});

describe("Breadcrumbs size", () => {
  it("defaults to the compact type", () => {
    render(<Breadcrumbs items={SHORT} />);
    const nav = screen.getByRole("navigation");
    expect(nav).toHaveAttribute("data-size", "default");
    expect(nav.querySelector("ol")).toHaveClass("text-body");
  });

  it("large sets the page-title type on the trail, with and without a current page", () => {
    const { rerender } = render(<Breadcrumbs size="large" items={SHORT} />);
    expect(screen.getByRole("navigation").querySelector("ol")).toHaveClass("text-xl", "font-semibold");
    expect(screen.getByRole("link", { name: "Projects" })).toHaveClass("h-(--size-step-8)");
    rerender(<Breadcrumbs size="large" endsAtCurrent={false} items={SHORT} />);
    expect(screen.getByRole("navigation").querySelector("ol")).toHaveClass("text-xl", "font-semibold");
  });

  it("medium sits between the two", () => {
    render(<Breadcrumbs size="medium" items={LONG} />);
    expect(screen.getByRole("navigation").querySelector("ol")).toHaveClass("text-base", "font-semibold");
    expect(screen.getByRole("button", { name: "Show hidden breadcrumbs" })).toHaveClass("size-(--size-step-7)");
  });

  it("large sizes the overflow button too", () => {
    render(<Breadcrumbs size="large" items={LONG} />);
    expect(screen.getByRole("button", { name: "Show hidden breadcrumbs" })).toHaveClass("size-(--size-step-8)");
  });

  it("cuts a long name with an ellipsis and keeps an element as it is", () => {
    render(<Breadcrumbs items={[{ label: "A very long client name", href: "/a" }, { label: <b>Now</b> }]} />);
    expect(screen.getByText("A very long client name")).toHaveClass("min-w-0", "truncate");
    expect(screen.getByText("Now").tagName).toBe("B");
  });

  it.each(["back", "name"] as const)("shows only the way up as %s where the record names itself", (as) => {
    const items = [{ label: "Triage", href: "/triage" }, { label: "Acme", href: "/acme" }, { label: "REQ-1" }];
    const { container, rerender } = render(<BreadcrumbParentContext.Provider value={as}><Breadcrumbs items={items} /></BreadcrumbParentContext.Provider>);
    expect(screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")])).toEqual([["Acme", "/acme"]]);
    expect(container.querySelectorAll("svg")).toHaveLength(as === "back" ? 1 : 0);
    rerender(<BreadcrumbParentContext.Provider value={as}><Breadcrumbs items={[{ label: "REQ-1" }]} /></BreadcrumbParentContext.Provider>);
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});

it("lets a link of the trail be pressed 44px high on touch screens, so nothing cuts that off", () => {
  render(<Breadcrumbs items={[{ label: "Projects", href: "/projects" }, { label: "Website" }]} />);
  const link = screen.getByRole("link", { name: "Projects" });
  expect(link.className).toMatch(/pointer-coarse:(?:after|before):/);
  expect(link).not.toHaveClass("overflow-hidden", "truncate");
});

it("keeps the text of the first crumb on the page edge at every size, and lets a class of the app win", () => {
  const nav = () => screen.getByRole("navigation");
  for (const [size, breakout] of [["default", "-start-1.5"], ["medium", "-start-1.5"], ["large", "-start-2"]] as const) {
    render(<Breadcrumbs size={size} items={SHORT} />);
    expect(nav()).toHaveClass(breakout);
    cleanup();
  }
  render(<Breadcrumbs items={SHORT} className="start-0" />);
  expect(nav()).not.toHaveClass("-start-1.5");
});
