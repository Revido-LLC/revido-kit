"use client";

/**
 * The same client UI in both fixture apps: real Kit components wired the way
 * a client project would use them. kit.spec.ts asserts on the data-testids.
 */
import { useState } from "react";
import { Bell } from "lucide-react";
import { kitExamples } from "@revido/kit/examples";
import { meta as fieldDescriptionExample } from "@revido/kit/examples/field-description";
import { meta as rangeExample } from "@revido/kit/examples/date-range-picker";
import { meta as readOnlyExample } from "@revido/kit/examples/editor-read-only";
import registry from "@revido/kit/registry.json";
import docs from "@revido/kit/docs.json";
import recipe from "@revido/kit/r.json";
import { manifest } from "@revido/kit/manifest";
import { KitRenderer, validateSpec, type PageSpec } from "@revido/kit/compose";
import {
  Badge,
  BADGE_TONES,
  AddressFields,
  EditableTitle,
  Icon,
  Button, CommandTrigger, Link, MessagePreview, Notice, SegmentedControl, ListRowButton, ChatBubble, ResponsivePanel,
  DialogTrigger,
  FilterBar,
  Menu,
  MenuItem,
  MenuTrigger,
  Sheet,
  SheetBody,
  SheetHeader,
  SheetTitle,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarToggle,
  type FilterValue,
  type AddressValue,
} from "@revido/kit";

const FIELDS = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "todo", label: "Todo", count: 2 },
      { value: "done", label: "Done", count: 5 },
    ],
  },
];

const COMPOSED_PAGE: PageSpec = {
  kitVersion: manifest.kitVersion,
  schemaVersion: 1,
  root: "summary",
  elements: {
    summary: { type: "Card", props: { className: "gap-3 p-4" }, children: ["title", "status", "review"] },
    title: { type: "CardTitle", props: { children: { $data: "title" } } },
    status: { type: "Badge", props: { tone: "success", children: "Ready" } },
    review: { type: "Button", props: { variant: "outline", children: "Review composition" } },
  },
};
const INVALID_PAGE: PageSpec = {
  kitVersion: manifest.kitVersion,
  schemaVersion: 1,
  root: "missing",
  elements: { missing: { type: "MissingSmokeWidget", props: {} } },
};

export function Demo() {
  const [panelOpen, setPanelOpen] = useState(false);
  const [picked, setPicked] = useState("nothing");
  const [filters, setFilters] = useState<FilterValue>({});
  const [address, setAddress] = useState<AddressValue>({country: ""});
  const [title, setTitle] = useState("Delivery plan");
  if (!kitExamples.button || !registry.components.length || !docs.components.button || !recipe) throw new Error("Missing published hub subpaths");
  return (
    <div className="flex gap-6 p-6">
      <div className="flex h-72 overflow-hidden rounded-card border border-border">
        <SidebarProvider>
          <Sidebar aria-label="Smoke navigation">
            <SidebarHeader>
              <SidebarToggle />
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup label="Workspace">
                <SidebarItem href="#home" isActive>
                  Home
                </SidebarItem>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>
      </div>
      <div className="flex flex-col items-start gap-4">
        <Button data-testid="primary-button">Save changes</Button>
        <Button data-testid="pending-button" variant="outline" pending>Checking outcome…</Button>
        <div className="flex gap-6 p-2" data-testid="notification-counts">
          {BADGE_TONES.map((tone) => (
            <Button key={tone} variant="ghost" size="icon-sm" className="relative" aria-label={`${tone} notifications (62 unread)`}>
              <Bell aria-hidden />
              <Badge tone={tone} variant="soft" size="sm" className="absolute -top-1 -right-1" aria-hidden="true">62</Badge>
            </Button>
          ))}
        </div>
        <section data-testid="message-review" className="grid w-full max-w-lg gap-3">
          <Button onPress={()=>setPanelOpen(true)}>Open portable composer</Button>
          <ResponsivePanel active={panelOpen} hidden={!panelOpen} label="Portable composer" onDismiss={()=>setPanelOpen(false)}><input aria-label="Portable reply" /><Button onPress={()=>setPanelOpen(false)}>Close portable composer</Button></ResponsivePanel>
          <CommandTrigger label="Search messages" shortcut="⌘ K" onPress={()=>setPicked("search")} onSearchText={text=>setPicked(text)} />
          <SegmentedControl emphasis="primary" size="lg" aria-label="Message views" value="ready" options={[{value:"ready",label:"Ready"},{value:"all",label:"All"}]} onChange={()=>{}} />
          <ListRowButton title="Customer enquiry" description="Please prepare an estimate for the requested work." meta="10:32" onPress={()=>setPicked("open")} />
          <MessagePreview density="compact" text={"Thanks for your request. ".repeat(20)} supporting="Service: € 208.00" onOpen={()=>setPicked("edit")} openLabel="Edit prepared reply" actions={<Button onPress={()=>setPicked("send")}>Send prepared reply</Button>} />
          <Notice actionLayout="separate" showIcon={false} action={{label:"Undo prepared reply",onPress:()=>setPicked("undo")}}>Sending in 5 seconds</Notice>
          <ChatBubble messageId="review-email" sender="Customer" time="10:32" direction="in" accent header="Customer" text="Can you send an estimate?" />
        </section>
        <p data-testid="compose-validation">{validateSpec(manifest, COMPOSED_PAGE).ok ? "valid" : "invalid"}</p>
        <div data-testid="composed-page">
          <KitRenderer manifest={manifest} spec={COMPOSED_PAGE} data={{ title: "Published composition" }} />
        </div>
        <div data-testid="invalid-composition">
          <KitRenderer manifest={manifest} spec={INVALID_PAGE} />
        </div>
        <MenuTrigger>
          <Button variant="outline">Open menu</Button>
          <Menu aria-label="Smoke menu" onAction={(key) => setPicked(String(key))}>
            <MenuItem id="alpha">Alpha</MenuItem>
            <MenuItem id="beta">Beta</MenuItem>
          </Menu>
        </MenuTrigger>
        <p data-testid="picked">picked: {picked}</p>
        <DialogTrigger>
          <Button variant="outline">Open sheet</Button>
          <Sheet>
            <SheetHeader>
              <SheetTitle>Smoke sheet</SheetTitle>
            </SheetHeader>
            <SheetBody>Animated by the LazyMotion that KitProvider sets up.</SheetBody>
          </Sheet>
        </DialogTrigger>
        <FilterBar fields={FIELDS} value={filters} onChange={setFilters} />
        <div data-testid="fade-row" className="flex w-40 gap-4 overflow-x-auto scroll-fade-x">
          {["Overview", "Issues", "Triage", "Milestones", "QA", "Team"].map((tab) => (
            <span key={tab} className="shrink-0">{tab}</span>
          ))}
        </div>
        <div data-testid="fade-column" className="h-16 overflow-y-auto scroll-fade-y">
          {["Overview", "Issues", "Triage", "Milestones", "QA", "Team"].map((tab) => <p key={tab}>{tab}</p>)}
        </div>
        <div data-testid="fit-row" className="flex w-80 gap-4 overflow-x-auto scroll-fade-x">
          <span>Overview</span>
        </div>
        <div data-testid="subtle-scroll" className="h-8 overflow-y-auto scrollbar-subtle" />
        <div data-testid="probe-primary" style={{ width: 8, height: 8, background: "var(--primary)" }} />
        <div data-testid="probe-background" style={{ width: 8, height: 8, background: "var(--background)" }} />
        <section aria-label="Packaged component examples" className="grid min-w-0 gap-4">
          <Button shape="control" data-testid="control-shape"><Icon name="revido-assistant" /> Ask the assistant</Button>
          <Button href="/kit-icon-link"><Icon name="revido-assistant" /> Open assistant</Button>
          <Link href="/kit-icon-link" data-testid="icon-text-link"><Icon name="revido-assistant" /> Assistant docs</Link>
          <Button data-testid="icon-explicit-tone"><Icon name="revido-assistant" tone="success" /> Mark ready</Button>
          <AddressFields value={address} onChange={setAddress} suggestedCountry="NL" countries={["NL", "FR"]} />
          <EditableTitle value={title} onChange={setTitle} align="center" />
          {fieldDescriptionExample.preview?.()}
          {rangeExample.preview?.()}
          {readOnlyExample.preview?.()}
        </section>
      </div>
    </div>
  );
}
