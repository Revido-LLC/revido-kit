import { createRoot } from "react-dom/client";
import { Bell, CircleHelp, Home, Settings, Users } from "lucide-react";
import { AppFrame, Avatar, Button, Menu, MenuItem, MenuTrigger, Popover, PopoverTrigger, Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarSection, SidebarToggle, SidebarTrigger } from "../../src/components";
import { KitProvider } from "../../src/providers/kit-provider";
import { clampToSrgb, createTheme, renderTokensCss } from "../../src/tokens";
import "./style.css";

const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.has("dark"));
document.documentElement.dir = params.has("rtl") ? "rtl" : "ltr";
if (params.has("sheet")) {
  const style = document.createElement("style");
  style.textContent = renderTokensCss([createTheme({ name: "sheet", surface: { page: 0 }, frame: { inset: 8 }, sidebar: { current: "raised" }, shadow: { button: 1 } })], clampToSrgb);
  // After the Kit's stylesheet, as an app imports it.
  document.head.append(style);
}

const nav = (
  <Sidebar aria-label="Main">
    <SidebarHeader><SidebarToggle /></SidebarHeader>
    <SidebarContent>
      <SidebarGroup label="Work">
        <SidebarItem icon={<Home />} isActive>Orders</SidebarItem>
        <SidebarSection icon={<Settings />} label="Setup"><SidebarItem icon={<Users />}>Team</SidebarItem></SidebarSection>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>
      <PopoverTrigger>
        <SidebarItem icon={<Bell />} count={3} badgeLabel="3 unread">Notifications</SidebarItem>
        <Popover aria-label="Notifications"><Button variant="secondary">Mark all read</Button></Popover>
      </PopoverTrigger>
      <MenuTrigger>
        <SidebarItem icon={<CircleHelp />}>Help</SidebarItem>
        <Menu><MenuItem id="keys">Shortcuts</MenuItem></Menu>
      </MenuTrigger>
    </SidebarFooter>
  </Sidebar>
);

createRoot(document.getElementById("root")!).render(
  <KitProvider>
    <SidebarProvider defaultCollapsed={params.has("rail")}>
      <div className="flex h-dvh"><AppFrame sidebar={nav}>
        <header data-testid="bar" className="sticky top-0 z-sticky-header flex shrink-0 justify-between bg-background p-2">
          <SidebarTrigger />
          <Button>Save</Button>
          <MenuTrigger><Button variant="secondary">More</Button><Menu><MenuItem id="a">Print</MenuItem><MenuItem id="b">Split</MenuItem></Menu></MenuTrigger>
        </header>
        <div className="bg-background-selected p-4"><Avatar name="Ada Lovelace" size="2xl" badge={<span className="size-full bg-success" />} /></div>
        {Array.from({ length: 60 }, (_, index) => <p key={index} className="shrink-0 px-4 py-2 text-body">Order {index}</p>)}
      </AppFrame></div>
    </SidebarProvider>
  </KitProvider>,
);
