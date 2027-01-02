"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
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

const SIZES = ["sm", "md", "lg", "xl", "full"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "Dialog",
    category: "overlays",
    status: "stable",
    description: "Modal dialog for a focused task: 10px radius, dimmed backdrop, zoom/fade in.",
    whenToUse: [
      "A short blocking decision or one-field task that must finish (or be cancelled) before returning to the page: rename, pick an option.",
      "Content that needs the user's full attention.",
      "DialogBody uses a column gap for sibling content and owns its inset with padding; nested narrow Pages center themselves.",
    ],
    whenNotToUse: [
      "Confirming a destructive action — use AlertDialog.",
      "Create / edit forms and record details next to a list — use a right-side Sheet (see its Form drawer example).",
      "Light, contextual content anchored to a control — use Popover.",
    ],
    keyboard: ["Escape — close", "Tab / Shift+Tab — cycle focus inside (trapped)"],
    tokens: ["popover", "overlay", "border", "shadow-dialog", "radius-dialog", "z-modal"],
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
    preview: () => (
      <DialogTrigger>
        <Button size="sm" variant="outline">Rename project</Button>
        <Dialog size="sm">
          <DialogHeader><DialogTitle>Rename project</DialogTitle></DialogHeader>
          <DialogBody>The new name shows everywhere.</DialogBody>
          <DialogFooter><DialogClose /><Button size="sm">Save</Button></DialogFooter>
        </Dialog>
      </DialogTrigger>
    ),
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
      description: "sm 400 · md 520 (default) · lg 640 · xl 800 · full (viewport minus overlay padding).",
      render: () => (
        <ExampleMatrix label="Dialog sizes" rows={SIZES} columns={["Dialog"] as const} renderCell={(size) => (
            <DialogTrigger>
              <Button variant="outline">Open dialog</Button>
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
          )} />
      ),
      code: `<DialogTrigger>
  <Button variant="outline">Open</Button>
  <Dialog size="lg">
    <DialogHeader><DialogTitle>Edit project</DialogTitle></DialogHeader>
    <DialogBody>…</DialogBody>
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
    {
      name: "Layered preview",
      description: "A lightbox stays above the record dialog; closing the preview returns focus to its trigger.",
      render: () => <DialogTrigger><Button variant="outline">Open layered preview</Button><Dialog><DialogHeader><DialogTitle>Record attachments</DialogTitle></DialogHeader><DialogBody>
        <DialogTrigger><Button>Preview attachment</Button><Dialog size="lg"><DialogHeader><DialogTitle>Attachment preview</DialogTitle></DialogHeader><DialogBody><div role="img" aria-label="Sample attachment" className="flex min-h-(--size-step-48) items-center justify-center rounded-card bg-primary-subtle text-primary-text">Sample attachment</div></DialogBody><DialogFooter><DialogClose>Close preview</DialogClose></DialogFooter></Dialog></DialogTrigger>
      </DialogBody><DialogFooter><DialogClose>Close record</DialogClose></DialogFooter></Dialog></DialogTrigger>,
      code: '<Dialog isOpen={previewOpen} onOpenChange={setPreviewOpen} aria-label="Attachment preview">\n  <DialogBody>{image}</DialogBody>\n</Dialog>',
    },

    {
      name: "Invoice details",
      description: "Compose these parts when people read a record and then return to the page.",
      render: () => (
        <DialogTrigger>
          <Button variant="outline">View invoice</Button>
          <Dialog>
            <DialogHeader>
              <DialogTitle>Invoice INV-204</DialogTitle>
              <DialogDescription>Sent to Harbor Studio on October 1.</DialogDescription>
            </DialogHeader>
            <DialogBody>Design work, due on October 31.</DialogBody>
            <DialogFooter>
              <DialogClose>Close</DialogClose>
            </DialogFooter>
          </Dialog>
        </DialogTrigger>
      ),
      code: `<DialogTrigger>
  <Button variant="outline">View invoice</Button>
  <Dialog>
    <DialogHeader>
      <DialogTitle>Invoice INV-204</DialogTitle>
      <DialogDescription>Sent to Harbor Studio on October 1.</DialogDescription>
    </DialogHeader>
    <DialogBody>Design work, due on October 31.</DialogBody>
    <DialogFooter>
      <DialogClose>Close</DialogClose>
    </DialogFooter>
  </Dialog>
</DialogTrigger>`,
    },
    {
      name: "Open in the page",
      description: "`inline` draws the dialog where you write it, for docs, previews and tests. It covers nothing and does not take the focus.",
      render: () => (
        <Dialog inline size="sm">
          <DialogHeader>
            <DialogTitle>Archive project?</DialogTitle>
            <DialogDescription>Its tasks stay available in reports.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose />
            <Button>Archive</Button>
          </DialogFooter>
        </Dialog>
      ),
      code: `<Dialog inline size="sm">
  <DialogHeader>
    <DialogTitle>Archive project?</DialogTitle>
    <DialogDescription>Its tasks stay available in reports.</DialogDescription>
  </DialogHeader>
  <DialogFooter>
    <DialogClose />
    <Button>Archive</Button>
  </DialogFooter>
</Dialog>`,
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
