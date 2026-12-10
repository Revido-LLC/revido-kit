"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { TagField } from "./tag-field";

function Keywords({ initial = ["roses", "tulips"] }: { initial?: string[] }) {
  const [value, setValue] = useState(initial);
  return <TagField label="Keywords" description="Separate with a comma or a new line." value={value} onChange={setValue} />;
}

function Limited() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <TagField
      label="Recipients"
      value={value}
      onChange={setValue}
      maxTags={3}
      validate={(tag) => (/^\S+@\S+\.\S+$/.test(tag) ? null : "Enter a valid email address.")}
      placeholder="name@company.com"
    />
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "TagField",
    category: "forms",
    status: "beta",
    description: "Free-text list of short values: Enter, comma, Tab or paste turn text into removable tags.",
    whenToUse: ["Keywords, labels or recipients the person types freely."],
    whenNotToUse: ["Choosing from a fixed list — use MultiComboBox.", "One value — use TextField."],
    keyboard: ["Enter, comma or Tab — turn the typed text into a tag", "Backspace in the empty input — remove the last tag", "Paste — commas and new lines split into several tags"],
    tokens: ["border-input", "background-control", "badge-neutral", "destructive"],
    related: ["MultiComboBox", "TextField", "Badge"],
    preview: () => <Keywords />,
    playground: () => <Keywords />,
  },
  [
    {
      name: "Keywords",
      description: "Type a keyword and press Enter or a comma; paste a list to add several; Backspace removes the last one.",
      render: () => <Keywords initial={["roses", "tulips", "orchids"]} />,
      code: `<TagField label="Keywords" value={keywords} onChange={setKeywords} />`,
    },
    {
      name: "Validation and a limit",
      description: "`validate` refuses a tag with a message under the field; `maxTags` caps the list.",
      render: () => <Limited />,
      code: `<TagField label="Recipients" value={value} onChange={setValue} maxTags={3} validate={(tag) => (isEmail(tag) ? null : "Enter a valid email address.")} />`,
    },
  ],
);
