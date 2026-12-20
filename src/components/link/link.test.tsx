// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RouterProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Link } from "./link";

afterEach(cleanup);

describe("Link", () => {
  it("renders an in-app link with primary text and no new-tab behaviour", () => {
    render(<Link href="/dash/projects">Projects</Link>);
    const link = screen.getByRole("link", { name: "Projects" });
    expect(link).toHaveAttribute("href", "/dash/projects");
    expect(link).not.toHaveAttribute("target");
    expect(link.className).toContain("text-primary-text");
  });

  it.each(["default", "subtle"] as const)("grows a currentColor underline on hover/press and dims on press (%s)", (variant) => {
    render(
      <Link href="/dash/projects" variant={variant}>
        Projects
      </Link>,
    );
    const classes = screen.getByRole("link", { name: "Projects" }).className.split(" ");
    // React Aria variants (data-hovered / data-pressed), not the non-existent `hovered:`.
    expect(classes).toContain("bg-[linear-gradient(currentColor,currentColor)]");
    expect(classes).toContain("bg-size-[0%_1px]");
    expect(classes).toContain("hover:bg-size-[100%_1px]");
    expect(classes).toContain("pressed:bg-size-[100%_1px]");
    expect(classes).toContain("pressed:opacity-70");
    expect(classes).toContain("transition-[color,background-color,opacity,background-size,box-shadow]");
    expect(classes).toContain("motion-reduce:transition-none");
    // No instant text-decoration underline.
    expect(classes).not.toContain("hover:underline");
    expect(classes).not.toContain("pressed:underline");
    expect(classes).not.toContain("hovered:underline");
  });

  it("navigates through the Kit router", () => {
    const navigate = vi.fn();
    render(
      <RouterProvider navigate={navigate}>
        <Link href="/dash/leads">Leads</Link>
      </RouterProvider>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Leads" }));
    expect(navigate).toHaveBeenCalledWith("/dash/leads", undefined);
  });

  it("keeps the keyboard focus treatment on unadorned navigation", () => {
    render(<Link href="/" underline={false}>Home</Link>);
    const link = screen.getByRole("link", { name: "Home" });
    expect(link.className).not.toContain("linear-gradient");
    expect(link).toHaveClass("focus-visible:ring-3", "pressed:opacity-70");
    expect(link).not.toHaveAttribute("underline");
  });

  it("opens absolute URLs in a new tab with rel and an icon", () => {
    render(<Link href="https://example.com/docs">Docs</Link>);
    const link = screen.getByRole("link", { name: /Docs/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveTextContent("(opens in a new tab)");
    expect(link.querySelector("svg")).not.toBeNull();
  });

  it("supports the subtle variant and opting out of external treatment", () => {
    render(
      <Link href="https://revido.co/dash" external={false} variant="subtle">
        Dashboard
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Dashboard" });
    expect(link).not.toHaveAttribute("target");
    expect(link).toHaveAttribute("data-variant", "subtle");
    expect(link.className).toContain("text-foreground-secondary");
  });

  it("exposes a swift color transition and distinct hover/pressed/disabled states", () => {
    render(<Link href="/dash">Dashboard</Link>);
    const classes = screen.getByRole("link", { name: "Dashboard" }).className.split(" ");
    expect(classes).toContain("hover:text-primary-text-hover");
    expect(classes).toContain("pressed:opacity-70");
    expect(classes).toContain("active:opacity-70");
    expect(classes).toContain("disabled:pointer-events-none");
    expect(classes).toContain("duration-(--duration-fast)");
    expect(classes).toContain("ease-standard");
  });

  it.each([
    ["label", ["text-xs", "font-medium", "leading-none"]],
    ["xs", ["text-xs", "leading-4"]],
    ["md", ["text-sm", "leading-5"]],
  ] as const)("applies the %s size scale", (size, expected) => {
    render(<Link href="/dash" size={size}>Dashboard</Link>);
    const link = screen.getByRole("link", { name: "Dashboard" });
    expect(link).toHaveAttribute("data-size", size);
    expect(link.className.split(" ")).toEqual(expect.arrayContaining([...expected]));
  });

  it("defaults to inheriting the surrounding type scale", () => {
    render(<Link href="/dash">Dashboard</Link>);
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("data-size", "inherit");
  });
});
