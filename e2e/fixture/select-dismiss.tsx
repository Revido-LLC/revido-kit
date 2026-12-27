import { useState } from "react";
import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { Menu, MenuItem, MenuTrigger } from "../../src/components/menu/menu";
import { Popover, PopoverTrigger } from "../../src/components/popover/popover";
import { Select } from "../../src/components/select/select";
import { Sheet, SheetBody, SheetHeader, SheetTitle } from "../../src/components/sheet/sheet";
import "./style.css";

const CURRENCIES = [{ id: "eur", label: "Euro" }, { id: "usd", label: "US dollar" }];

/** Counts every kind of press, as a table row or a card behind the list would take it. */
function Behind({ label }: { label: string }) {
  const [count, setCount] = useState(0);
  const add = () => setCount((value) => value + 1);
  return <div data-testid={label} onPointerDown={add} onMouseDown={add} onClick={add} className="w-(--size-step-64) bg-background-sunken p-4">{label}: {count}</div>;
}

function WithSheet() {
  const [isOpen, setOpen] = useState(false);
  return <>
    <Button variant="outline" onPress={() => setOpen(true)}>Open sheet</Button>
    <Sheet isOpen={isOpen} onOpenChange={setOpen}>
      <SheetHeader><SheetTitle>Sheet</SheetTitle></SheetHeader>
      <SheetBody>
        <div className="flex flex-col items-start gap-6">
          <PopoverTrigger>
            <Button variant="outline">Open popover</Button>
            <Popover aria-label="Options"><div className="flex flex-col gap-3"><Behind label="Inner" /><Select label="Unit" items={CURRENCIES} /></div></Popover>
          </PopoverTrigger>
        </div>
      </SheetBody>
    </Sheet>
  </>;
}

createRoot(document.getElementById("root")!).render(
  <KitProvider locale="en-US">
    <div className="flex flex-col items-start gap-6 p-6">
      <Button variant="outline">Other control</Button>
      <div className="w-(--size-step-64)"><Select label="Currency" items={CURRENCIES} /></div>
      <div className="h-(--size-step-24)" />
      <Behind label="Row" />
      <WithSheet />
      <MenuTrigger><Button variant="outline">Actions</Button><Menu aria-label="Actions"><MenuItem>Copy</MenuItem><MenuItem>Move</MenuItem></Menu></MenuTrigger>
      <PopoverTrigger><Button variant="outline">Details</Button><Popover aria-label="Details"><Button>Save</Button></Popover></PopoverTrigger>
    </div>
  </KitProvider>,
);
