"use client";

import { useState } from "react";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { DatePicker } from "../date-picker/date-picker";
import { FilterButton, type FilterValue } from "../filter-bar/filter-bar";
import { TextField } from "../input/text-field";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { NumberField } from "../number-field/number-field";
import { Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "./sheet";

const SIDES = ["right", "left", "bottom"] as const;

const FILTER_FIELDS = [
  { id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "paid", label: "Paid" }, { value: "void", label: "Void" }] },
  { id: "owner", label: "Owner", options: [{ value: "ana", label: "Ana" }, { value: "bo", label: "Bo" }] },
];

function DrawerPickers() {
  const [filters, setFilters] = useState<FilterValue>({});
  return (
    <DialogTrigger>
      <Button>Edit invoice</Button>
      <Sheet size="lg">
        <SheetHeader><SheetTitle>Invoice</SheetTitle></SheetHeader>
        <SheetBody>
          <div className="flex items-center justify-between gap-2">
            <MenuTrigger>
              <Button variant="secondary" size="sm">Add line</Button>
              <Menu aria-label="Add line"><MenuItem id="service">Service</MenuItem><MenuItem id="expense">Expense</MenuItem><MenuItem id="discount">Discount</MenuItem></Menu>
            </MenuTrigger>
            <FilterButton fields={FILTER_FIELDS} value={filters} onChange={setFilters} />
          </div>
          <DatePicker label="Invoice date" displayFormat="day-month" />
          <NumberField label="Amount" align="end" startAdornment="€" endAdornment="EUR" defaultValue={1234.5} />
        </SheetBody>
        <SheetFooter><SheetClose /></SheetFooter>
      </Sheet>
    </DialogTrigger>
  );
}
const SIZES = ["sm", "md", "lg", "xl"] as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <DialogTrigger>
        <Button variant="outline" size="sm">Open sheet</Button>
        <Sheet size="sm">
          <SheetHeader><SheetTitle>Client details</SheetTitle></SheetHeader>
          <SheetBody>Willow Clinic</SheetBody>
          <SheetFooter><SheetClose>Close</SheetClose></SheetFooter>
        </Sheet>
      </DialogTrigger>
    ),
    component: "Sheet",
    category: "overlays",
    status: "stable",
    description: "Side or bottom panel with a scrolling body, pinned footer and optional swipe close guard.",
    whenToUse: [
      "Record details or edits next to the list the user came from.",
      "Create / edit forms (the default home for forms), long forms, filters and settings that need more room than a dialog.",
      "SheetBody owns its padding and column gap; let the body space children and center nested narrow Pages.",
    ],
    whenNotToUse: [
      "Short blocking decisions or confirmations — use Dialog / AlertDialog.",
      "Permanent navigation — use the sidebar.",
    ],
    keyboard: ["Escape — close", "Tab — cycle focus (trapped when modal)", "Swipe down on the bottom grabber — request close"],
    tokens: ["popover", "overlay", "shadow-dialog", "drawer-width-sm", "drawer-width-md", "drawer-width-lg", "drawer-width-xl", "drawer-inset", "drawer-flush", "z-overlay"],
    subcomponents: ["SheetHeader", "SheetTitle", "SheetDescription", "SheetBody", "SheetFooter", "SheetClose"],
    related: ["Dialog", "DialogTrigger", "ResizableGroup"],
    controls: {
      side: { type: "select", options: SIDES, default: "right" },
      size: { type: "select", options: SIZES, default: "md" },
      modal: { type: "boolean", default: true },
    },
    playground: ({ side, size, modal }) => (
      <DialogTrigger>
        <Button variant="outline">Open sheet</Button>
        <Sheet side={side as (typeof SIDES)[number]} size={size as (typeof SIZES)[number]} modal={modal}>
          <SheetHeader>
            <SheetTitle>Lead details</SheetTitle>
            <SheetDescription>Willow Clinic · added 3 days ago</SheetDescription>
          </SheetHeader>
          <SheetBody>Owner, stage, value and activity go here.</SheetBody>
          <SheetFooter>
            <SheetClose>Close</SheetClose>
            <Button>Save</Button>
          </SheetFooter>
        </Sheet>
      </DialogTrigger>
    ),
  },
  [
    {
      name: "Decision phone sheet",
      description: "The bottom sheet stops at 95dvh; a grabber requests close, and the footer remains visible above the safe area while the body scrolls.",
      render: () => (
        <DialogTrigger>
          <Button>Open decision</Button>
          <Sheet side="bottom" onRequestClose={() => true}>
            <SheetHeader><SheetTitle>Estimate review</SheetTitle></SheetHeader>
            <SheetBody><p>Size · Large</p><p>Why · three cited reasons</p></SheetBody>
            <SheetFooter aria-label="Decide"><Button>Approve</Button><SheetClose>Close</SheetClose></SheetFooter>
          </Sheet>
        </DialogTrigger>
      ),
      code: '<Sheet side="bottom" maxHeight="95dvh" onRequestClose={() => !hasUnsavedEdits}>\n  <SheetHeader><SheetTitle>Estimate review</SheetTitle></SheetHeader>\n  <SheetBody>…</SheetBody>\n  <SheetFooter aria-label="Decide">…</SheetFooter>\n</Sheet>',
    },
    {
      name: "Form drawer",
      description:
        "Create/edit forms open in a right-side Sheet, not a Dialog: header, scrolling body, footer with cancel on the start and one primary action on the right.",
      render: () => (
        <DialogTrigger>
          <Button>New client</Button>
          <Sheet>
            {({ close }) => (
              <form
                className="contents"
                onSubmit={(event) => {
                  event.preventDefault();
                  close();
                }}
              >
                <SheetHeader>
                  <SheetTitle>New client</SheetTitle>
                  <SheetDescription>You can add contacts after creating it.</SheetDescription>
                </SheetHeader>
                <SheetBody>
                  <TextField label="Name" name="name" isRequired />
                </SheetBody>
                <SheetFooter>
                  <SheetClose />
                  <Button type="submit">Create client</Button>
                </SheetFooter>
              </form>
            )}
          </Sheet>
        </DialogTrigger>
      ),
      code: `<DialogTrigger>
  <Button>New client</Button>
  <Sheet>
    <SheetHeader>
      <SheetTitle>New client</SheetTitle>
      <SheetDescription>You can add contacts after creating it.</SheetDescription>
    </SheetHeader>
    <SheetBody><TextField label="Name" isRequired /></SheetBody>
    <SheetFooter>
      <SheetClose />
      <Button type="submit">Create client</Button>
    </SheetFooter>
  </Sheet>
</DialogTrigger>`,
    },
    {
      name: "Pickers in a drawer",
      description: "Side sheets float inset from the viewport with rounded corners. Popovers, menus, calendars and the Filter popover opened inside flip and shift to stay inside the viewport and the drawer, and cap their width to the space available — a 34rem filter in a narrow drawer or on a phone shrinks instead of being clipped.",
      render: () => <DrawerPickers />,
      code: `<DialogTrigger>
  <Button>Edit invoice</Button>
  <Sheet size="lg">
    <SheetHeader><SheetTitle>Invoice</SheetTitle></SheetHeader>
    <SheetBody>
      <FilterButton fields={fields} value={filters} onChange={setFilters} />
      <DatePicker label="Invoice date" displayFormat="day-month" />
      <NumberField label="Amount" align="end" endAdornment="EUR" />
      <MenuTrigger><Button>Add line</Button><Menu>…</Menu></MenuTrigger>
    </SheetBody>
  </Sheet>
</DialogTrigger>`,
    },
    {
      name: "Sides",
      description: "Right is the default; bottom suits mobile-first flows.",
      render: () => (
        <ExampleMatrix label="Sheet sides" rows={SIDES} columns={["Open"] as const} renderCell={(side) => (
          <DialogTrigger>
            <Button variant="outline">{side}</Button>
            <Sheet side={side}>
              <SheetHeader><SheetTitle>From the {side}</SheetTitle></SheetHeader>
              <SheetBody>Sheets slide in with the panel spring.</SheetBody>
              <SheetFooter><SheetClose>Close</SheetClose></SheetFooter>
            </Sheet>
          </DialogTrigger>
        )} />
      ),
      code: `<DialogTrigger>
  <Button variant="outline">Filters</Button>
  <Sheet side="left" size="sm">
    <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
    <SheetBody>…</SheetBody>
  </Sheet>
</DialogTrigger>`,
    },
    {
      name: "Edit record",
      description: "Shows edit record with Sheet. Use it for record details or edits next to the list the user came from.",
      render: () => (
        <DialogTrigger>
          <Button>Edit deal</Button>
          <Sheet size="lg">
            <SheetHeader>
              <SheetTitle>Website redesign</SheetTitle>
              <SheetDescription>Deal · Willow Clinic</SheetDescription>
            </SheetHeader>
            <SheetBody className="flex flex-col gap-3">
              <p className="text-foreground-secondary">Stage: Proposal sent</p>
              <p className="text-foreground-secondary">Value: €24,000</p>
            </SheetBody>
            <SheetFooter>
              <SheetClose />
              <Button>Save changes</Button>
            </SheetFooter>
          </Sheet>
        </DialogTrigger>
      ),
      code: `<DialogTrigger>
  <Button>Edit deal</Button>
  <Sheet size="lg">
    <SheetHeader>
      <SheetTitle>Website redesign</SheetTitle>
      <SheetDescription>Deal · Willow Clinic</SheetDescription>
    </SheetHeader>
    <SheetBody>…</SheetBody>
    <SheetFooter>
      <SheetClose />
      <Button>Save changes</Button>
    </SheetFooter>
  </Sheet>
</DialogTrigger>`,
    },
    {
      name: "Non-modal (peek)",
      description: "modal={false}: no backdrop, the page stays usable; Escape inside closes it.",
      render: () => <PeekExample />,
      code: `<Sheet modal={false} isOpen={open} onOpenChange={setOpen} aria-label="Peek">…</Sheet>`,
    },
    {
      name: "Open in the page",
      description: "`inline` draws the sheet where you write it, as high as its place, for docs, previews and tests. It covers nothing.",
      render: () => (
        <div className="h-(--size-step-80)">
          <Sheet inline size="sm">
            <SheetHeader>
              <SheetTitle>Website redesign</SheetTitle>
              <SheetDescription>Deal · Willow Clinic</SheetDescription>
            </SheetHeader>
            <SheetBody>Stage: Proposal sent</SheetBody>
            <SheetFooter>
              <SheetClose />
              <Button>Save changes</Button>
            </SheetFooter>
          </Sheet>
        </div>
      ),
      code: `<Sheet inline size="sm">
  <SheetHeader>
    <SheetTitle>Website redesign</SheetTitle>
    <SheetDescription>Deal · Willow Clinic</SheetDescription>
  </SheetHeader>
  <SheetBody>Stage: Proposal sent</SheetBody>
  <SheetFooter>
    <SheetClose />
    <Button>Save changes</Button>
  </SheetFooter>
</Sheet>`,
    },
  ],
);

function PeekExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onPress={() => setOpen((value) => !value)}>
        {open ? "Close peek" : "Peek"}
      </Button>
      <Sheet modal={false} size="sm" isOpen={open} onOpenChange={setOpen} aria-label="Peek">
        <SheetHeader>
          <SheetTitle>REV-128</SheetTitle>
          <SheetDescription>Fix invoice rounding</SheetDescription>
        </SheetHeader>
        <SheetBody>The list behind stays interactive.</SheetBody>
      </Sheet>
    </>
  );
}
