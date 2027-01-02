"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import PreviewTitle from "./editable-title.recipe";
import { EditableTitle } from "./editable-title";

function AlwaysInputDemo() {
  const [value, setValue] = useState("");
  return (
    <div className="w-(--size-step-80) max-w-full">
      <EditableTitle mode="input" value={value} onChange={setValue} placeholder="New deal name…" autoFocus />
    </div>
  );
}

function CompactHeaderDemo() {
  const [value, setValue] = useState("[Synthetic demo] Private REV-104 estimate investigation");
  return (
    <div className="w-(--size-step-64)">
      <EditableTitle mode="input" size="compact" maxRows={2} truncate value={value} onChange={setValue} aria-label="Record name" />
    </div>
  );
}

function CenteredTitle() {
  const [value, setValue] = useState("Summer campaign");
  return <div className="w-full max-w-sm text-center"><EditableTitle value={value} onChange={setValue} className="w-full" /></div>;
}

function EditableTitlePlayground({ mode }: { mode: "clickToEdit" | "input" }) {
  const [value, setValue] = useState("Willow rollout");
  return (
    <div className="w-(--size-step-80) max-w-full">
      <EditableTitle mode={mode} value={value} onChange={setValue} placeholder="Name…" />
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "EditableTitle",
    category: "forms",
    status: "stable",
    description: "Inline record title — always-on input or click-to-edit for peek headers.",
    whenToUse: [
      "Record names in peek / sheet headers.",
      "Long names in one-row headers — use compact input with truncate and maxRows.",
      "Create forms where the name is the primary field.",
    ],
    whenNotToUse: [
      "Ordinary form fields — use TextField.",
      "Read-only titles — use a plain heading.",
    ],
    keyboard: [
      "Enter — commit (blur) in click-to-edit",
      "Escape — cancel edit mode in click-to-edit",
    ],
    tokens: ["ring", "radius-control", "foreground-tertiary"],
    related: ["TextField", "Sheet", "Peek"],
    preview: () => <PreviewTitle />,
    controls: {
      mode: { type: "select", options: ["clickToEdit", "input"], default: "clickToEdit" },
    },
    playground: ({ mode }) => <EditableTitlePlayground mode={mode as "clickToEdit" | "input"} />,
  },
  [
    {
      name: "Click to edit",
      description: "Shows click to edit with EditableTitle. Use it for record names in peek / sheet headers.",
      recipeFile: "editable-title.recipe.tsx",
      render: () => <PreviewTitle />,
      code: `<EditableTitle mode="clickToEdit" value={name} onChange={setName} />`,
    },
    {
      name: "Always input",
      description: "Shows always input with EditableTitle. Use it for record names in peek / sheet headers.",
      render: () => <AlwaysInputDemo />,
      code: `<EditableTitle mode="input" value={name} onChange={setName} autoFocus />`,
    },
    {
      name: "In centered text",
      description: "The title takes the alignment of the text around it, resting and while you edit. Set `align` to give it one of its own.",
      render: () => <CenteredTitle />,
      code: `<div className="text-center"><EditableTitle value={name} onChange={setName} className="w-full" /></div>`,
    },
    {
      name: "Long name in a one-row header",
      description: "The resting title uses one ellipsized line; focus reveals the full name and grows to two lines before scrolling.",
      render: () => <CompactHeaderDemo />,
      code: `<EditableTitle mode="input" size="compact" maxRows={2} truncate value={name} onChange={setName} />`,
    },
  ],
);
