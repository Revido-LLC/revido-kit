import { useState } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import { Home } from "lucide-react";
import { AppFrame, Button, Checkbox, ColorPicker, ComboBox, Dialog, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FieldLabel, FilterButton, type FilterValue, ImageViewer, ImageViewerTrigger, Input, Menu, MenuItem, MenuTrigger, MultiComboBox, Page, PageBar, PageContent, PageHeader, PageProvider, Popover, PopoverTrigger, Radio, RadioGroup, RangeCalendar, ResponsivePanel, ReviewRow, SegmentedControl, Select, Sheet, SheetClose, SheetFooter, SheetHeader, SheetTitle, Sidebar, SidebarContent, SidebarGroup, SidebarItem, SidebarProvider, SidebarTrigger, SubmenuTrigger, Switch, TextField, Tooltip } from "../../src/components";
import { KitProvider } from "../../src/providers/kit-provider";
import { KitViewportScope } from "../../src/providers/kit-viewport-scope";
import { showPart } from "./show-part";
import "./style.css";

declare global { interface Window { hydrate: () => void } }

/** One part at a time: `?part=combobox&theme=dark&dir=rtl`. `local` is a right-to-left part of a left-to-right page. */
const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
document.documentElement.dir = params.get("dir") === "rtl" ? "rtl" : "ltr";

const ITEMS = Array.from({ length: 8 }, (_, index) => ({ id: `i${index}`, label: `Item ${index}` }));
const VIEWS = ["Overview", "Activity", "Documents", "Invoices", "Messages", "Settings"].map((label) => ({ value: label, label }));

function Segments({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  return <SegmentedControl aria-label="View" value={value} onChange={setValue} options={VIEWS} />;
}
function Scroller({ smooth }: { smooth?: boolean }) {
  const menuTrigger = params.has("focus") ? "focus" : "input";
  return <div data-testid="scroller" className="h-(--size-step-60) overflow-y-auto border border-border" style={{ scrollBehavior: smooth ? "smooth" : undefined }}>
    <div className="flex flex-col gap-10 px-4 py-80"><ComboBox label="One" items={ITEMS} menuTrigger={menuTrigger} /><MultiComboBox label="Many" items={ITEMS} menuTrigger={menuTrigger} /><div className="h-(--size-step-96) shrink-0" /></div>
  </div>;
}
function Colors() {
  const [value, setValue] = useState("#4460E6");
  return <ColorPicker inline={params.has("inline")} aria-label="Brand" value={value} onChange={setValue} presets={["#4460E6", "#16A34A", "#7C3AED", "#EA580C", "#0EA5E9", "#DB2777"]} />;
}
function Overlays() {
  return <div className="flex flex-wrap items-center justify-center gap-4 p-20">
    <PopoverTrigger><Button>Popover</Button><Popover size="sm" aria-label="Panel">Panel text</Popover></PopoverTrigger>
    <MenuTrigger><Button>Menu</Button><Menu size="sm"><MenuItem id="a">First</MenuItem><SubmenuTrigger><MenuItem id="b">More</MenuItem><Menu><MenuItem id="c">Inner</MenuItem></Menu></SubmenuTrigger></Menu></MenuTrigger>
    <div className="w-(--size-step-40)"><Select aria-label="Select" items={ITEMS} /></div>
    <div className="w-(--size-step-40)"><ComboBox aria-label="Combo" items={ITEMS} /></div>
    <DialogTrigger><Button>Dialog</Button><Dialog><DialogTitle>Dialog title</DialogTitle><PopoverTrigger><Button>Inside</Button><Popover size="xs" aria-label="Inner panel">Inner text</Popover></PopoverTrigger></Dialog></DialogTrigger>
    <DialogTrigger><Button>Sheet</Button><Sheet><SheetHeader><SheetTitle>Sheet title</SheetTitle></SheetHeader></Sheet></DialogTrigger>
    <Tooltip content="A hint" placement="end" delay={0}><Button>Tooltip</Button></Tooltip>
  </div>;
}
/** The overlays drawn open in the page, between two buttons that stay in use. */
function Inline() {
  const [pressed, setPressed] = useState("");
  return <div className="flex flex-col items-start gap-4">
    <Button onPress={() => setPressed("before")}>Before</Button>
    <Popover inline size="xs" aria-label="Panel" onOpenChange={() => setPressed("popover")}><p>Panel text</p><DialogClose>Done</DialogClose></Popover>
    <Menu inline size="xs" aria-label="Actions" onOpenChange={() => setPressed("menu")}><MenuItem id="a">First</MenuItem><SubmenuTrigger><MenuItem id="b">More</MenuItem><Menu><MenuItem id="c">Inner</MenuItem></Menu></SubmenuTrigger></Menu>
    <Dialog inline size="sm" onOpenChange={() => setPressed("dialog")}><DialogHeader><DialogTitle>Dialog title</DialogTitle><DialogDescription>More about it</DialogDescription></DialogHeader><DialogFooter><DialogClose>Cancel</DialogClose></DialogFooter></Dialog>
    <div className="h-(--size-step-60) max-w-full"><Sheet inline size="sm" onOpenChange={() => setPressed("sheet")}><SheetHeader><SheetTitle>Sheet title</SheetTitle></SheetHeader><SheetFooter><SheetClose>Close</SheetClose></SheetFooter></Sheet></div>
    <Button onPress={() => setPressed("after")}>After</Button>
    <output>{pressed}</output>
  </div>;
}
/** An app in a column of `?width=`, in a scope with `&scope`. */
function Column() {
  const [filters, setFilters] = useState<FilterValue>({});
  const app = <PageProvider>
    <PageBar crumbs={[{ label: "Sales", href: "#sales" }, { label: "Deals" }]} trailing={<Button variant="ghost" size="sm">Help</Button>} />
    <PageContent><Page><PageHeader title="Deals" primaryAction={{ label: "New deal", onPress: () => {} }} secondaryActions={[{ label: "Export", onPress: () => {} }]} /><FilterButton fields={[{ id: "status", label: "Status", options: [{ value: "open", label: "Open" }] }]} value={filters} onChange={setFilters} /></Page></PageContent>
  </PageProvider>;
  return <div data-testid="column" style={{ width: Number(params.get("width")) }}>{params.has("scope") ? <KitViewportScope>{app}</KitViewportScope> : app}</div>;
}
/** A whole app in a region of `?width=`, 500px high and away from the corner of the window. */
function App() {
  const [isPanelOpen, setPanelOpen] = useState(false);
  const isModal = !params.has("nonmodal");
  const app = <SidebarProvider><div className="flex h-(--size-step-96)"><AppFrame contentAs="div" sidebar={<Sidebar aria-label="Main"><SidebarContent><SidebarGroup label="Work"><SidebarItem icon={<Home />}>Orders</SidebarItem></SidebarGroup></SidebarContent></Sidebar>}>
    <SidebarTrigger />
    <DialogTrigger defaultOpen={params.has("open")}><Button>Sheet</Button><Sheet modal={isModal} side={params.get("side") === "bottom" ? "bottom" : "right"}><SheetHeader><SheetTitle>Sheet title</SheetTitle></SheetHeader><SheetFooter><SheetClose>Done</SheetClose></SheetFooter></Sheet></DialogTrigger>
    <Button onPress={() => setPanelOpen(true)}>Panel</Button>
    <ResponsivePanel label="Details" active={isPanelOpen} onDismiss={() => setPanelOpen(false)}><Button onPress={() => setPanelOpen(false)}>Close panel</Button></ResponsivePanel>
  </AppFrame></div></SidebarProvider>;
  return <div className="p-10"><div data-testid="region" style={{ width: Number(params.get("width")) }}>{params.has("scope") ? <KitViewportScope>{app}</KitViewportScope> : app}</div></div>;
}
const PHOTOS = ["One", "Two", "Three"].map((alt) => ({ alt, src: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" }));
/** A page whose bar has little room for its accessory. */
const AccessoryBar = () => <PageProvider>
  <PageBar crumbs={[{ label: "Deals" }]} trailing={<Button>Help</Button>} />
  <PageContent><Page><PageHeader title="Deals" count={12} accessory={<><span>Last updated by the night import of the warehouse at 23:59</span><Button size="sm" variant="ghost">Refresh</Button></>} accessoryPlacement="inline" primaryAction={{ label: "New deal", onPress: () => {} }} /></Page></PageContent>
</PageProvider>;
const PARTS: Record<string, () => React.ReactNode> = {
  combobox: () => <Scroller smooth={params.has("smooth")} />,
  overlays: () => <div dir={params.get("local") ?? undefined} data-testid="part"><Overlays /></div>,
  inline: () => <Inline />,
  column: () => <Column />,
  app: () => <App />,
  images: () => <div dir={params.get("local") ?? undefined}><ImageViewer items={PHOTOS}><ImageViewerTrigger>Photos</ImageViewerTrigger></ImageViewer></div>,
  range: () => <div data-testid="place" className="p-4"><RangeCalendar aria-label="Stay" visibleMonths={2} presets={params.has("presets")} /></div>,
  accessory: () => <AccessoryBar />,
  input: () => <div className="flex flex-col gap-10 p-4"><FieldLabel htmlFor="plain">Plain</FieldLabel><Input id="plain" /><FieldLabel htmlFor="roomy">Roomy</FieldLabel><Input id="roomy" hasTouchArea /></div>,
  color: () => <Colors />,
  switch: () => <div className="flex flex-col gap-4"><TextField label="Name" /><Switch>Labelled</Switch><Switch size="sm" description="Help">Small</Switch><Switch description="Help">With help</Switch><div className="flex gap-4">{(["sm", "md", "lg"] as const).map((size) => <Switch key={size} size={size} aria-label={`Bare ${size}`} />)}</div></div>,
  choices: () => <div className="flex flex-col gap-10">
    <RadioGroup label="Roomy"><Radio value="a">Roomy a</Radio><Radio value="b" description={<a href="#help">Help</a>}>Roomy b</Radio><Radio value="c">Roomy c</Radio></RadioGroup>
    <RadioGroup aria-label="Plain"><Radio value="a">Plain a</Radio><Radio value="b">Plain b</Radio><Radio value="c">Plain c</Radio></RadioGroup>
    <div className="flex flex-col gap-2">{["a", "b", "c"].map((id) => <Checkbox key={id} aria-label={`Bare ${id}`} />)}</div>
    <div className="flex flex-col gap-2"><Switch>Switch a</Switch><Switch description={<a href="#more">More</a>}>Switch b</Switch></div>
  </div>,
  sidebar: () => <SidebarProvider><div className="flex h-(--size-step-96)"><Sidebar className="max-md:block"><SidebarContent><SidebarGroup label="Work"><SidebarItem icon={<Home />} isActive count={12} countTone="quiet">Current</SidebarItem><SidebarItem icon={<Home />} count={48} countTone="quiet">Other</SidebarItem></SidebarGroup></SidebarContent></Sidebar></div></SidebarProvider>,
  segments: () => params.has("plain") ? <Segments initial="Overview" /> : params.has("row") ? <div className="flex items-center gap-3"><Segments initial="Overview" /><Button>Add</Button></div> : <div className="w-(--size-step-60)"><Segments initial={params.get("value") ?? "Messages"} /></div>,
  review: () => <div className="flex flex-col gap-4 bg-background-canvas p-4"><ReviewRow framed={params.has("framed")} context="Request" summary="Reply" selected /><ReviewRow framed={params.has("framed")} context="Request" summary="Reply" /></div>,
};

const page = (
  <KitProvider locale={document.documentElement.dir === "rtl" ? "ar" : "en"}><main className="min-h-screen bg-background p-4 text-foreground">{showPart(PARTS, params.get("part"))}</main></KitProvider>
);
const root = document.getElementById("root")!;
// `&server` shows what a server sends until the test calls `window.hydrate()`.
if (params.has("server")) {
  root.innerHTML = renderToString(page);
  window.hydrate = () => { hydrateRoot(root, page); };
} else createRoot(root).render(page);
