import { useState } from "react";
import { createRoot } from "react-dom/client";
import { AlertDialog, Button, DatePicker, Dialog, DialogTitle, DialogTrigger, Disclosure, KitProvider, Menu, MenuItem, MenuTrigger, Peek, PeekTitle, Popover, PopoverTrigger, Select, Sheet, SheetTitle, TextField, Tooltip } from "../../src";
import "./style.css";

/** One trigger for every overlay that can animate in, so a test can check that each one ends visible. */
function OverlayMotionFixture() {
  const [peek, setPeek] = useState(false);
  return (
    <main className="flex flex-col items-start gap-4 bg-background p-4">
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
      <DialogTrigger>
        <Button>Open dialog</Button>
        <Dialog><DialogTitle>Dialog</DialogTitle></Dialog>
      </DialogTrigger>
      <DialogTrigger>
        <Button>Open alert</Button>
        <AlertDialog title="Delete?" actionLabel="Delete" />
      </DialogTrigger>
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
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<KitProvider locale="en-US"><OverlayMotionFixture /></KitProvider>);
