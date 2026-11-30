"use client";

import { PeekDescription, PeekTitle } from "./peek";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { EditableTitle } from "../editable-title/editable-title";
import { Peek, PeekBody, PeekClose, PeekFooter, PeekHeader } from "./peek";
import { createDataTableColumnHelper, DataTable } from "../data-table";

type Invoice = { id: string; number: string; client: string };
const INVOICES: Invoice[] = [{ id: "1", number: "INV-0033", client: "City Limousines" }, { id: "2", number: "INV-0034", client: "Acme Studio" }, { id: "3", number: "INV-0035", client: "Northwind Traders" }];
const invoiceHelper = createDataTableColumnHelper<Invoice>();
const invoiceColumns = invoiceHelper.columns([invoiceHelper.identifier("number", { header: "Number" }), invoiceHelper.stack("client", { header: "Client" })]);

/** A list with a record peek beside it: a press on a row switches the record, a press on empty space dismisses. */
function ListPeekDemo() {
  const [current, setCurrent] = useState<Invoice | null>(INVOICES[1]!);
  const [dirty, setDirty] = useState(false);
  return (
    <div className="flex w-full flex-col gap-3">
      <DataTable aria-label="Invoices" data={INVOICES} columns={invoiceColumns} hidePagination onRowAction={setCurrent} />
      <label className="flex items-center gap-2 text-xs text-foreground-secondary"><input type="checkbox" checked={dirty} onChange={(event) => setDirty(event.target.checked)} /> The open record has unsaved edits (an outside press is blocked)</label>
      <p className="text-xs text-foreground-tertiary">Press a row: the peek switches. Press empty page space: it closes. Escape closes it too.</p>
      <Peek isOpen={current !== null} onOpenChange={(open) => { if (!open) setCurrent(null); }} aria-label="Invoice" onInteractOutside={(event) => { if (dirty) event.preventDefault(); }}>
        <PeekHeader><PeekTitle>{current?.number}</PeekTitle><PeekClose /></PeekHeader>
        <PeekBody>{current?.client}</PeekBody>
      </Peek>
    </div>
  );
}

function PeekDemo({ defaultExpanded = false }: { defaultExpanded?: boolean }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("Ship peek resize");
  return (
    <>
      <Button variant="outline" onPress={() => setOpen(true)}>
        Open peek
      </Button>
      <Peek isOpen={open} onOpenChange={setOpen} widthCookie="kit-peek-demo-width" aria-label="Task peek" defaultExpanded={defaultExpanded}>
        <PeekHeader>
          <EditableTitle mode="clickToEdit" value={title} onChange={setTitle} />
          <PeekClose />
        </PeekHeader>
        <PeekBody>
          <p className="text-body text-foreground-secondary">
            The page beside the panel stays usable; controls under it are inert. Drag the left edge to
            resize; Enter expands to full width (modal); Escape returns focus to the opener.
          </p>
        </PeekBody>
        <PeekFooter>
          <Button variant="ghost" onPress={() => setOpen(false)}>
            Close
          </Button>
          <Button onPress={() => setOpen(false)}>Save</Button>
        </PeekFooter>
      </Peek>
    </>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <PeekDemo />,
    component: "Peek",
    category: "overlays",
    status: "stable",
    description:
      "Record peek — floats inset like the page shell (rounded card, shell inset), slides in/out from the right, resizable, cookie-persisted width. Page controls under it are inert; at full viewport width it is a modal dialog. Enter expands within the same inset.",
    whenToUse: [
      "Space-to-peek on a list row (details beside the list).",
      "Quick inspection of a record without leaving the page.",
    ],
    whenNotToUse: [
      "Forms that must block the page at every width — use Sheet or Dialog (Peek is modal only at full viewport width).",
      "Full-page records — use a route + Page frame.",
    ],
    keyboard: [
      "Enter — expand / collapse to full width (focus inside)",
      "Escape — close when focus is inside; focus returns to the opener",
      "Tab / Shift+Tab — stay in the peek and the visible page; from the last control Tab returns to the opener (wraps inside a full-width peek)",
      "← / → on resize handle — nudge width (the handle is not a tab stop when the peek is full width)",
    ],
    tokens: ["popover", "shadow-dialog", "z-modal", "border", "rounded-card"],
    related: ["Sheet", "ListView", "EditableTitle", "Dialog"],
    subcomponents: [
      "PeekHeader",
      "PeekTitle",
      "PeekDescription",
      "PeekBody",
      "PeekFooter",
      "PeekClose",
      "peekWidthFromCookie",
    ],
    playground: () => <PeekDemo />,
  },
  [
    {
      name: "Dismiss on an outside press",
      description: "Pressing outside closes the peek (mouse or touch); Escape inside closes it; focus returns to the opener. A row marked data-peek-switch (DataTable rows with a row action are) switches the record instead. Menus, selects, tooltips and dialogs opened from the peek are not outside; an open select takes the press first. A drag or text selection never dismisses. Opt out with dismissOnOutsidePress={false}, or guard with onInteractOutside.",
      render: () => <ListPeekDemo />,
      code: `<DataTable aria-label="Invoices" data={invoices} columns={columns} onRowAction={(row) => setCurrent(row)} />   {/* rows switch the open peek */}
<Peek isOpen={current !== null} onOpenChange={(open) => { if (!open) setCurrent(null); }} aria-label="Invoice"
  // Dirty form? Keep it open (or ask "Discard changes?" yourself, then close):
  onInteractOutside={(event) => { if (form.isDirty) event.preventDefault(); }}
  // dismissOnOutsidePress={false} turns the gesture off entirely.
>
  <PeekHeader><PeekTitle>{current?.number}</PeekTitle><PeekClose /></PeekHeader>
  <PeekBody>…</PeekBody>
</Peek>`,
    },
    {
      name: "Resizable peek",
      description: "Shows resizable peek with Peek. Use it for space-to-peek on a list row (details beside the list).",
      render: () => <PeekDemo />,
      code: `<Peek isOpen={open} onOpenChange={setOpen} widthCookie="revido-peek-width">
  <PeekHeader>
    <EditableTitle value={title} onChange={setTitle} />
    <PeekClose />
  </PeekHeader>
  <PeekBody>…</PeekBody>
</Peek>`,
    },
    {
      name: "Full width is modal",
      description: "At full viewport width the peek is a modal dialog: the rest of the app is inert and Tab wraps inside it.",
      render: () => <PeekDemo defaultExpanded />,
      code: `<Peek isOpen={open} onOpenChange={setOpen} defaultExpanded aria-label="Task peek">…</Peek>`,
    },

    { name: "Literal anatomy", description: "Static component anatomy; bind events in the consuming app.", render: () => (<Peek defaultOpen={false}><PeekHeader><PeekTitle>Draft</PeekTitle><PeekDescription>Inspect this draft.</PeekDescription></PeekHeader><PeekBody>Ready for review.</PeekBody><PeekFooter><PeekClose>Close</PeekClose></PeekFooter></Peek>), code: "<Peek defaultOpen={false}><PeekHeader><PeekTitle>Draft</PeekTitle><PeekDescription>Inspect this draft.</PeekDescription></PeekHeader><PeekBody>Ready for review.</PeekBody><PeekFooter><PeekClose>Close</PeekClose></PeekFooter></Peek>" },
  ],
);
