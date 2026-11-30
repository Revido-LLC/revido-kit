"use client";

import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../card/card";
import { ActionRow } from "./action-row";

export const { meta, examples } = defineExamples(
  {
    component: "ActionRow",
    category: "actions",
    status: "beta",
    description: "End-aligned row of action buttons with the primary action last, an optional helper at the start, and a full-width stack in a narrow container.",
    whenToUse: [
      "Any group of form, dialog, card or section actions: Cancel and Save, Delete and Close, Download and Send.",
      "Hint or status text that belongs with the actions (\"Saved 2 minutes ago\", a validation message) through `helper`.",
      "Replaces `<div className=\"flex flex-wrap gap-2\">` wrapped around Buttons.",
    ],
    whenNotToUse: [
      "Equal-weight controls in a toolbar — use Toolbar.",
      "Switching between views or modes — use SegmentedControl.",
      "Actions on a table row — use the DataTable `actions` column.",
      "Card and dialog bottoms already are action rows — use CardFooter, DialogFooter, SheetFooter.",
    ],
    keyboard: ["Tab and Shift+Tab move through the buttons in visual order; the row adds no key handling of its own."],
    tokens: ["foreground-tertiary", "text-xs"],
    related: ["CardFooter", "DialogFooter", "SheetFooter", "Button", "Toolbar"],
    preview: () => (
      <div className="w-full max-w-sm">
        <ActionRow helper="Saved 2 minutes ago"><Button variant="secondary" size="sm">Cancel</Button><Button size="sm">Save</Button></ActionRow>
      </div>
    ),
    controls: { helper: { type: "boolean", default: true }, stack: { type: "select", options: ["auto", "never"], default: "auto" } },
    playground: ({ helper, stack }) => (
      <div className="w-full max-w-md">
        <ActionRow stack={stack as "auto" | "never"} helper={helper ? "Changes apply to every Client." : undefined}>
          <Button variant="secondary">Cancel</Button>
          <Button>Save changes</Button>
        </ActionRow>
      </div>
    ),
    playgroundCode: ({ helper, stack }) => `<ActionRow${stack === "never" ? ' stack="never"' : ""}${helper ? ' helper="Changes apply to every Client."' : ""}>\n  <Button variant="secondary">Cancel</Button>\n  <Button>Save changes</Button>\n</ActionRow>`,
  },
  [
    {
      name: "Primary last, right-aligned",
      description: "Quiet actions first, a destructive action next, the primary action last. Direct Buttons are reordered if written in another order, and a development warning names the mistake.",
      render: () => (
        <div className="flex w-full max-w-md flex-col gap-6">
          <ActionRow><Button variant="outline">Download PDF</Button><Button variant="secondary">Send reminder</Button><Button>Record payment</Button></ActionRow>
          <ActionRow><Button variant="secondary">Cancel</Button><Button variant="danger">Delete invoice</Button></ActionRow>
        </div>
      ),
      code: `<ActionRow>
  <Button variant="outline">Download PDF</Button>
  <Button variant="secondary">Send reminder</Button>
  <Button>Record payment</Button>
</ActionRow>`,
    },
    {
      name: "Helper text",
      description: "The helper takes the free space at the inline start and moves above the actions when it does not fit.",
      render: () => (
        <div className="w-full max-w-md">
          <ActionRow helper="Draft saved 2 minutes ago. Sending notifies 3 people."><Button variant="secondary">Save draft</Button><Button>Send</Button></ActionRow>
        </div>
      ),
      code: `<ActionRow helper="Draft saved 2 minutes ago. Sending notifies 3 people.">
  <Button variant="secondary">Save draft</Button>
  <Button>Send</Button>
</ActionRow>`,
    },
    {
      name: "Client billing card",
      description: "CardFooter is an ActionRow: the card's actions are end-aligned with the primary last, with no hand-rolled flex row.",
      render: () => (
        <Card className="w-full max-w-md">
          <CardHeader><CardTitle>Acme Studio billing</CardTitle></CardHeader>
          <CardContent>Net 30, invoiced monthly in euros.</CardContent>
          <CardFooter helper="Last invoice sent 12 Nov"><Button variant="outline">Open Xero</Button><Button>Create invoice</Button></CardFooter>
        </Card>
      ),
      code: `<CardFooter helper="Last invoice sent 12 Nov">
  <Button variant="outline">Open Xero</Button>
  <Button>Create invoice</Button>
</CardFooter>`,
    },
  ],
);
