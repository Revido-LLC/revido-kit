// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { forwardRef, type AnchorHTMLAttributes } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Popover, PopoverTrigger } from "../popover/popover";
import { examples, meta } from "./sidebar.examples";
import {
  Sidebar,
  SidebarAccount,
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
  it("keeps a reasoned disabled row focusable and labels a pinned badge and trailing state", () => {
    const onPress = vi.fn();
    render(<SidebarProvider><Sidebar aria-label="Rev"><SidebarContent><SidebarGroup label="Recents"><SidebarItem onPress={onPress} icon={<svg />} isDisabled disabledReason="Preview paused" badge={<svg />} badgeLabel="Pinned" trailing={<span>Today</span>} trailingLabel="Updated today">Portal access overview</SidebarItem></SidebarGroup></SidebarContent></Sidebar></SidebarProvider>);
    const item = screen.getByRole("button", { name: /Portal access overview/ });
    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(item).toHaveAccessibleDescription("Preview paused");
    expect(item).toHaveClass("pointer-coarse:min-h-(--size-step-11)", "aria-disabled:hover:bg-transparent", "aria-disabled:hover:text-sidebar-foreground");
    expect(item).toHaveAccessibleName(/Pinned/);
    expect(screen.getByLabelText("Updated today")).toBeInTheDocument();
    fireEvent.click(item);
    expect(onPress).not.toHaveBeenCalled();
  });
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

  it("sets the item height for the whole sidebar, footer included", () => {
    const { container, rerender } = render(<SidebarProvider><Sidebar><SidebarFooter><SidebarItem href="/home">Home</SidebarItem></SidebarFooter></Sidebar></SidebarProvider>);
    const panel = container.querySelector("[data-slot=sidebar-panel]");
    expect(panel).toHaveAttribute("data-item-size", "md");
    rerender(<SidebarProvider><Sidebar itemSize="lg"><SidebarFooter><SidebarItem href="/home">Home</SidebarItem></SidebarFooter></Sidebar></SidebarProvider>);
    expect(panel).toHaveAttribute("data-item-size", "lg");
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass("h-control", "group-data-[item-size=lg]/sidebar:h-row");
  });

  it("renders labelled groups and marks the current page", () => {
    render(<Shell />);
    expect(sidebar()).toHaveAttribute("data-state", "expanded");
    expect(screen.getByRole("region", { name: "Workspace" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("data-selected", "true");
    expect(screen.getByRole("link", { name: "Settings" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Settings" })).not.toHaveAttribute("data-selected");
  });

  it("styles an app link via asChild and keeps its href and label", () => {
    render(<Shell />);
    const inbox = screen.getByRole("link", { name: /Inbox/ });
    expect(inbox).toHaveAttribute("href", "/inbox");
    expect(inbox).toHaveAttribute("data-slot", "sidebar-item");
    expect(inbox).toHaveTextContent("3");
    expect(inbox).toHaveClass(
      "hover:bg-background-hover",
      "aria-disabled:hover:bg-transparent",
      "aria-disabled:hover:text-sidebar-foreground",
      "transition-[background-color,color]",
      "duration-(--duration-fast)",
      "ease-standard",
      "motion-reduce:transition-none",
    );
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

function MotionShell({ active = "Home", collapsed = false, expanded = true, positionedGroup = false }: {
  active?: string;
  collapsed?: boolean;
  expanded?: boolean;
  positionedGroup?: boolean;
}) {
  return (
    <SidebarProvider collapsed={collapsed}>
      <Sidebar aria-label="Main">
        <SidebarContent>
          <SidebarGroup label="Workspace">
            <SidebarItem href="/home" icon={<svg />} isActive={active === "Home"}>Home</SidebarItem>
            <SidebarItem asChild icon={<svg />} isActive={active === "Inbox"}><AppLink href="/inbox">Inbox</AppLink></SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="Manage" className={positionedGroup ? "relative" : undefined}>
            <SidebarSection label="Admin" icon={<svg />} isActive={active === "Users"} defaultExpanded={expanded}>
              <SidebarItem href="/admin/users" icon={<svg />} isActive={active === "Users"}>Users</SidebarItem>
            </SidebarSection>
          </SidebarGroup>
          <SidebarGroup label="Delivery">
            <SidebarItem href="/projects" icon={<svg />} isActive={active === "Projects"}>Projects</SidebarItem>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}

describe("SidebarContent sliding indicator", () => {
  // Like the Tabs tests, supply layout that jsdom cannot compute. Offsets are
  // relative to the actual positioned parent, including nested groups.
  const restore: Array<() => void> = [];
  const stub = (prop: "offsetLeft" | "offsetTop" | "offsetWidth" | "offsetHeight" | "offsetParent", read: (element: HTMLElement) => number | Element | null) => {
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop);
    Object.defineProperty(HTMLElement.prototype, prop, { configurable: true, get() { return read(this as HTMLElement); } });
    restore.push(() => (original ? Object.defineProperty(HTMLElement.prototype, prop, original) : delete (HTMLElement.prototype as unknown as Record<string, unknown>)[prop]));
  };
  const geometry = (element: HTMLElement) => {
    const rail = element.closest('[data-slot="sidebar-panel"]')?.hasAttribute("data-rail");
    const label = element.textContent ?? "";
    const isNested = label === "Users";
    const positioned = isNested && element.closest('[data-slot="sidebar-group"]')?.classList.contains("relative");
    const expanded = element.closest("nav")?.querySelector('[aria-controls][aria-expanded="true"]');
    const top = ({ Home: 28, Inbox: 62, Users: 136, Projects: expanded ? 198 : 164 } as Record<string, number>)[label] ?? 0;
    return {
      left: positioned ? 26 : isNested ? 34 : 8,
      top: positioned ? 36 : rail ? ({ Home: 8, Inbox: 42, Projects: 110 } as Record<string, number>)[label] ?? 76 : top,
      width: rail ? 32 : isNested ? 178 : 204,
      height: isNested ? 28 : 32,
    };
  };
  const setup = () => {
    const isItem = (element: HTMLElement) => element.dataset.slot === "sidebar-item";
    const isPositionedGroup = (element: HTMLElement) => element.dataset.slot === "sidebar-group" && element.classList.contains("relative");
    stub("offsetLeft", (element) => isItem(element) ? geometry(element).left : isPositionedGroup(element) ? 8 : 0);
    stub("offsetTop", (element) => isItem(element) ? geometry(element).top : isPositionedGroup(element) ? 100 : 0);
    stub("offsetWidth", (element) => isItem(element) ? geometry(element).width : 0);
    stub("offsetHeight", (element) => isItem(element) ? geometry(element).height : 0);
    stub("offsetParent", (element) => {
      const group = element.closest('[data-slot="sidebar-group"]');
      if (isItem(element) && group?.classList.contains("relative")) return group;
      return element.dataset.slot === "sidebar-content" ? null : element.closest("nav");
    });
  };
  afterEach(() => { while (restore.length) restore.pop()?.(); });
  const indicator = () => document.querySelector<HTMLElement>('[data-slot="sidebar-indicator"]');
  const settle = () => act(async () => { await new Promise((resolve) => requestAnimationFrame(() => resolve(null))); });

  it("renders one decorative active surface without sliding on first render", () => {
    setup();
    render(<MotionShell />);
    const pill = indicator();
    expect(document.querySelectorAll('[data-slot="sidebar-indicator"]')).toHaveLength(1);
    expect(pill).toHaveAttribute("aria-hidden", "true");
    expect(pill).toHaveClass("pointer-events-none", "absolute", "rounded-control", "bg-sidebar-accent", "shadow-sidebar-accent");
    expect(pill?.style.width).toBe("204px");
    expect(pill?.style.height).toBe("32px");
    expect(pill?.style.transform).toBe("translate(8px, 28px)");
    expect(pill?.className).not.toContain("transition-");
    expect(document.querySelector('[data-slot="sidebar-content"]')).toHaveAttribute("data-pill");
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass("relative", "z-raised", "shadow-sidebar-accent", "group-data-pill/sidebar-nav:bg-transparent", "group-data-pill/sidebar-nav:shadow-none");
    expect(screen.getByRole("link", { name: "Inbox" })).toHaveClass("hover:bg-background-hover");
    expect(screen.getByRole("link", { name: "Inbox" })).not.toHaveClass("transition-colors");
  });

  it("slides on route selection changes, across groups, and resizes for nested items", async () => {
    setup();
    const view = render(<MotionShell />);
    const first = indicator();
    await settle();
    view.rerender(<MotionShell active="Inbox" />);
    await waitFor(() => expect(indicator()?.style.transform).toBe("translate(8px, 62px)"));
    expect(indicator()).toBe(first);
    expect(screen.getByRole("link", { name: "Inbox" })).toHaveAttribute("data-selected", "true");
    expect(screen.getByRole("link", { name: "Inbox" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("data-selected");
    expect(indicator()?.className).toContain("transition-[transform,width,height]");
    expect(indicator()).toHaveClass("duration-(--duration-base)", "ease-emphasized", "motion-reduce:transition-none");

    view.rerender(<MotionShell active="Projects" />);
    await waitFor(() => expect(indicator()?.style.transform).toBe("translate(8px, 198px)"));
    view.rerender(<MotionShell active="Users" />);
    await waitFor(() => expect(indicator()?.style.transform).toBe("translate(34px, 136px)"));
    expect(indicator()?.style.width).toBe("178px");
    expect(indicator()?.style.height).toBe("28px");
    expect(document.querySelectorAll('[data-slot="sidebar-indicator"]')).toHaveLength(1);
  });

  it("measures nested positioned groups in the nav's coordinates", () => {
    setup();
    render(<MotionShell active="Users" positionedGroup />);
    expect(indicator()?.style.transform).toBe("translate(34px, 136px)");
  });

  it("hides the indicator when the selected page's section closes and restores it when opened", async () => {
    setup();
    render(<MotionShell active="Users" />);
    expect(indicator()).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Admin" }));
    await waitFor(() => expect(indicator()).toBeNull());
    expect(document.querySelector('[data-slot="sidebar-content"]')).not.toHaveAttribute("data-pill");
    expect(screen.queryByRole("link", { name: "Users" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Admin" }));
    await waitFor(() => expect(indicator()?.style.transform).toBe("translate(34px, 136px)"));
  });

  it("does not show an indicator for an initially collapsed active section", async () => {
    setup();
    render(<MotionShell active="Users" expanded={false} />);
    expect(indicator()).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Admin" }));
    await waitFor(() => expect(indicator()).not.toBeNull());
    expect(indicator()?.className).not.toContain("transition-");
  });

  it("remeasures the active item below a section when the section opens or closes", async () => {
    setup();
    render(<MotionShell active="Projects" />);
    expect(indicator()?.style.transform).toBe("translate(8px, 198px)");
    fireEvent.click(screen.getByRole("button", { name: "Admin" }));
    await waitFor(() => expect(indicator()?.style.transform).toBe("translate(8px, 164px)"));
    fireEvent.click(screen.getByRole("button", { name: "Admin" }));
    await waitFor(() => expect(indicator()?.style.transform).toBe("translate(8px, 198px)"));
  });

  it("uses a centered square in the rail and remeasures when expanding", async () => {
    setup();
    const view = render(<MotionShell active="Inbox" collapsed />);
    expect(indicator()?.style.transform).toBe("translate(8px, 42px)");
    expect(indicator()?.style.width).toBe("32px");
    expect(indicator()?.style.height).toBe("32px");
    view.rerender(<MotionShell active="Inbox" />);
    await waitFor(() => expect(indicator()?.style.width).toBe("204px"));
    expect(indicator()?.style.transform).toBe("translate(8px, 62px)");
  });

  it("scrolls with the items by anchoring the indicator inside the scroll container", () => {
    setup();
    render(<MotionShell active="Projects" />);
    const nav = screen.getByRole("navigation");
    expect(nav).toHaveClass("relative", "isolate", "overflow-y-auto");
    expect(indicator()?.parentElement).toBe(nav);
    nav.scrollTop = 100;
    fireEvent.scroll(nav);
    expect(indicator()?.style.transform).toBe("translate(8px, 198px)");
  });

  it("draws the theme's marker once: on the moving surface, or on the current item until that is measured", () => {
    const marker = "before:w-(--sidebar-marker)";
    const { unmount } = render(<MotionShell />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass(marker);
    expect(screen.getByRole("link", { name: "Inbox" })).not.toHaveClass(marker);
    unmount();
    setup();
    render(<MotionShell />);
    expect(indicator()).toHaveClass(marker);
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass("group-data-pill/sidebar-nav:before:hidden");
  });

  it("keeps the static active surface when layout is unavailable", () => {
    render(<MotionShell />);
    expect(indicator()).toBeNull();
    expect(screen.getByRole("navigation")).not.toHaveAttribute("data-pill");
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass("bg-sidebar-accent");
  });

  it("marks a view switched on the same page as the current item, not the current page", () => {
    render(
      <SidebarProvider>
        <Sidebar aria-label="Mail">
          <SidebarContent>
            <SidebarItem aria-current="true" onPress={() => {}}>Inbox</SidebarItem>
            <SidebarItem asChild><a href="/sent" aria-current="true">Sent</a></SidebarItem>
            <SidebarItem asChild><a href="/later" aria-current>Later</a></SidebarItem>
            <SidebarItem isActive aria-current="true" onPress={() => {}}>Drafts</SidebarItem>
            <SidebarItem isActive={false} aria-current="true" onPress={() => {}}>Spam</SidebarItem>
            <SidebarItem isActive onPress={() => {}}>Archive</SidebarItem>
            <SidebarItem asChild><a href="/bin" aria-current="false">Bin</a></SidebarItem>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    const item = (name: string) => screen.getByText(name).closest("[data-slot=sidebar-item]")!;
    for (const name of ["Inbox", "Sent", "Later", "Drafts"]) {
      expect(item(name), name).toHaveAttribute("aria-current", "true");
      expect(item(name), name).toHaveAttribute("data-active");
    }
    expect(item("Archive")).toHaveAttribute("aria-current", "page");
    for (const name of ["Spam", "Bin"]) expect(item(name), name).not.toHaveAttribute("data-active");
    expect(item("Spam")).not.toHaveAttribute("aria-current");
  });

  it("tracks aria-current supplied by a router on either the item or its child link", async () => {
    setup();
    const current = (active: "Home" | "Inbox") => (
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarItem href="/home" aria-current={active === "Home" ? "page" : undefined}>Home</SidebarItem>
            <SidebarItem asChild><AppLink href="/inbox" aria-current={active === "Inbox" ? "page" : undefined}>Inbox</AppLink></SidebarItem>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    );
    const view = render(current("Home"));
    expect(indicator()?.style.transform).toBe("translate(8px, 28px)");
    view.rerender(current("Inbox"));
    await waitFor(() => expect(indicator()?.style.transform).toBe("translate(8px, 62px)"));
    expect(screen.getByRole("link", { name: "Inbox" })).toHaveAttribute("data-selected", "true");
  });
});

describe("Sidebar examples", () => {
  it("switches the current item in the hub demo without navigating away", () => {
    const navigate = vi.fn();
    render(<KitProvider navigate={navigate}>{examples[0]!.render()}</KitProvider>);
    fireEvent.click(screen.getByRole("button", { name: /Inbox/ }));
    expect(screen.getByRole("button", { name: /Inbox/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Home" })).not.toHaveAttribute("aria-current");
    fireEvent.click(screen.getByRole("button", { name: "Projects" }));
    expect(screen.getByRole("button", { name: "Projects" })).toHaveAttribute("data-selected", "true");
    expect(navigate).not.toHaveBeenCalled();
  });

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
    expect(screen.getByText("Willow")).toBeVisible();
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

it("positions a count on the rail item without replacing its icon",()=>{
 const {container}=render(<SidebarProvider collapsed><Sidebar><SidebarContent><SidebarItem icon={<span>Icon</span>} count={8}>Inbox, 8 ready</SidebarItem></SidebarContent></Sidebar></SidebarProvider>);
 const count=container.querySelector('[data-slot="count-chip"]');expect(count).toHaveTextContent("8");expect(count).toHaveClass("absolute");expect(screen.getByRole("button",{name:"Inbox, 8 ready"})).toHaveTextContent("Icon");
});

describe("SidebarItem counts and icon", () => {
  const chip = (name: RegExp) => screen.getByRole("link", { name }).querySelector('[data-slot="count-chip"]');
  const Counts = ({ collapsed = false }: { collapsed?: boolean }) => (
    <SidebarProvider collapsed={collapsed}>
      <Sidebar aria-label="Main">
        <SidebarContent>
          <SidebarItem href="/orders" icon={<svg />} count={12} countTone="quiet" isActive>Orders</SidebarItem>
          <SidebarItem href="/drafts" icon={<svg />} count={4} countTone="quiet">Drafts</SidebarItem>
          <SidebarItem href="/issues" icon={<svg />} count={3}>Issues</SidebarItem>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );

  it("shows a total as quiet text, on the current row too; a needs-attention count is solid everywhere", () => {
    render(<Counts />);
    expect(chip(/Orders/)).toHaveAttribute("data-tone", "quiet");
    expect(chip(/Drafts/)).toHaveAttribute("data-tone", "quiet");
    expect(chip(/Issues/)).toHaveAttribute("data-tone", "attention");
    // A total says something the label does not, so it is read with it.
    expect(screen.getByRole("link", { name: /^Drafts ?4$/ })).toBeInTheDocument();
  });

  it("leaves totals out of the rail, where only a needs-attention count marks an icon", () => {
    render(<Counts collapsed />);
    expect(chip(/Orders/)).toBeNull();
    expect(chip(/Drafts/)).toBeNull();
    expect(chip(/Issues/)).toHaveClass("absolute");
  });

  it("gives the icon of the current row its own color, and a section header's icon the color of its text", () => {
    render(<MotionShell active="Users" />);
    expect(screen.getByRole("link", { name: "Users" }).querySelector("svg")!.parentElement).toHaveClass("text-sidebar-accent-icon");
    expect(screen.getByRole("button", { name: "Admin" }).querySelector("svg")!.parentElement).toHaveClass("text-sidebar-accent-foreground");
  });
});

describe("SidebarSection header label", () => {
  // A long section name must wrap onto a second line instead of ending in an ellipsis; item labels keep truncating.
  it("wraps a long section label rather than truncating it", () => {
    render(
      <SidebarProvider>
        <Sidebar aria-label="Main">
          <SidebarContent>
            <SidebarGroup label="Feedback">
              <SidebarSection label="Give feedback and status" icon={<svg />}>
                <SidebarItem href="/feedback">Inbox</SidebarItem>
              </SidebarSection>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>,
    );
    const header = screen.getByRole("button", { name: "Give feedback and status" });
    const label = within(header).getByText("Give feedback and status");
    expect(label).toHaveClass("break-words");
    expect(label).not.toHaveClass("truncate");
  });
});

describe("SidebarItem as a trigger", () => {
  const nav = (
    <Sidebar aria-label="Main">
      <SidebarContent>
        <SidebarSection icon={<svg />} label="Setup"><SidebarItem href="/team">Team</SidebarItem></SidebarSection>
      </SidebarContent>
      <SidebarFooter>
        <PopoverTrigger>
          <SidebarItem icon={<svg />} count={3} badgeLabel="3 unread">Notifications</SidebarItem>
          <Popover aria-label="Notifications"><button>Mark all read</button></Popover>
        </PopoverTrigger>
        <MenuTrigger>
          <SidebarItem icon={<svg />}>Help</SidebarItem>
          <Menu><MenuItem id="keys">Shortcuts</MenuItem></Menu>
        </MenuTrigger>
      </SidebarFooter>
    </Sidebar>
  );
  const row = (name: RegExp) => screen.getByRole("button", { name });
  const escape = async () => {
    if (screen.queryByRole("dialog")) await waitFor(() => expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" }); fireEvent.keyUp(document.activeElement!, { key: "Escape" });
  };

  it.each([false, true])("opens its popover, says so and gets the focus back (rail: %s)", async (collapsed) => {
    render(<KitProvider><SidebarProvider defaultCollapsed={collapsed}>{nav}</SidebarProvider></KitProvider>);
    const trigger = row(/^Notifications/);
    expect(trigger).toHaveAccessibleName(/^Notifications ?3 unread$/);
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(within(trigger).getByText("3")).toHaveAttribute("data-slot", "count-chip");
    act(() => trigger.focus());
    fireEvent.click(trigger);
    expect(await screen.findByRole("dialog", { name: "Notifications" })).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await escape();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("opens a menu", async () => {
    render(<KitProvider><SidebarProvider>{nav}</SidebarProvider></KitProvider>);
    expect(row(/^Help/)).toHaveAttribute("aria-haspopup", "true");
    fireEvent.click(row(/^Help/));
    expect(await screen.findByRole("menuitem", { name: "Shortcuts" })).toBeInTheDocument();
  });

  it("leaves the mobile sheet open", async () => {
    render(<KitProvider><SidebarProvider defaultMobileOpen>{nav}</SidebarProvider></KitProvider>);
    fireEvent.click(within(screen.getByRole("dialog", { name: "Main" })).getByRole("button", { name: /^Notifications/ }));
    expect(await screen.findByRole("button", { name: "Mark all read" })).toBeInTheDocument();
    expect(document.querySelector("[data-mobile]")).toBeInTheDocument();
  });

  it("holds a peeking sidebar open until the popover is closed", async () => {
    render(<KitProvider><SidebarProvider defaultCollapsed>{nav}</SidebarProvider></KitProvider>);
    fireEvent.click(row(/^Setup/));
    expect(sidebar()).toHaveAttribute("data-peeking");
    act(() => row(/^Notifications/).focus());
    fireEvent.click(row(/^Notifications/));
    await screen.findByRole("dialog", { name: "Notifications" });
    fireEvent.pointerDown(document.body);
    expect(sidebar()).toHaveAttribute("data-peeking");
    await escape();
    await waitFor(() => expect(row(/^Notifications/)).toHaveFocus());
    expect(sidebar()).toHaveAttribute("data-peeking");
    await escape();
    expect(sidebar()).not.toHaveAttribute("data-peeking");
  });

  it("still closes the sheet for a row that is no trigger", () => {
    const onPress = vi.fn();
    render(<KitProvider><SidebarProvider defaultMobileOpen><Sidebar aria-label="Main"><SidebarItem onPress={onPress}>Refresh</SidebarItem></Sidebar></SidebarProvider></KitProvider>);
    const item = within(screen.getByRole("dialog", { name: "Main" })).getByRole("button", { name: "Refresh" });
    expect(item).not.toHaveAttribute("aria-haspopup");
    fireEvent.click(item);
    expect(onPress).toHaveBeenCalledOnce();
    expect(document.querySelector("[data-mobile]")).not.toBeInTheDocument();
  });

  it("names the account by both lines that it shows", () => {
    const menu = <Menu aria-label="Account"><MenuItem id="out">Sign out</MenuItem></Menu>;
    const { rerender } = render(<KitProvider><SidebarProvider><SidebarAccount name="Ada Lovelace" description="North Studio" menu={menu} /></SidebarProvider></KitProvider>);
    expect(screen.getByRole("button", { name: "Ada Lovelace North Studio" })).toBeInTheDocument();
    rerender(<KitProvider><SidebarProvider><SidebarAccount name="Ada Lovelace" description="North Studio" aria-label="Account of Ada Lovelace, North Studio" menu={menu} /></SidebarProvider></KitProvider>);
    expect(screen.getByRole("button", { name: "Account of Ada Lovelace, North Studio" })).toBeInTheDocument();
  });
});

it("takes the heading level of a group from the page", () => {
  const { rerender } = render(<SidebarProvider><SidebarGroup label="Workspace">x</SidebarGroup></SidebarProvider>);
  expect(screen.getByRole("heading", { name: "Workspace", level: 2 })).toBeVisible();
  rerender(<SidebarProvider><SidebarGroup label="Workspace" headingLevel={3}>x</SidebarGroup></SidebarProvider>);
  expect(screen.getByRole("heading", { name: "Workspace", level: 3 })).toBeVisible();
  expect(screen.getByRole("region", { name: "Workspace" })).toBeVisible();
});

it("leaves the capitals of a group label to the theme", () => {
  render(<SidebarProvider><Sidebar><SidebarContent><SidebarGroup label="Your work">{null}</SidebarGroup></SidebarContent></Sidebar></SidebarProvider>);
  const label = screen.getByRole("heading", { name: "Your work" });
  expect(label).toHaveClass("label-case");
  expect(label).not.toHaveClass("uppercase");
});

describe("the names beside the rail", () => {
  const nav = (collapsed: boolean) => <SidebarProvider collapsed={collapsed}><Sidebar aria-label="Main"><SidebarContent>
    <SidebarItem href="/home" icon={<svg />}>Home</SidebarItem>
    <SidebarItem asChild icon={<svg />}><AppLink href="/inbox">Inbox</AppLink></SidebarItem>
    <SidebarItem icon={<svg />} tooltip="3 drafts"><b>Drafts</b></SidebarItem>
    <SidebarItem icon={<svg />} isDisabled disabledReason="Ask an owner">Billing</SidebarItem>
    <SidebarSection icon={<svg />} label="Admin"><SidebarItem href="/users">Users</SidebarItem></SidebarSection>
  </SidebarContent></Sidebar></SidebarProvider>;

  it("show one at a time on keyboard focus, and Escape hides them", () => {
    render(nav(true));
    fireEvent.keyDown(document.body, { key: "Tab" });
    for (const [role, name, text] of [["link", "Home", "Home"], ["link", "Inbox", "Inbox"], ["button", "Drafts", "3 drafts"], ["button", "Admin", "Admin"]] as const) {
      const row = screen.getByRole(role, { name });
      act(() => row.focus());
      expect(screen.getByRole("tooltip")).toHaveTextContent(text);
      expect(row).toHaveAccessibleDescription(text);
    }
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    act(() => screen.getByRole("button", { name: "Billing" }).focus());
    expect(screen.getAllByRole("tooltip")).toHaveLength(1);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Ask an owner");
  });

  it("stay away at full width, and the rows stay the same elements when it changes", () => {
    const { rerender } = render(nav(false));
    const home = screen.getByRole("link", { name: "Home" });
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => home.focus());
    expect(screen.queryByRole("tooltip")).toBeNull();
    rerender(nav(true));
    expect(screen.getByRole("link", { name: "Home" })).toBe(home);
    expect(home).toHaveFocus();
  });
});
