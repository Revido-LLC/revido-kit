import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, AlertDialog, BulkActionBar, Button, Calendar, ChatBubble, CollapsibleCard, CommandDialog, CommandGroup, CommandInput, CommandItem, CommandList, ContextMenu, DatePicker, Dialog, DialogClose, DialogTitle, DialogTrigger, Disclosure, ImageViewer, ImageViewerTrigger, KitProvider, Menu, MenuItem, MenuTrigger, Peek, PeekTitle, Popover, PopoverTrigger, Reveal, Select, Sheet, SheetTitle, Tab, TabList, Tabs, TextField, Tooltip, TopProgressBar, useContextMenu } from "../../src";
import "./style.css";

/** One trigger for every overlay that can animate in, so a test can check that each one ends visible. */
const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="teal"/></svg>')}`;
const lines = Array.from({ length: 8 }, (_, index) => <p key={index}>{`Line ${index + 1}`}</p>);

/** Layers opened from a menu item, which is gone by the time they close. */
const MENU_LAYERS = ["sheet", "bottom sheet", "panel", "dialog", "peek"];

/** Parts that move in place, at `?parts`. */
function PartsFixture() {
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(false);
  return (
    <main className="grid gap-4 bg-background p-4">
      <Disclosure title="Details">{lines}</Disclosure>
      <Accordion defaultExpandedKeys={["one"]} type="multiple">
        <AccordionItem id="one"><AccordionTrigger>Delivery</AccordionTrigger><AccordionContent>{lines}</AccordionContent></AccordionItem>
        <AccordionItem id="two"><AccordionTrigger>Billing</AccordionTrigger><AccordionContent>{lines}</AccordionContent></AccordionItem>
      </Accordion>
      <CollapsibleCard title="Summary">{lines}<input aria-label="Draft" /></CollapsibleCard>
      <Tabs defaultSelectedKey="Day"><TabList aria-label="View">{["Day", "Week", "Month", "Quarter", "Year"].map((label) => <Tab key={label} id={label}>{label}</Tab>)}</TabList></Tabs>
      <Calendar aria-label="Date" />
      <Button onPress={() => setSelected((count) => (count ? 0 : 2))}>Select rows</Button>
      <BulkActionBar count={selected} onClear={() => setSelected(0)} />
      <Button onPress={() => setLoading((value) => !value)}>Load</Button>
      <TopProgressBar active={loading} delay={0} />
      <div data-testid="stagger" className="animate-enter-stagger">{Array.from({ length: 10 }, (_, index) => <Reveal key={index}>{index}</Reveal>)}</div>
      <Reveal><span data-testid="pinned" className="fixed bottom-0 end-0">Pinned</span></Reveal>
      <ChatBubble messageId="one" sender="Sam" time="12:00" direction="in" text="Hello" highlighted />
    </main>
  );
}

function OverlayMotionFixture() {
  const [peek, setPeek] = useState(false);
  const [palette, setPalette] = useState(false);
  const [keepOpen, setKeepOpen] = useState(false);
  const [presses, setPresses] = useState(0);
  const [saves, setSaves] = useState(0);
  const [fromMenu, setFromMenu] = useState("");
  const [fromPopover, setFromPopover] = useState(false);
  const rowMenu = useContextMenu();
  const afterwards = useRef<HTMLButtonElement>(null);
  const save = <><DialogTitle>Save</DialogTitle><DialogClose onPress={() => setSaves((count) => count + 1)}>Save it</DialogClose></>;
  return (
    <main className="flex flex-col items-start gap-4 bg-background p-4">
      <Button onPress={() => setPresses((count) => count + 1)}>{`Pressed ${presses}`}</Button>
      <TextField label="Note" />
      {(["right", "left", "bottom"] as const).map((side) => (
        <DialogTrigger key={side}>
          <Button>{`Open ${side} sheet`}</Button>
          <Sheet side={side}><SheetTitle>Sheet</SheetTitle></Sheet>
        </DialogTrigger>
      ))}
      <DialogTrigger>
        <Button>Open form sheet</Button>
        <Sheet><SheetTitle>Form</SheetTitle><TextField label="Name" autoFocus /></Sheet>
      </DialogTrigger>
      <DialogTrigger>
        <Button>Open panel sheet</Button>
        <Sheet modal={false}><SheetTitle>Panel</SheetTitle></Sheet>
      </DialogTrigger>
      <Button onPress={() => setPeek(true)}>Open peek</Button>
      <Peek isOpen={peek} onOpenChange={setPeek}><PeekTitle>Peek</PeekTitle></Peek>
      <Button onPress={() => setPalette(true)}>Open palette</Button>
      <CommandDialog isOpen={palette} onOpenChange={setPalette}><CommandInput /><CommandList><CommandGroup heading="Go to"><CommandItem>Home</CommandItem><CommandItem onSelect={() => { setPalette(false); setFromMenu("sheet"); }}>Details</CommandItem></CommandGroup></CommandList></CommandDialog>
      <Button onPress={() => setKeepOpen(true)}>Open kept sheet</Button>
      <Sheet side="bottom" isOpen={keepOpen} onOpenChange={() => {}}><SheetTitle>Kept</SheetTitle></Sheet>
      <DialogTrigger>
        <Button>Open tall sheet</Button>
        <Sheet side="bottom"><SheetTitle>Tall</SheetTitle><div className="h-[400px]" /></Sheet>
      </DialogTrigger>
      <DialogTrigger>
        <Button>Open dialog</Button>
        <Dialog><DialogTitle>Dialog</DialogTitle></Dialog>
      </DialogTrigger>
      <DialogTrigger>
        <Button>Open alert</Button>
        <AlertDialog title="Delete?" actionLabel="Delete" />
      </DialogTrigger>
      <ImageViewer items={[{ src: picture, alt: "Sample" }]}><ImageViewerTrigger>Open image</ImageViewerTrigger></ImageViewer>
      <PopoverTrigger>
        <Button>Open popover</Button>
        <Popover aria-label="Popover">Content</Popover>
      </PopoverTrigger>
      <MenuTrigger>
        <Button>Open menu</Button>
        <Menu aria-label="Menu"><MenuItem id="one">One</MenuItem></Menu>
      </MenuTrigger>
      <Select label="Status" items={[{ id: "todo", label: "Todo" }]} />
      <DatePicker label="Due" />
      <Tooltip content="Tip"><Button>Show tooltip</Button></Tooltip>
      <Disclosure title="More">Details</Disclosure>
      <Button ref={afterwards}>{`Saved ${saves}`}</Button>
      <DialogTrigger><Button>Open save dialog</Button><Dialog finalFocusRef={afterwards}>{save}</Dialog></DialogTrigger>
      <DialogTrigger><Button>Open save sheet</Button><Sheet finalFocusRef={afterwards}>{save}</Sheet></DialogTrigger>
      <MenuTrigger>
        <Button>More actions</Button>
        <Menu aria-label="More actions">{MENU_LAYERS.map((layer) => <MenuItem key={layer} id={layer} onAction={() => setFromMenu(layer)}>{`Menu ${layer}`}</MenuItem>)}</Menu>
      </MenuTrigger>
      <PopoverTrigger isOpen={fromPopover} onOpenChange={setFromPopover}>
        <Button>Quick view</Button>
        <Popover aria-label="Quick view"><Button onPress={() => { setFromPopover(false); setFromMenu("sheet"); }}>All details</Button></Popover>
      </PopoverTrigger>
      <Button {...rowMenu.triggerProps}>Row</Button>
      <ContextMenu {...rowMenu.menuProps}><MenuItem onAction={() => setFromMenu("sheet")}>Row details</MenuItem></ContextMenu>
      <Sheet isOpen={fromMenu === "sheet"} onOpenChange={() => setFromMenu("")}><SheetTitle>From menu</SheetTitle><TextField label="Answer" /></Sheet>
      <Sheet isOpen={fromMenu === "bottom sheet"} side="bottom" onOpenChange={() => setFromMenu("")}><SheetTitle>From menu</SheetTitle></Sheet>
      <Sheet isOpen={fromMenu === "panel"} modal={false} onOpenChange={() => setFromMenu("")}><SheetTitle>From menu</SheetTitle></Sheet>
      <Dialog isOpen={fromMenu === "dialog"} onOpenChange={() => setFromMenu("")}><DialogTitle>From menu</DialogTitle></Dialog>
      <Peek isOpen={fromMenu === "peek"} onOpenChange={() => setFromMenu("")}><PeekTitle>From menu</PeekTitle><TextField label="Search" autoFocus /></Peek>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<KitProvider locale="en-US">{location.search === "?parts" ? <PartsFixture /> : <OverlayMotionFixture />}</KitProvider>);
