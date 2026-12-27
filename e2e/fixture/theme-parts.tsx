import { Home, Inbox, Settings } from "lucide-react";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ChatBubble, ChatThread } from "../../src/components/chat";
import { Button } from "../../src/components/button/button";
import { Command, CommandGroup, CommandItem, CommandList } from "../../src/components/command/command";
import { Menu, MenuItem, MenuTrigger } from "../../src/components/menu/menu";
import { PropertyField, PropertyGrid } from "../../src/components/property/property-field";
import { PropertyRailContext } from "../../src/lib/property-context";
import { PropertySelect } from "../../src/components/property/property-select";
import { PropertyValue } from "../../src/components/property/property-value";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarItem, SidebarProvider, SidebarSection } from "../../src/components/sidebar";
import { cn } from "../../src/lib/cn";
import { KitProvider } from "../../src/providers/kit-provider";
import { KitThemeScope } from "../../src/providers/kit-theme-scope";
import { clampToSrgb, createKitThemeSnapshot, createTheme, renderTokensCss } from "../../src/tokens";
import "./style.css";

const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.has("dark"));
document.documentElement.dir = params.has("rtl") ? "rtl" : "ltr";
const addCss = (css: string) => document.head.append(Object.assign(document.createElement("style"), { textContent: css }));
if (params.has("parts")) {
  addCss(renderTokensCss([createTheme({
    name: "acme", border: { strong: { light: 0.6 } }, font: { labels: "sentence" },
    chat: { surface: "page", incoming: "sunken", outgoing: "raised", border: 1, radius: 6 },
    sidebar: { surface: "brand", current: "brand", marker: 3 },
  })], clampToSrgb));
}
// A stylesheet an app rendered before conversations had variables of their own.
if (params.has("older-css")) addCss(":root, .dark { --background: rgb(1 2 3); --background-sunken: rgb(4 5 6); --gray-850: rgb(7 8 9); --primary: rgb(250 220 90); --primary-foreground: rgb(20 10 0); }");

const older = Object.fromEntries(Object.entries(createKitThemeSnapshot().variables)
  .filter(([name]) => !/^--(chat(?!-bubble-max-width)|label-|background-brand$|(radius|shadow)-bubble$|sidebar-marker$)/.test(name)));

function Conversation() {
  return (
    <ChatThread messageIds={["in", "out"]}>
      <ChatBubble messageId="in" sender="Jan" time="10:32" direction="in" text="Hi" />
      <ChatBubble messageId="out" sender="You" time="10:33" direction="out" text="Hello" />
    </ChatThread>
  );
}

function Navigation() {
  const [active, setActive] = useState("Home");
  const item = (name: string, icon?: typeof Home) => {
    const Glyph = icon;
    return <SidebarItem icon={Glyph && <Glyph />} isActive={active === name} onPress={() => setActive(name)}>{name}</SidebarItem>;
  };
  return (
    <SidebarProvider collapsed={params.has("rail")}>
      <Sidebar aria-label="Main" itemSize={params.has("lg") ? "lg" : undefined}>
        <SidebarContent>
          <SidebarGroup label="Workspace">{item("Home", Home)}{item("Inbox", Inbox)}</SidebarGroup>
          {params.has("rail") ? null : <SidebarGroup label="Manage"><SidebarSection label="Admin" defaultExpanded>{item("Users")}</SidebarSection></SidebarGroup>}
        </SidebarContent>
        <SidebarFooter>{item("Settings", Settings)}</SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <KitProvider locale="en-US">
    <main className="flex h-(--size-step-128) gap-4 bg-background">
      <Navigation />
      <section data-testid="conversation" className="flex w-(--size-step-96) flex-col"><Conversation /></section>
      <KitThemeScope theme={{ version: 1, mode: "light", variables: older }}><section data-testid="older" className="flex flex-col"><Conversation /></section></KitThemeScope>
      <KitThemeScope className="font-[Courier]" theme={createKitThemeSnapshot()}><p data-testid="own-font">Text</p></KitThemeScope>
      <KitThemeScope theme={createKitThemeSnapshot(createTheme({ name: "serif", font: { sans: "Georgia, serif", features: "normal" } }))}>
        <MenuTrigger><Button>Serif</Button><Menu><MenuItem>Open</MenuItem></Menu></MenuTrigger>
      </KitThemeScope>
      <div className="flex flex-col gap-2 text-2xs">
        <PropertyRailContext value><PropertyGrid>
          <PropertyField label="Owner"><PropertyValue>Ana</PropertyValue></PropertyField>
          <div data-testid="picker"><p>Pick who checks this work before it goes out.</p><PropertySelect label="Reviewer" layout="field" value={null} options={[]} onChange={() => {}} /></div>
        </PropertyGrid></PropertyRailContext>
        <p data-testid="label" className="label-case">Label</p>
        <p data-testid="before" className="uppercase tracking-wide">Label</p>
        <p data-testid="caller" className={cn("label-case", "normal-case tracking-tight")}>Label</p>
        <Command label="Commands"><CommandList>
          <CommandGroup heading="Actions"><CommandItem>Create</CommandItem></CommandGroup>
          <CommandGroup heading="Caller" className="[&_[cmdk-group-heading]]:normal-case [&_[cmdk-group-heading]]:tracking-tight"><CommandItem>Open</CommandItem></CommandGroup>
        </CommandList></Command>
      </div>
    </main>
  </KitProvider>,
);
