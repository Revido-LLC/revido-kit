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
});
