"use client";

import { useState } from "react";
import { Editor } from "../../editor/editor";
import { defineExamples } from "../../lib/examples";
import { PropertyEditor } from "./property-editor";
import { PropertyField } from "./property-field";

function Demo({ readOnly = false }: { readOnly?: boolean }) {
  const [value, setValue] = useState("1. Open the portal\n2. Invite a teammate\n3. Check the welcome email");
  return <div className="w-(--size-step-80) max-w-full"><PropertyField label="Steps"><PropertyEditor><Editor aria-label="Steps to replicate" defaultMarkdown={value} readOnly={readOnly} onChange={(next) => setValue(next.markdown)} /></PropertyEditor></PropertyField></div>;
}

export const { meta, examples } = defineExamples({
  component: "PropertyEditor",
  samples: {
    PropertyEditor: `<PropertyEditor>
  <Textarea aria-label="Notes" variant="ghost" defaultValue="Call the supplier on Monday." />
</PropertyEditor>`,
  }, category: "forms", status: "stable",
  description: "A compact rich-text rail value that expands on focus while keeping the editor and draft mounted.",
  preview: () => <Demo />,
  whenToUse: ["Steps or short rich-text notes in a PropertyField row.", "Keep the full editor optional by importing it from the Kit /editor entry."],
  whenNotToUse: ["Long descriptions or documents — use Editor without this compact surface."],
  keyboard: ["Tab — focus the child editor", "The child editor owns typing and formatting shortcuts"],
  tokens: ["size-control-compact", "foreground-secondary", "background-hover"],
  related: ["PropertyField", "Editor", "Dialog"],
}, [
  { name: "Editable rich-text value",
  description: "Shows editable rich-text value with PropertyEditor. Use it for steps or short rich-text notes in a PropertyField row.", render: () => <Demo />, code: 'import { PropertyField, PropertyEditor } from "@revido/kit";\nimport { Editor } from "@revido/kit/editor";\n<PropertyField label="Steps"><PropertyEditor><Editor aria-label="Steps to replicate" defaultMarkdown={steps} onChange={onChange} /></PropertyEditor></PropertyField>' },
  { name: "Read-only preview",
  description: "Shows read-only preview with PropertyEditor. Use it for steps or short rich-text notes in a PropertyField row.", render: () => <Demo readOnly />, code: '<PropertyEditor><Editor aria-label="Steps to replicate" defaultMarkdown={steps} readOnly /></PropertyEditor>' },
]);
