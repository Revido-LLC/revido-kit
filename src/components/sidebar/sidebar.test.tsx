// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { forwardRef, type AnchorHTMLAttributes } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { examples, meta } from "./sidebar.examples";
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
  SidebarTrigger,
  useSidebar,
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

function MobileProbe() {
  const { isMobile } = useSidebar();
  return <span data-testid={isMobile ? "mobile-probe" : "desktop-probe"}>{String(isMobile)}</span>;
}

function MobileShell() {
  return (
    <SidebarProvider>
      <SidebarTrigger className="inline-flex" />
      <MobileProbe />
      <Sidebar aria-label="Main">
        <SidebarHeader><SidebarToggle /></SidebarHeader>
        <SidebarContent>
          <SidebarGroup label="Workspace">
            <SidebarItem href="/home">Home</SidebarItem>
            <SidebarItem asChild><AppLink href="/inbox">Inbox</AppLink></SidebarItem>
            <SidebarItem onPress={() => {}}>Action</SidebarItem>
            <SidebarSection label="Admin"><SidebarItem href="/users">Users</SidebarItem></SidebarSection>
            <MobileProbe />
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}

describe("Sidebar", () => {
  it("hides its desktop aside below md", () => {
    render(<Shell />);
    expect(sidebar()).toHaveClass("max-md:hidden");
  });

  it("opens a labelled mobile dialog with its items from SidebarTrigger", () => {
    render(<MobileShell />);
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    const dialog = screen.getByRole("dialog", { name: "Main" });
    expect(within(dialog).getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: "Inbox" })).toBeInTheDocument();
  });

  it.each(["Home", "Inbox", "Action"])("closes the mobile dialog after pressing %s", async (name) => {
    render(<MobileShell />);
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    const dialog = screen.getByRole("dialog", { name: "Main" });
    fireEvent.click(within(dialog).getByRole(name === "Action" ? "button" : "link", { name }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Main" })).not.toBeInTheDocument());
  });

  it("renders a mobile close toggle that closes the dialog", async () => {
    render(<MobileShell />);
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    const dialog = screen.getByRole("dialog", { name: "Main" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Close navigation" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Main" })).not.toBeInTheDocument());
  });

  it("marks only the sheet copy as mobile in context", () => {
    render(<MobileShell />);
    expect(screen.getAllByTestId("desktop-probe")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(screen.getAllByTestId("desktop-probe")).toHaveLength(2);
    expect(within(screen.getByRole("dialog", { name: "Main" })).getByTestId("mobile-probe")).toHaveTextContent("true");
  });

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

describe("Sidebar examples", () => {
  it("keeps an expand control in the rail after collapsing the expanded example", () => {
    render(examples[0]!.render());

    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(sidebar()).toHaveAttribute("data-state", "collapsed");

    const expand = screen.getByRole("button", { name: "Expand sidebar" });
    expect(expand).toBeInTheDocument();
    expect(expand).not.toHaveClass("group-data-rail/sidebar:hidden");
    expect(sidebar().querySelector('[data-slot="sidebar-header"]')?.children).toHaveLength(1);

    fireEvent.click(expand);
    expect(sidebar()).toHaveAttribute("data-state", "expanded");
    expect(screen.getByText("Acme")).toBeVisible();
  });

  it("shows an expand control when the icon rail example starts collapsed", () => {
    render(examples[1]!.render());

    expect(sidebar()).toHaveAttribute("data-state", "collapsed");
    const expand = screen.getByRole("button", { name: "Expand sidebar" });
    expect(expand).toBeInTheDocument();
    expect(expand).not.toHaveClass("group-data-rail/sidebar:hidden");
    expect(sidebar().querySelector('[data-slot="sidebar-header"]')?.children).toHaveLength(1);
  });

  it("drives the real Kit sidebar from the playground `collapsed` control, without remounting", () => {
    const setValues = vi.fn();
    const { rerender } = render(meta.playground!({ collapsed: false }, setValues));
    const before = sidebar();
    expect(before).toHaveAttribute("data-state", "expanded");

    rerender(meta.playground!({ collapsed: true }, setValues));
    // Same <aside> node: the width transitions instead of snapping on a remount.
    expect(sidebar()).toBe(before);
    expect(sidebar()).toHaveAttribute("data-state", "collapsed");
  });

  it("writes the sidebar's own toggle back to the playground control", () => {
    const setValues = vi.fn();
    render(meta.playground!({ collapsed: false }, setValues));

    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(setValues).toHaveBeenCalledWith({ collapsed: true });
  });
});
