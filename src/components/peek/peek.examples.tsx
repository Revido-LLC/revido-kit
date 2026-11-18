"use client";

import { PeekDescription, PeekTitle } from "./peek";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { EditableTitle } from "../editable-title/editable-title";
import { Peek, PeekBody, PeekClose, PeekFooter, PeekHeader } from "./peek";

function PeekDemo() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("Ship peek resize");
  return (
    <>
      <Button variant="outline" onPress={() => setOpen(true)}>
        Open peek
      </Button>
      <Peek isOpen={open} onOpenChange={setOpen} widthCookie="kit-peek-demo-width" aria-label="Task peek">
        <PeekHeader>
          <EditableTitle mode="clickToEdit" value={title} onChange={setTitle} />
          <PeekClose />
        </PeekHeader>
        <PeekBody>
          <p className="text-body text-foreground-secondary">
            Non-modal panel — the page behind stays usable. Drag the left edge to resize; Enter expands to
            full width; Escape closes when focus is inside.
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
      "Non-modal record peek — floats inset like the page shell (rounded card, shell inset), slides in/out from the right, resizable, cookie-persisted width. Enter expands within the same inset.",
    whenToUse: [
      "Space-to-peek on a list row (details beside the list).",
      "Quick inspection of a record without leaving the page.",
    ],
    whenNotToUse: [
      "Modal forms that must trap focus — use Sheet or Dialog.",
      "Full-page records — use a route + Page frame.",
    ],
    keyboard: [
      "Enter — expand / collapse to full width (focus inside)",
      "Escape — close when focus is inside",
      "← / → on resize handle — nudge width",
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

    { name: "Literal anatomy", description: "Static component anatomy; bind events in the consuming app.", render: () => (<Peek defaultOpen={false}><PeekHeader><PeekTitle>Draft</PeekTitle><PeekDescription>Inspect this draft.</PeekDescription></PeekHeader><PeekBody>Ready for review.</PeekBody><PeekFooter><PeekClose>Close</PeekClose></PeekFooter></Peek>), code: "<Peek defaultOpen={false}><PeekHeader><PeekTitle>Draft</PeekTitle><PeekDescription>Inspect this draft.</PeekDescription></PeekHeader><PeekBody>Ready for review.</PeekBody><PeekFooter><PeekClose>Close</PeekClose></PeekFooter></Peek>" },
  ],
);
