"use client";

import { ClipboardList, PackageCheck, Truck, Users } from "lucide-react";
import { useState, type ReactNode } from "react";
import { defineExamples } from "../../lib/examples";
import { KitThemeScope } from "../../providers/kit-theme-scope";
import { createTheme } from "../../tokens/theme";
import { createKitThemeSnapshot } from "../../tokens/theme-snapshot";
import { ListRow, ListView } from "../list-view";
import { PageBar, PageContent, PageProvider } from "../page";
import { Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarToggle, SidebarTrigger, useSidebar } from "../sidebar/sidebar";
import { AppFrame } from "./app-frame";

const SECTIONS = [["Orders", ClipboardList, 12], ["Packing", PackageCheck, 4], ["Deliveries", Truck, undefined], ["Customers", Users, undefined]] as const;
const ORDERS = ["Order 2041", "Order 2040", "Order 2039", "Order 2038", "Order 2037", "Order 2036", "Order 2035", "Order 2034"];

function Header() {
  const { isRail } = useSidebar();
  return <SidebarHeader>{isRail ? null : <span className="min-w-0 flex-1 truncate text-body font-semibold text-foreground">Order desk</span>}<SidebarToggle /></SidebarHeader>;
}

function Desk({ collapsed = false }: { collapsed?: boolean }) {
  const [section, setSection] = useState<string>("Orders");
  return (
    <SidebarProvider defaultCollapsed={collapsed}>
      <PageProvider>
        <AppFrame
          contentAs="div"
          sidebar={
            <Sidebar aria-label="Main">
              <Header />
              <SidebarContent>
                <SidebarGroup label="Work">
                  {SECTIONS.map(([name, Glyph, count]) => (
                    <SidebarItem key={name} icon={<Glyph />} count={count} countTone="quiet" isActive={section === name} onPress={() => setSection(name)}>{name}</SidebarItem>
                  ))}
                </SidebarGroup>
              </SidebarContent>
            </Sidebar>
          }
        >
          <PageBar headingLevel={3} crumbs={[{ label: section }]} leading={<SidebarTrigger />} />
          <PageContent>
            <ListView aria-label={section}>{ORDERS.map((order) => <ListRow key={order} title={order} />)}</ListView>
          </PageContent>
        </AppFrame>
      </PageProvider>
    </SidebarProvider>
  );
}

/** Examples render in a fixed window; in an app this is `<div className="flex h-dvh">`. */
const Window = ({ children }: { children: ReactNode }) => <div className="flex h-(--size-step-96) w-full min-w-0 overflow-hidden rounded-card border border-border">{children}</div>;

const SHEET = createKitThemeSnapshot(createTheme({ name: "sheet", surface: { page: 0 }, frame: { inset: 8 }, sidebar: { current: "raised" } }));

export const { meta, examples } = defineExamples(
  {
    component: "AppFrame",
    samples: {
      AppFrame: `<SidebarProvider>
  <AppFrame sidebar={<Sidebar aria-label="Main"><SidebarContent><SidebarItem href="/projects" isActive>Projects</SidebarItem></SidebarContent></Sidebar>}>
    <PageContent><Page><PageHeader title="Projects" /></Page></PageContent>
  </AppFrame>
</SidebarProvider>`,
    },
    category: "layout",
    status: "beta",
    description: "The outer layout of an app: a sidebar beside the page, edge to edge or as one raised sheet, from the theme.",
    whenToUse: ["Once per app, around every signed-in page."],
    whenNotToUse: ["A panel inside a page: use Card.", "Sign-in and setup: use AuthLayout."],
    keyboard: ["No focus stop of its own: Tab goes through the sidebar, then the page."],
    tokens: ["sidebar", "background", "frame-inset", "radius-frame", "shadow-frame"],
    related: ["Sidebar", "Page", "AuthLayout"],
    preview: () => <Window><Desk /></Window>,
  },
  [
    {
      name: "Edge to edge",
      description: "The default look: the page fills everything beside the sidebar and scrolls on its own.",
      render: () => <Window><Desk /></Window>,
      code: `<SidebarProvider>
  <div className="flex h-dvh">
    <AppFrame sidebar={<Sidebar aria-label="Main">…</Sidebar>}>
      <PageBar crumbs={crumbs} leading={<SidebarTrigger />} />
      <PageContent>{children}</PageContent>
    </AppFrame>
  </div>
</SidebarProvider>`,
    },
    {
      name: "Raised sheet",
      description: "The same code with a theme that sets frame.inset: the page is a sheet with its own corners, ring and shadow.",
      render: () => <KitThemeScope theme={SHEET}><Window><Desk /></Window></KitThemeScope>,
      code: `// The theme sets the look; the app's code stays the same.
createTheme({ name: "willow", surface: { page: 0 }, frame: { inset: 8, radius: 16 }, sidebar: { current: "raised" } });`,
    },
    {
      name: "Beside the icon rail",
      description: "A collapsed sidebar gives its room to the page; a section that peeks open floats over the sheet.",
      render: () => <KitThemeScope theme={SHEET}><Window><Desk collapsed /></Window></KitThemeScope>,
      code: `<SidebarProvider defaultCollapsed>
  <div className="flex h-dvh">
    <AppFrame sidebar={<Sidebar aria-label="Main">…</Sidebar>}>{children}</AppFrame>
  </div>
</SidebarProvider>`,
    },
  ],
);
