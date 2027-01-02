"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { RecipientField } from "./recipient-field";
import { RecipientFields, type RecipientFieldsProps, type RecipientFieldsValue } from "./recipient-fields";
import type { Recipient } from "./recipients";

const PEOPLE: Recipient[] = [
  { name: "Mark Visser", email: "mark.visser@trailhead.example" },
  { name: "Lisa Bos", email: "lisa@trailhead.example" },
  { name: "Amir Haddad", email: "amir.haddad@trailhead.example" },
  { name: "Sofia Romano", email: "sofia.romano@trailhead.example" },
  { name: "Noor de Wit", email: "noor@trailhead.example" },
  { name: "Planning team", email: "planning@trailhead.example" },
];

function Message({ initial, ...props }: { initial: RecipientFieldsValue } & Partial<RecipientFieldsProps>) {
  const [value, setValue] = useState(initial);
  return <RecipientFields {...props} value={value} onChange={setValue} suggestions={PEOPLE} />;
}

const search = async (text: string) => {
  await new Promise((done) => setTimeout(done, 400));
  return PEOPLE.filter(({ name, email }) => `${name} ${email}`.toLowerCase().includes(text.toLowerCase()));
};

function Reviewers() {
  const [value, setValue] = useState<Recipient[]>([PEOPLE[1]!, { email: "sofia.romano@example" }]);
  return <RecipientField label="Send the report to" description="Up to five people." value={value} onChange={setValue} onSearch={search} maxRecipients={5} />;
}

export const { meta, examples } = defineExamples(
  {
    component: "RecipientFields",
    samples: {
      RecipientField: `<RecipientField label="To" defaultValue={[{ email: "alex@trailhead.example", name: "Alex" }]} suggestions={[{ email: "sam@trailhead.example", name: "Sam" }]} />`,
      RecipientFields: `<RecipientFields defaultValue={{ to: [{ email: "alex@trailhead.example", name: "Alex" }] }} suggestions={[{ email: "sam@trailhead.example", name: "Sam" }]} />`,
    },
    subcomponents: ["RecipientField"],
    category: "forms",
    status: "beta",
    description: "To, Cc and Bcc of a message: people as chips, with suggestions, pasted lists and addresses that can be corrected.",
    whenToUse: ["The recipients of an e-mail or a shared document.", "RecipientField on its own for one list of addresses."],
    whenNotToUse: ["Keywords — use TagField.", "People from a fixed list — use MultiComboBox."],
    keyboard: [
      "Enter, Tab, comma or semicolon — turn the text into a chip, or take the suggestion",
      "Backspace in the empty input — select the last chip; again — remove it",
      "Arrow keys — move between the chips and the input",
      "Enter on a chip — edit it; Escape puts it back",
      "Space on a chip — edit, copy, move or remove it",
    ],
    tokens: ["border-input", "border-subtle", "badge-neutral", "destructive"],
    related: ["TagField", "MultiComboBox"],
    controls: {
      variant: { type: "select", options: ["field", "plain"], default: "field" },
      isCollapsible: { type: "boolean", default: false },
    },
    preview: () => <Message initial={{ to: PEOPLE.slice(0, 2) }} />,
    playground: ({ variant, isCollapsible }) => <Message initial={{ to: PEOPLE.slice(0, 2), bcc: [PEOPLE[4]!] }} variant={variant as "field"} isCollapsible={isCollapsible as boolean} />,
  },
  [
    {
      name: "Composer rows",
      description: "`variant=\"plain\"` for the top of a composer. Outside the field all people fold to one line that still counts Bcc.",
      render: () => <Message variant="plain" isCollapsible initial={{ to: PEOPLE.slice(0, 3), cc: [PEOPLE[3]!], bcc: [PEOPLE[4]!] }} />,
      code: `const [people, setPeople] = useState<RecipientFieldsValue>({ to: [] });

<RecipientFields variant="plain" isCollapsible value={people} onChange={setPeople} suggestions={contacts} />`,
    },
    {
      name: "Form fields",
      description: "The same lines as labelled form fields. Cc and Bcc open from the end of the To line.",
      render: () => <Message initial={{ to: [PEOPLE[0]!], cc: [PEOPLE[1]!] }} />,
      code: `<RecipientFields name="message" isRequired defaultValue={{ to: [] }} suggestions={contacts} />`,
    },
    {
      name: "One list, with a search",
      description: "RecipientField is one line. `onSearch` looks people up; a wrong address stays until it is corrected.",
      render: () => <Reviewers />,
      code: `<RecipientField
  label="Send the report to"
  value={people}
  onChange={setPeople}
  onSearch={(text) => findContacts(text)}
  maxRecipients={5}
/>`,
    },
    {
      name: "Read only and disabled",
      description: "Read-only recipients can be selected and copied; disabled ones cannot.",
      render: () => (
        <div className="flex flex-col gap-4">
          <RecipientField label="Sent to" isReadOnly value={PEOPLE.slice(0, 3)} />
          <RecipientField label="Sent to" isDisabled value={PEOPLE.slice(0, 3)} />
        </div>
      ),
      code: `<RecipientField label="Sent to" isReadOnly value={people} />`,
    },
  ],
);
