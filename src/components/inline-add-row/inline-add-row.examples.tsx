"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { InlineAddRow } from "./inline-add-row";

function CreateDemo({ compact = true, fail = false }: { compact?: boolean; fail?: boolean }) {
  const [created, setCreated] = useState<string[]>([]);
  const [form, setForm] = useState(false);
  return <div className="w-full flex flex-col gap-2">
    {created.map((name, index) => <p key={index} className="text-body text-foreground">{name}</p>)}
    <InlineAddRow label="Add task" compact={compact} onCreate={async (name) => { if (fail) throw new Error("Could not create the task. Retry or open the full form."); setCreated((items) => [...items, name]); }} onOpenFullForm={() => setForm(true)} />
    {form && <p role="status" className="text-xs text-foreground-tertiary">Full form requested</p>}
  </div>;
}

function ControlledDemo() {
  const [open, setOpen] = useState(false);
  return <div className="flex w-full flex-col gap-2">
    <Button variant="outline" size="sm" className="self-start" onPress={() => setOpen((value) => !value)}>{open ? "Close editor" : "Open editor"}</Button>
    <InlineAddRow label="Add task" onCreate={() => {}} isOpen={open} onOpenChange={setOpen} hideTrigger />
  </div>;
}

export const { meta, examples } = defineExamples(
  {
    component: "InlineAddRow",
    category: "actions",
    status: "stable",
    description: "Inline creation at the end of a related-item list, with retained drafts and an optional full form.",
    whenToUse: ["Create several child records using only their names.", "Keep a section-header add action while sharing its inline editor state."],
    whenNotToUse: ["Records require multiple fields before creation: open the canonical form."],
    keyboard: ["Enter creates and keeps the field open for the next item.", "Escape closes without creating; blur never submits."],
    tokens: ["foreground-tertiary", "background-hover", "h-control", "radius-control"],
    related: ["WorkItemRow", "WorkItemList", "TextField", "Button"],
    controls: { compact: { type: "boolean", default: true } },
    preview: () => <InlineAddRow label="Add task" onCreate={() => {}} />,
    playground: (props) => <CreateDemo {...props} />,
  },
  [
    { name: "Create repeatedly",
    description: "Shows create repeatedly with InlineAddRow. Use it to create several child records using only their names.", render: () => <CreateDemo />, code: `<InlineAddRow label="Add task" onCreate={createTask} onOpenFullForm={openTaskForm} compact />` },
    { name: "Failed draft",
    description: "Shows failed draft with InlineAddRow. Use it to create several child records using only their names.", render: () => <CreateDemo fail />, code: `<InlineAddRow label="Add task" onCreate={createTask} />` },
    { name: "Full form only",
    description: "Shows full form only with InlineAddRow. Use it to create several child records using only their names.", render: () => <InlineAddRow label="Add feature" onOpenFullForm={() => {}} />, code: `<InlineAddRow label="Add feature" onOpenFullForm={openFeatureForm} />` },
    { name: "Controlled editor",
    description: "A section header can own the trigger while InlineAddRow owns the draft: isOpen and onOpenChange synchronize it, and hideTrigger removes the duplicate row action.",
    render: () => <ControlledDemo />,
    code: `const [open, setOpen] = useState(false);
<Button variant="outline" size="sm" onPress={() => setOpen(!open)}>Add task</Button>
<InlineAddRow label="Add task" onCreate={createTask} isOpen={open} onOpenChange={setOpen} hideTrigger />` },
  ],
);
