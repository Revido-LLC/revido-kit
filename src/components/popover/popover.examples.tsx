"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { Button } from "../button/button";
import { Popover, PopoverTrigger } from "./popover";

const PLACEMENTS = ["bottom start", "bottom", "top", "end", "start"] as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => <QuickEdit />,
    component: "Popover",
    category: "overlays",
    status: "stable",
    description: "Floating panel anchored to a trigger for quick edits, pickers and previews.",
    whenToUse: ["Inline editing of one property (assignee, due date, estimate).", "Small forms and previews tied to a control."],
    whenNotToUse: [
      "A list of actions — use Menu.",
      "A text hint — use Tooltip.",
      "A task that must block the page — use Dialog.",
    ],
    keyboard: ["Enter / Space on the trigger — open", "Escape — close and return focus"],
    tokens: ["popover", "border", "shadow-popover", "radius-control", "z-popover"],
    subcomponents: ["PopoverTrigger"],
    related: ["Menu", "Tooltip", "Dialog"],
    controls: { placement: { type: "select", options: PLACEMENTS, default: "bottom start" } },
    playground: ({ placement }) => (
      <PopoverTrigger>
        <Button variant="outline">Open popover</Button>
        <Popover placement={placement as (typeof PLACEMENTS)[number]} aria-label="Example">
          <p className="text-foreground-secondary">Anchored content.</p>
        </Popover>
      </PopoverTrigger>
    ),
  },
  [
    {
      name: "Quick edit",
      description: "Pick a value: it saves and closes. The current value is highlighted.",
      render: () => <QuickEdit />,
      code: `const [points, setPoints] = useState(3);
const [open, setOpen] = useState(false);
<PopoverTrigger isOpen={open} onOpenChange={setOpen}>
  <Button variant="outline" size="sm">Estimate: {points} pts</Button>
  <Popover aria-label="Edit estimate">
    {[1, 2, 3, 5, 8].map((v) => (
      <Button key={v} variant={v === points ? "primary" : "outline"} aria-pressed={v === points}
        onPress={() => { setPoints(v); setOpen(false); }}>{v}</Button>
    ))}
  </Popover>
</PopoverTrigger>`,
    },
    {
      name: "Placements",
      description: "Shows placements with Popover. Use it for inline editing of one property (assignee, due date, estimate).",
      render: () => (
        <ExampleMatrix label="Popover placements" rows={PLACEMENTS} columns={["Popover"] as const} renderCell={(placement) => (
            <PopoverTrigger>
              <Button variant="outline" size="sm">
                Open popover
              </Button>
              <Popover placement={placement} aria-label={placement}>
                Placed {placement}
              </Popover>
            </PopoverTrigger>
          )} />
      ),
      code: `<Popover placement="top" aria-label="Details">…</Popover>`,
    },

    {
      name: "Payment terms",
      description: "Tuck a short explanation behind a button when only some people need it.",
      render: () => (
        <PopoverTrigger>
          <Button variant="outline">Payment terms</Button>
          <Popover>Invoices are due 30 days after they are sent.</Popover>
        </PopoverTrigger>
      ),
      code: `<PopoverTrigger>
  <Button variant="outline">Payment terms</Button>
  <Popover>Invoices are due 30 days after they are sent.</Popover>
</PopoverTrigger>`,
    },
    {
      name: "Open in the page",
      description: "`inline` draws the popover where you write it, for docs, previews and tests. Nothing opens, and it does not take the focus.",
      render: () => (
        <Popover inline size="xs" aria-label="Payment terms">
          Invoices are due 30 days after they are sent.
        </Popover>
      ),
      code: `<Popover inline size="xs" aria-label="Payment terms">
  Invoices are due 30 days after they are sent.
</Popover>`,
    },
  ],
);

function QuickEdit() {
  const [points, setPoints] = useState(3);
  const [open, setOpen] = useState(false);
  return (
    <PopoverTrigger isOpen={open} onOpenChange={setOpen}>
      <Button variant="outline" size="sm">
        Estimate: {points} pts
      </Button>
      <Popover aria-label="Edit estimate" size="xs">
        <div className="flex flex-col gap-3">
          <p className="font-medium">Estimate</p>
          <div className="flex gap-1">
            {[1, 2, 3, 5, 8].map((value) => (
              <Button
                key={value}
                variant={value === points ? "primary" : "outline"}
                size="sm"
                aria-pressed={value === points}
                onPress={() => {
                  setPoints(value);
                  setOpen(false);
                }}
              >
                {value}
              </Button>
            ))}
          </div>
        </div>
      </Popover>
    </PopoverTrigger>
  );
}
