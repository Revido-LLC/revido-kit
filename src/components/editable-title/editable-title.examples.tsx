"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { EditableTitle } from "./editable-title";

function ClickToEditDemo() {
  const [value, setValue] = useState("Ship linear-grade peek");
  return (
    <div className="w-(--size-step-80)">
      <EditableTitle mode="clickToEdit" value={value} onChange={setValue} placeholder="Task name…" />
    </div>
  );
}

function AlwaysInputDemo() {
  const [value, setValue] = useState("");
  return (
    <div className="w-(--size-step-80)">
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

function PreviewTitle() {
  const [value, setValue] = useState("Acme rollout");
  // eslint-disable-next-line revido-kit/no-kit-restyle -- the gallery thumbnail needs a smaller title; EditableTitle has no size prop
  return <EditableTitle value={value} onChange={setValue} placeholder="Project name" className="text-lg" />;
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
    playground: ({ mode }) => {
      const [value, setValue] = useState("Acme rollout");
      return (
        <div className="w-(--size-step-80)">
          <EditableTitle
            mode={mode as "clickToEdit" | "input"}
            value={value}
            onChange={setValue}
            placeholder="Name…"
          />
        </div>
      );
    },
  },
  [
    {
      name: "Click to edit",
      description: "Shows click to edit with EditableTitle. Use it for record names in peek / sheet headers.",
      render: () => <ClickToEditDemo />,
      code: `<EditableTitle mode="clickToEdit" value={name} onChange={setName} />`,
    },
    {
      name: "Always input",
      description: "Shows always input with EditableTitle. Use it for record names in peek / sheet headers.",
      render: () => <AlwaysInputDemo />,
      code: `<EditableTitle mode="input" value={name} onChange={setName} autoFocus />`,
    },
    {
      name: "Long name in a one-row header",
      description: "The resting title uses one ellipsized line; focus reveals the full name and grows to two lines before scrolling.",
      render: () => <CompactHeaderDemo />,
      code: `<EditableTitle mode="input" size="compact" maxRows={2} truncate value={name} onChange={setName} />`,
    },
  ],
);
