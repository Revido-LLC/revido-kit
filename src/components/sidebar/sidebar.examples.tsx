"use client";

import { BarChart3, Bell, FolderKanban, Home, Inbox, Languages, LogOut, Pin, Plus, Settings, Shield, Users } from "lucide-react";
import { useState, type ReactNode } from "react";
import { defineExamples } from "../../lib/examples";
import { Menu, MenuItem, MenuSeparator } from "../menu/menu";
import { Popover, PopoverTrigger } from "../popover/popover";
import {
  Sidebar,
  SidebarAccount,
  SidebarAction,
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

/** Examples render in a fixed frame; in an app the sidebar fills the viewport height. */
function Frame({ children }: { children: ReactNode }) {
  return <div className="flex h-(--size-step-96) w-full min-w-0 overflow-hidden rounded-card border border-border bg-background-canvas">{children}</div>;
}

function SidebarColumn({ children }: { children: ReactNode }) {
  const { collapsed } = useSidebar();
  return <div className={collapsed ? "w-(--sidebar-width-collapsed) shrink-0 max-md:hidden" : "w-(--sidebar-width) shrink-0 max-md:hidden"}>{children}</div>;
}

const VIEWS = [["inbox", "Inbox", Inbox], ["pinned", "Pinned", Pin], ["team", "Team", Users]] as const;

function ViewSwitch() {
  const [view, setView] = useState<string>("inbox");
  return (
    <Frame>
      <SidebarProvider>
        <SidebarColumn><Sidebar aria-label="Mailboxes">
          <SidebarContent>
            <SidebarGroup label="Mailboxes">
              {VIEWS.map(([id, label, Glyph]) => (
                <SidebarItem key={id} icon={<Glyph />} aria-current={view === id ? "true" : undefined} onPress={() => setView(id)}>{label}</SidebarItem>
              ))}
            </SidebarGroup>
          </SidebarContent>
        </Sidebar></SidebarColumn>
      </SidebarProvider>
    </Frame>
  );
}

function Brand() {
  const { isRail } = useSidebar();
  return (
    <SidebarHeader>
      {isRail ? (
        <SidebarToggle />
      ) : (
        <>
          <span className="flex size-(--size-step-6) shrink-0 items-center justify-center rounded-sm bg-primary text-2xs font-semibold text-primary-foreground">
            R
          </span>
          <span className="truncate text-body font-semibold">Willow</span>
          <span className="flex-1" /><SidebarToggle />
        </>
      )}
    </SidebarHeader>
  );
}

/** The account row with its menu, as an app's sidebar foot holds it. */
function Account() {
  return (
    <SidebarAccount
      name="Nora Lind"
      description="Willow Logistics"
      aria-label="Account menu for Nora Lind"
      menu={
        <Menu>
          <MenuItem id="language" leading={{ kind: "icon", icon: <Languages /> }}>Language</MenuItem>
          <MenuSeparator />
          <MenuItem id="logout" tone="danger" leading={{ kind: "icon", icon: <LogOut /> }}>Log out</MenuItem>
        </Menu>
      }
    />
  );
}

function NavContents() {
  const [active, setActive] = useState("Home");
  return (
    <>
      <SidebarColumn><Sidebar aria-label="Main">
        <Brand />
        <SidebarContent>
          <SidebarAction icon={<Plus />} onPress={() => setActive("New project")}>New project</SidebarAction>
          <SidebarGroup label="Workspace">
            <SidebarItem onPress={() => setActive("Home")} icon={<Home />} isActive={active === "Home"}>
              Home
            </SidebarItem>
            <SidebarItem onPress={() => setActive("Inbox")} icon={<Inbox />} badge={4} isActive={active === "Inbox"}>
              Inbox
            </SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="Delivery">
            <SidebarItem onPress={() => setActive("Projects")} icon={<FolderKanban />} isActive={active === "Projects"}>
              Projects
            </SidebarItem>
            <SidebarItem onPress={() => setActive("Reports")} icon={<BarChart3 />} isActive={active === "Reports"}>
              Reports
            </SidebarItem>
          </SidebarGroup>
          <SidebarGroup label="Manage">
            <SidebarSection icon={<Shield />} label="Admin" isActive={active === "Users" || active === "Roles"}>
              <SidebarItem onPress={() => setActive("Users")} icon={<Users />} isActive={active === "Users"}>
                Users
              </SidebarItem>
              <SidebarItem onPress={() => setActive("Roles")} isActive={active === "Roles"}>Roles</SidebarItem>
            </SidebarSection>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarItem onPress={() => setActive("Settings")} icon={<Settings />} isActive={active === "Settings"}>
            Settings
          </SidebarItem>
          <Account />
        </SidebarFooter>
      </Sidebar></SidebarColumn>
      <div className="flex-1 bg-background p-4 text-xs text-foreground-tertiary">{active} page content</div>
    </>
  );
}

function Nav({
  collapsed,
  onCollapsedChange,
}: {
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}) {
  // Controlled when `collapsed` is given (the playground), else self-managed starting expanded.
  return (
    <SidebarProvider collapsed={collapsed} onCollapsedChange={onCollapsedChange}>
      <NavContents />
    </SidebarProvider>
  );
}

function RailNav() {
  return (
    <SidebarProvider defaultCollapsed>
      <NavContents />
    </SidebarProvider>
  );
}

function SidebarPreview() {
  const [active, setActive] = useState("Home");
  return (
    <div className="w-full overflow-hidden rounded-card border border-border bg-background-canvas">
      <SidebarProvider>
        <Sidebar aria-label="Preview navigation" className="max-md:block">
          <SidebarContent>
            <SidebarGroup label="Workspace">
              <SidebarItem icon={<Home />} isActive={active === "Home"} onPress={() => setActive("Home")}>Home</SidebarItem>
              <SidebarItem icon={<Inbox />} isActive={active === "Inbox"} onPress={() => setActive("Inbox")}>Inbox</SidebarItem>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <SidebarPreview />,
    component: "Sidebar",
    samples: {
      SidebarAccount: `<SidebarProvider>
  <Sidebar aria-label="Main">
    <SidebarFooter>
      <SidebarAccount name="Alex" description="alex@trailhead.example" menu={<Menu aria-label="Account"><MenuItem id="sign-out">Sign out</MenuItem></Menu>} />
    </SidebarFooter>
  </Sidebar>
</SidebarProvider>`,
      SidebarAction: `<SidebarProvider>
  <Sidebar aria-label="Main">
    <SidebarContent><SidebarAction href="/invoices/new" icon={<Icon name="plus" />}>New invoice</SidebarAction></SidebarContent>
  </Sidebar>
</SidebarProvider>`,
    },
    category: "navigation",
    status: "stable",
    description: "App navigation whose parent allocates 220px or a 48px icon rail; sections peek open from the rail.",
    whenToUse: [
      "The primary navigation of an app shell (one per app).",
      "Let people collapse it to the rail, and keep their choice in a cookie.",
    ],
    whenNotToUse: [
      "In-page navigation between views of one record — use segmented Tabs.",
      "A list of records — use a list or table.",
    ],
    keyboard: [
      "Tab — move through items (the rail shows the label as a tooltip on focus)",
      "Enter — open the item; Enter / Space on a section expands it (peeks from the rail)",
      "Escape — close a peeking sidebar",
    ],
    tokens: ["sidebar", "sidebar-foreground", "sidebar-accent", "sidebar-border", "sidebar-marker", "sidebar-width", "sidebar-width-collapsed", "size-control", "shadow-popover"],
    related: ["AppFrame", "Breadcrumbs", "Tabs"],
    subcomponents: [
      "SidebarProvider",
      "SidebarHeader",
      "SidebarContent",
      "SidebarFooter",
      "SidebarGroup",
      "SidebarItem",
      "SidebarAccount",
      "SidebarAction",
      "SidebarSection",
      "SidebarToggle",
      "SidebarTrigger",
      "useSidebar",
    ],
    controls: {
      collapsed: { type: "boolean", default: false, description: "Start as the icon rail" },
    },
    // Controlled: the control drives the real SidebarProvider (so it animates
    // like the app shell) and the sidebar's own toggle writes back to the control.
    playground: ({ collapsed }, setValues) => (
      <Frame>
        <Nav collapsed={collapsed} onCollapsedChange={(next) => setValues({ collapsed: next })} />
      </Frame>
    ),
    playgroundCode: ({ collapsed }) => `// In the rail, show only the toggle so it can always expand again (const { isRail } = useSidebar()).
<SidebarProvider${collapsed ? " defaultCollapsed" : ""}>
  <SidebarColumn><Sidebar aria-label="Main">
    <SidebarHeader>{isRail ? <SidebarToggle /> : <>{logo}<span className="flex-1" /><SidebarToggle /></>}</SidebarHeader>
    <SidebarContent>
      <SidebarGroup label="Workspace">
        <SidebarItem href="/home" icon={<Home />} isActive>Home</SidebarItem>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>…</SidebarFooter>
  </Sidebar></SidebarColumn>
</SidebarProvider>`,
  },
  [
    {
      name: "Expanded",
      description: "32px rows 2px apart, groups 24px apart; select an item to slide the active background between rows.",
      render: () => (
        <Frame>
          <Nav />
        </Frame>
      ),
      code: `const [active, setActive] = useState("home");
<SidebarGroup label="Workspace">
  <SidebarItem onPress={() => setActive("home")} icon={<Home />} isActive={active === "home"}>Home</SidebarItem>
  <SidebarItem onPress={() => setActive("inbox")} icon={<Inbox />} badge={4} isActive={active === "inbox"}>Inbox</SidebarItem>
</SidebarGroup>`,
    },
    {
      name: "Icon rail",
      description: "48px rail: icons only, labels as inline-end tooltips (and still in the accessible name). Click Admin to peek.",
      render: () => (
        <Frame>
          <RailNav />
        </Frame>
      ),
      code: `<SidebarProvider collapsed={collapsed} onCollapsedChange={saveToCookie}>
  <SidebarColumn><Sidebar aria-label="Main">…</Sidebar></SidebarColumn>
</SidebarProvider>`,
    },
    {
      name: "Mobile",
      description: "Below 768px the sidebar is a sheet: place SidebarTrigger in your header.",
      render: () => (
        <Frame>
          <SidebarProvider>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex h-(--size-step-12) items-center gap-2 border-b border-border px-2">
                <SidebarTrigger className="inline-flex" />
                <span className="text-body font-semibold">Willow</span>
              </div>
              <div className="flex min-h-0 flex-1">
                <NavContents />
              </div>
            </div>
          </SidebarProvider>
        </Frame>
      ),
      code: `<SidebarProvider>
  <div className="flex h-(--size-step-12) items-center gap-2 border-b border-border px-2">
    <SidebarTrigger className="inline-flex" />
    <span>Willow</span>
  </div>
  <SidebarColumn><Sidebar aria-label="Main">
    <Brand />
    <SidebarContent>…</SidebarContent>
  </Sidebar></SidebarColumn>
</SidebarProvider>`,
    },
    {
      name: "Framework links",
      description: "Use asChild to render your router's link (e.g. Next's Link for prefetching) with item styles.",
      render: () => (
        <Frame>
          <SidebarProvider>
            <SidebarColumn><Sidebar aria-label="Example">
              <SidebarContent>
                <SidebarGroup label="Workspace">
                  <SidebarItem asChild icon={<Home />} isActive>
                    <a href="#home">Home</a>
                  </SidebarItem>
                  <SidebarItem asChild icon={<Inbox />}>
                    <a href="#inbox">Inbox</a>
                  </SidebarItem>
                </SidebarGroup>
              </SidebarContent>
            </Sidebar></SidebarColumn>
          </SidebarProvider>
        </Frame>
      ),
      code: `// Link = your router's link component (Next, React Router, …)
<SidebarItem asChild icon={<FolderKanban />} isActive={pathname.startsWith("/projects")}>
  <Link href="/projects">Projects</Link>
</SidebarItem>`,
    },
    {
      name: "Views on one page",
      description: "Rows that switch a mailbox, view or filter without leaving the page: aria-current=\"true\" selects the row and announces it as the current item, not the current page.",
      render: () => <ViewSwitch />,
      code: `<SidebarItem icon={<Inbox />} aria-current={view === "inbox" ? "true" : undefined} onPress={() => setView("inbox")}>
  Inbox
</SidebarItem>`,
    },
    {
      name: "Totals and attention",
      description: "A quiet total is plain text, on the current row too. A plain `count` needs attention, so it is solid on every row. A row can open a popover or a menu.",
      render: () => (
        <Frame>
          <SidebarProvider>
            <SidebarColumn><Sidebar aria-label="Orders">
              <SidebarContent>
                <SidebarGroup label="Orders">
                  <SidebarItem icon={<Inbox />} count={12} countTone="quiet" isActive>New</SidebarItem>
                  <SidebarItem icon={<FolderKanban />} count={48} countTone="quiet">In progress</SidebarItem>
                  <SidebarItem icon={<Shield />} count={3}>On hold</SidebarItem>
                </SidebarGroup>
              </SidebarContent>
              <SidebarFooter>
                <PopoverTrigger>
                  <SidebarItem icon={<Bell />} count={2} badgeLabel="2 unread">Notifications</SidebarItem>
                  <Popover aria-label="Notifications">Two orders are ready to ship.</Popover>
                </PopoverTrigger>
              </SidebarFooter>
            </Sidebar></SidebarColumn>
          </SidebarProvider>
        </Frame>
      ),
      code: `<SidebarItem icon={<Inbox />} count={12} countTone="quiet" isActive>New</SidebarItem>
<SidebarItem icon={<Shield />} count={3}>On hold</SidebarItem>
<PopoverTrigger>
  <SidebarItem icon={<Bell />} count={2} badgeLabel="2 unread">Notifications</SidebarItem>
  <Popover aria-label="Notifications">…</Popover>
</PopoverTrigger>`,
    },
    {
      name: "Primary action",
      description: "The app's one main action above the first group: a full-width primary button, an icon button in the rail.",
      render: () => (
        <Frame>
          <Nav />
        </Frame>
      ),
      code: `<SidebarContent>
  <SidebarAction href="/book" icon={<Plus />}>New shipment</SidebarAction>
  <SidebarGroup label="Shipping">…</SidebarGroup>
</SidebarContent>`,
    },
    {
      name: "Account menu",
      description: "The signed-in person at the foot: one full-width row that opens the account menu above it. The avatar alone in the rail.",
      render: () => (
        <Frame>
          <Nav />
        </Frame>
      ),
      code: `<SidebarFooter>
  <SidebarAccount
    name="Nora Lind"
    description="Willow Logistics"
    aria-label="Account menu for Nora Lind"
    menu={<Menu><MenuItem id="logout" tone="danger">Log out</MenuItem></Menu>}
  />
</SidebarFooter>`,
    },

    { name: "Row states", description: "Pinned and disabled rows.", render: () => (
      <SidebarProvider><div className="flex h-(--size-step-96) w-full flex-col overflow-hidden rounded-card border border-border-subtle bg-background md:flex-row">
        <div className="flex h-(--size-step-12) items-center gap-2 border-b border-border px-2 md:hidden"><SidebarTrigger /><span className="text-body font-semibold">Assistant</span></div>
        <SidebarColumn><Sidebar aria-label="Assistant"><SidebarHeader>Assistant</SidebarHeader><SidebarContent><SidebarGroup label="Assistant"><SidebarItem icon={<Home />} isActive>Overview</SidebarItem><SidebarItem icon={<FolderKanban />} isDisabled disabledReason="Reports are paused while the workspace reconnects">Reports</SidebarItem></SidebarGroup><SidebarGroup label="Recents"><SidebarItem icon={<Pin />} badge="Pinned" badgeLabel="Pinned" trailing={<span className="text-2xs">Today</span>} trailingLabel="Updated today" isActive>Portal access overview</SidebarItem><SidebarItem onPress={() => {}}>View more</SidebarItem></SidebarGroup></SidebarContent><SidebarFooter><SidebarToggle /><SidebarTrigger /></SidebarFooter></Sidebar></SidebarColumn>
      </div></SidebarProvider>
    ), code: `// The parent app shell gives Sidebar its width using --sidebar-width or --sidebar-width-collapsed.
<SidebarProvider><SidebarTrigger /><Sidebar><SidebarHeader>Assistant</SidebarHeader><SidebarContent><SidebarGroup label="Assistant"><SidebarSection label="More"><SidebarItem href="/reports" isDisabled disabledReason="Paused">Reports</SidebarItem></SidebarSection></SidebarGroup></SidebarContent><SidebarFooter><SidebarToggle /></SidebarFooter></Sidebar></SidebarProvider>` },
    { name: "Assistant empty recents", description: "The empty state appears only when there are no saved chats.", render: () => <SidebarProvider><div className="flex h-(--size-step-96) w-full flex-col overflow-hidden rounded-card border border-border-subtle bg-background md:flex-row"><div className="flex h-(--size-step-12) items-center border-b border-border px-2 md:hidden"><SidebarTrigger /></div><SidebarColumn><Sidebar aria-label="Assistant empty"><SidebarHeader>Assistant</SidebarHeader><SidebarContent><SidebarGroup label="Recents"><p className="px-2 text-xs text-foreground-tertiary">Saved chats appear here.</p></SidebarGroup></SidebarContent><SidebarFooter><SidebarToggle /></SidebarFooter></Sidebar></SidebarColumn></div></SidebarProvider>, code: `<SidebarGroup label="Recents"><p>Saved chats appear here.</p></SidebarGroup>` },
  ],
);
