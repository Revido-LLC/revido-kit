import { useState } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import { Home } from "lucide-react";
import { Button, ColorPicker, ComboBox, Dialog, DialogTitle, DialogTrigger, Menu, MenuItem, MenuTrigger, MultiComboBox, Popover, PopoverTrigger, ReviewRow, SegmentedControl, Select, Sheet, SheetHeader, SheetTitle, Sidebar, SidebarContent, SidebarGroup, SidebarItem, SidebarProvider, SubmenuTrigger, Switch, TextField, Tooltip } from "../../src/components";
import { KitProvider } from "../../src/providers/kit-provider";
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
const PARTS: Record<string, () => React.ReactNode> = {
  combobox: () => <Scroller smooth={params.has("smooth")} />,
  overlays: () => <div dir={params.get("local") ?? undefined} data-testid="part"><Overlays /></div>,
  color: () => <Colors />,
  switch: () => <div className="flex flex-col gap-4"><TextField label="Name" /><Switch>Labelled</Switch><Switch size="sm" description="Help">Small</Switch><Switch description="Help">With help</Switch><div className="flex gap-4">{(["sm", "md", "lg"] as const).map((size) => <Switch key={size} size={size} aria-label={`Bare ${size}`} />)}</div></div>,
  sidebar: () => <SidebarProvider><div className="flex h-(--size-step-96)"><Sidebar className="max-md:block"><SidebarContent><SidebarGroup label="Work"><SidebarItem icon={<Home />} isActive count={12} countTone="quiet">Current</SidebarItem><SidebarItem icon={<Home />} count={48} countTone="quiet">Other</SidebarItem></SidebarGroup></SidebarContent></Sidebar></div></SidebarProvider>,
  segments: () => params.has("plain") ? <Segments initial="Overview" /> : params.has("row") ? <div className="flex items-center gap-3"><Segments initial="Overview" /><Button>Add</Button></div> : <div className="w-(--size-step-60)"><Segments initial={params.get("value") ?? "Messages"} /></div>,
  review: () => <div className="flex flex-col gap-4 bg-background-canvas p-4"><ReviewRow framed={params.has("framed")} context="Request" summary="Reply" selected /><ReviewRow framed={params.has("framed")} context="Request" summary="Reply" /></div>,
};

const page = (
  <KitProvider locale={document.documentElement.dir === "rtl" ? "ar" : "en"}><main className="min-h-screen bg-background p-4 text-foreground">{PARTS[params.get("part")!]!()}</main></KitProvider>
);
const root = document.getElementById("root")!;
// `&server` shows what a server sends until the test calls `window.hydrate()`.
if (params.has("server")) {
  root.innerHTML = renderToString(page);
  window.hydrate = () => { hydrateRoot(root, page); };
} else createRoot(root).render(page);
