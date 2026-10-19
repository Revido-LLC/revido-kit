// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { forwardRef, type AnchorHTMLAttributes } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarSection,
  SidebarToggle,
} from "./sidebar";

afterEach(cleanup);

/** Stand-in for a framework link (e.g. Next's Link): forwards ref + props to <a>. */
const AppLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>(function AppLink(props, ref) {
  return <a ref={ref} {...props} />;
});

function Shell({ collapsed, onCollapsedChange }: { collapsed?: boolean; onCollapsedChange?: (c: boolean) => void }) {
  return (
    <SidebarProvider defaultCollapsed={collapsed} onCollapsedChange={onCollapsedChange}>
      <Sidebar aria-label="Main">
        <SidebarHeader>
          <SidebarToggle />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Workspace">
            <SidebarItem href="/home" icon={<svg />} isActive>
              Home
            </SidebarItem>
            <SidebarItem asChild icon={<svg />} badge={3}>
              <AppLink href="/inbox">Inbox</AppLink>
            </SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="Manage">
            <SidebarSection icon={<svg />} label="Admin">
              <SidebarItem href="/admin/users">Users</SidebarItem>
            </SidebarSection>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarItem href="/settings" icon={<svg />}>
            Settings
          </SidebarItem>
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  );
}

const sidebar = () => document.querySelector<HTMLElement>('[data-slot="sidebar"]')!;
const panel = () => document.querySelector<HTMLElement>('[data-slot="sidebar-panel"]')!;

describe("Sidebar", () => {
  it("renders labelled groups and marks the current page", () => {
    render(<Shell />);
    expect(sidebar()).toHaveAttribute("data-state", "expanded");
    expect(screen.getByRole("region", { name: "Workspace" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Settings" })).not.toHaveAttribute("aria-current");
  });

  it("styles an app link via asChild and keeps its href and label", () => {
    render(<Shell />);
    const inbox = screen.getByRole("link", { name: /Inbox/ });
    expect(inbox).toHaveAttribute("href", "/inbox");
    expect(inbox).toHaveAttribute("data-slot", "sidebar-item");
    expect(inbox).toHaveTextContent("3");
  });

  it("collapses to an icon rail that keeps every accessible name", () => {
    const onCollapsedChange = vi.fn();
    render(<Shell onCollapsedChange={onCollapsedChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(sidebar()).toHaveAttribute("data-state", "collapsed");
    expect(panel()).toHaveAttribute("data-rail");
    // Labels become visually hidden, not removed.
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Workspace" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute("aria-expanded", "false");
  });

  it("peeks the full sidebar from a section icon in the rail; Escape closes it", () => {
    render(<Shell collapsed />);
    expect(screen.queryByRole("link", { name: "Users" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Admin" }));
    expect(sidebar()).toHaveAttribute("data-peeking", "true");
    expect(panel()).not.toHaveAttribute("data-rail");
    expect(screen.getByRole("link", { name: "Users" })).toBeInTheDocument();
    // Focus follows into the opened section header.
    expect(screen.getByRole("button", { name: "Admin" })).toHaveFocus();
    // Escape works from anywhere, even with focus outside the panel.
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(sidebar()).not.toHaveAttribute("data-peeking");
    expect(panel()).toHaveAttribute("data-rail");
    // …and focus returns to the rail icon that opened it.
    expect(screen.getByRole("button", { name: "Admin" })).toHaveFocus();
  });

  it("closes the peek on a press outside the panel", () => {
    render(
      <>
        <Shell collapsed />
        <main>Page</main>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Admin" }));
    fireEvent.pointerDown(screen.getByText("Page"));
    expect(sidebar()).not.toHaveAttribute("data-peeking");
  });

  it("closes the peek after navigating", () => {
    render(<Shell collapsed />);
    fireEvent.click(screen.getByRole("button", { name: "Admin" }));
    fireEvent.click(screen.getByRole("link", { name: /Inbox/ }));
    expect(sidebar()).not.toHaveAttribute("data-peeking");
  });

  it("expands and collapses a section in the full sidebar", () => {
    render(<Shell />);
    const admin = screen.getByRole("button", { name: "Admin" });
    expect(admin).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(admin);
    expect(admin).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Users" })).toBeInTheDocument();
  });
});
