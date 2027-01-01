"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { PropertyField } from "./property-field";
import { PropertyLink } from "./property-link";

function Demo({ initial = "", disabled = false }: { initial?: string; disabled?: boolean }) {
  const [value, setValue] = useState(initial);
  return <div className="w-(--size-step-80) max-w-full"><PropertyField label="Preview link"><PropertyLink label="Preview link" value={value} onChange={setValue} isDisabled={disabled} /></PropertyField></div>;
}

export const { meta, examples } = defineExamples({
  component: "PropertyLink", category: "forms", status: "stable",
  description: "Quiet link or branch value in a property row; editing opens a compact TextField popover.",
  whenToUse: ["Preview, branch/PR and evidence rows in record rails.", "Keep one fixed label column with PropertyField."],
  whenNotToUse: ["Navigation only — use Link.", "Full form entry — use TextField."],
  keyboard: ["Enter/Space — open editor", "Enter — finish editing", "Escape — dismiss editor"],
  tokens: ["foreground-tertiary", "background-hover", "control-compact"],
  related: ["PropertyField", "TextField", "Link"],
  preview: () => <Demo initial="https://preview.trailhead.example/build/42" />,
}, [
  { name: "URL value",
  description: "Shows url value with PropertyLink. Use it to preview, branch/PR and evidence rows in record rails.", render: () => <Demo initial="https://preview.trailhead.example/build/42" />, code: '<PropertyField label="Preview link"><PropertyLink label="Preview link" value={url} onChange={setUrl} /></PropertyField>' },
  { name: "Empty and disabled",
  description: "Shows empty and disabled with PropertyLink. Use it to preview, branch/PR and evidence rows in record rails.", render: () => <div className="flex flex-col gap-2"><Demo /><Demo disabled /></div>, code: '<PropertyLink label="Preview link" value="" onChange={setUrl} isDisabled />' },
  { name: "Branch reference",
  description: "Shows branch reference with PropertyLink. Use it to preview, branch/PR and evidence rows in record rails.", render: () => <Demo initial="feature/property-rail" />, code: '<PropertyLink label="Branch/PR link" value={branch} onChange={setBranch} />' },
]);
