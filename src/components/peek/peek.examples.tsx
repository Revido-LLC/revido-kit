"use client";

import { PeekDescription, PeekTitle } from "./peek";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { EditableTitle } from "../editable-title/editable-title";
import { Peek, PeekBody, PeekClose, PeekFooter, PeekHeader } from "./peek";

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

    {
      name: "Client summary",
      description: "Open a short summary while the page behind it stays in place.",
      render: () => (
        <DialogTrigger>
          <Button variant="outline">View client</Button>
          <Peek>
            <PeekHeader>
              <PeekTitle>Harbor Studio</PeekTitle>
              <PeekDescription>Client since March 2024</PeekDescription>
            </PeekHeader>
            <PeekBody>Two active projects and one unpaid invoice.</PeekBody>
            <PeekFooter>
              <PeekClose>Close</PeekClose>
            </PeekFooter>
          </Peek>
        </DialogTrigger>
      ),
      code: `<DialogTrigger>
  <Button variant="outline">View client</Button>
  <Peek>
    <PeekHeader>
      <PeekTitle>Harbor Studio</PeekTitle>
      <PeekDescription>Client since March 2024</PeekDescription>
    </PeekHeader>
    <PeekBody>Two active projects and one unpaid invoice.</PeekBody>
    <PeekFooter>
      <PeekClose>Close</PeekClose>
    </PeekFooter>
  </Peek>
</DialogTrigger>`,
    },
  ],
);
