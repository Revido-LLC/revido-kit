import { useState } from "react";
import { createRoot } from "react-dom/client";
import { BulkActionBar, Button, CommandDialog, CommandInput, CommandItem, CommandList, DataTable, Dialog, DialogBody, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, KitProvider, Peek, PeekBody, PeekFooter, PeekHeader, PeekTitle, ResponsivePanel, SearchField, Sheet, SheetBody, SheetFooter, SheetHeader, SheetTitle, StepDots, TextField, Toaster, toast } from "../../src";
import "./style.css";

/** Everything that is fixed to the screen, with a long body, a field at its end and a footer. */
const lines = Array.from({ length: 40 }, (_, index) => <p key={index}>{`Line ${index + 1}`}</p>);
const body = <>{lines}<TextField label="Last field" /></>;
const save = <Button>Save</Button>;

function Phone() {
  const [peek, setPeek] = useState(false);
  const [palette, setPalette] = useState(false);
  const [panel, setPanel] = useState(false);
  const [selected, setSelected] = useState(0);
  const [step, setStep] = useState(1);
  return (
    <main className="flex min-h-[200vh] flex-col items-start gap-4 bg-background p-4 text-foreground">
      {(["right", "left", "bottom"] as const).map((side) => (
        <DialogTrigger key={side}>
          <Button>{`Open ${side} sheet`}</Button>
          <Sheet side={side}><SheetHeader><SheetTitle>Sheet</SheetTitle></SheetHeader><SheetBody>{body}</SheetBody><SheetFooter>{save}</SheetFooter></Sheet>
        </DialogTrigger>
      ))}
      <DialogTrigger>
        <Button>Open dialog</Button>
        <Dialog><DialogHeader><DialogTitle>Dialog</DialogTitle></DialogHeader><DialogBody>{body}</DialogBody><DialogFooter>{save}</DialogFooter></Dialog>
      </DialogTrigger>
      <Button onPress={() => setPeek(true)}>Open peek</Button>
      <Peek isOpen={peek} onOpenChange={setPeek}><PeekHeader><PeekTitle>Peek</PeekTitle></PeekHeader><PeekBody>{body}</PeekBody><PeekFooter>{save}</PeekFooter></Peek>
      <Button onPress={() => setPalette(true)}>Open palette</Button>
      <CommandDialog isOpen={palette} onOpenChange={setPalette}><CommandInput placeholder="Find" /><CommandList>{lines.map((_, index) => <CommandItem key={index}>{`Command ${index + 1}`}</CommandItem>)}</CommandList></CommandDialog>
      <Button onPress={() => setPanel(true)}>Open panel</Button>
      <ResponsivePanel label="Panel" active={panel} className={panel ? undefined : "hidden"} onDismiss={() => setPanel(false)}><div data-testid="panel-content">{lines}</div></ResponsivePanel>
      <Button onPress={() => setSelected(3)}>Select rows</Button>
      <BulkActionBar count={selected} onClear={() => setSelected(0)} actions={<Button size="sm">Archive</Button>} />
      <Button onPress={() => toast("Project archived", { duration: Infinity, action: { label: "Undo", onClick: () => {} }, cancel: { label: "Cancel", onClick: () => {} } })}>Show toast</Button>
      <Toaster closeButton />
      <StepDots count={5} step={step} onStepChange={setStep} />
      <output aria-label="Current step">{step}</output>
      <SearchField aria-label="Find" defaultValue="Ada" />
      <DataTable aria-label="People" selectable data={[{ id: "1", name: "Ada" }, { id: "2", name: "Bo" }]} columns={[{ accessorKey: "name", header: "Name", enableSorting: true }]} />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<KitProvider><Phone /></KitProvider>);
