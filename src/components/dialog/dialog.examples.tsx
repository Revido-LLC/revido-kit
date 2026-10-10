import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

const SIZES = ["sm", "md", "lg", "xl"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "Dialog",
    category: "overlays",
    status: "stable",
    description: "Modal dialog for a focused task: 10px radius, dimmed backdrop, zoom/fade in.",
    whenToUse: [
      "A short task that must finish (or be cancelled) before returning to the page: create, rename, edit a few fields.",
      "Content that needs the user's full attention.",
    ],
    whenNotToUse: [
      "Confirming a destructive action — use AlertDialog.",
      "Long forms or record details next to a list — use Sheet.",
      "Light, contextual content anchored to a control — use Popover.",
    ],
    keyboard: ["Escape — close", "Tab / Shift+Tab — cycle focus inside (trapped)"],
    tokens: ["popover", "overlay", "border", "shadow-dialog", "radius-dialog", "z-dialog"],
    subcomponents: [
      "DialogTrigger",
      "DialogHeader",
      "DialogTitle",
      "DialogDescription",
      "DialogBody",
      "DialogFooter",
      "DialogClose",
    ],
    related: ["AlertDialog", "Sheet", "Popover", "CommandDialog"],
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      title: { type: "text", default: "Rename project" },
    },
    playground: ({ size, title }) => (
      <DialogTrigger>
        <Button variant="outline">Open dialog</Button>
        <Dialog size={size as (typeof SIZES)[number]}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>The new name shows everywhere the project appears.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose />
            <Button>Save</Button>
          </DialogFooter>
        </Dialog>
      </DialogTrigger>
    ),
  },
  [
    {
      name: "Sizes",
      description: "sm 400 · md 520 (default) · lg 640 · xl 800.",
      render: () => (
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <DialogTrigger key={size}>
              <Button variant="outline">{size}</Button>
              <Dialog size={size}>
                <DialogHeader>
                  <DialogTitle>Size {size}</DialogTitle>
                </DialogHeader>
                <DialogBody>Dialogs grow to their max width and scroll their body when tall.</DialogBody>
                <DialogFooter>
                  <DialogClose>Close</DialogClose>
                </DialogFooter>
              </Dialog>
            </DialogTrigger>
          ))}
        </div>
      ),
      code: `<DialogTrigger>
  <Button variant="outline">Open</Button>
  <Dialog size="lg">…</Dialog>
</DialogTrigger>`,
    },
    {
      name: "Form dialog",
      description: "Header, body, footer with one primary action on the right.",
      render: () => (
        <DialogTrigger>
          <Button>New client</Button>
          <Dialog>
            {({ close }) => (
              <form
                className="contents"
                onSubmit={(event) => {
                  event.preventDefault();
                  close();
                }}
              >
                <DialogHeader>
                  <DialogTitle>New client</DialogTitle>
                  <DialogDescription>You can add contacts after creating it.</DialogDescription>
                </DialogHeader>
                <DialogBody>
                  <input
                    aria-label="Client name"
                    placeholder="Client name"
                    className="h-control w-full rounded-control border border-input bg-background-raised px-2.5 text-body outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
                  />
                </DialogBody>
                <DialogFooter>
                  <DialogClose />
                  <Button type="submit">Create client</Button>
                </DialogFooter>
              </form>
            )}
          </Dialog>
        </DialogTrigger>
      ),
      code: `<DialogTrigger>
  <Button>New client</Button>
  <Dialog>
    <DialogHeader>
      <DialogTitle>New client</DialogTitle>
      <DialogDescription>You can add contacts after creating it.</DialogDescription>
    </DialogHeader>
    <DialogBody><TextField label="Name" /></DialogBody>
    <DialogFooter>
      <DialogClose />
      <Button type="submit">Create client</Button>
    </DialogFooter>
  </Dialog>
</DialogTrigger>`,
    },
    {
      name: "Controlled",
      description: "Open from code (e.g. a shortcut) with isOpen / onOpenChange — no trigger needed.",
      render: () => <ControlledExample />,
      code: `const [open, setOpen] = useState(false);
<Dialog isOpen={open} onOpenChange={setOpen} aria-label="Keyboard shortcuts">…</Dialog>`,
    },
  ],
);

function ControlledExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" onPress={() => setOpen(true)}>
        Keyboard shortcuts
      </Button>
      <Dialog size="sm" isOpen={open} onOpenChange={setOpen} aria-label="Keyboard shortcuts">
        <DialogBody className="pt-5">Press ? anywhere to open this list.</DialogBody>
        <DialogFooter>
          <DialogClose>Got it</DialogClose>
        </DialogFooter>
      </Dialog>
    </>
  );
}
