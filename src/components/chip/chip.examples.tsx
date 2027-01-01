"use client";

import { Hash } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Avatar } from "../avatar/avatar";
import { Chip } from "./chip";
import { ChipSheet } from "./chip-sheet.demo";

const PEOPLE = ["Ada Lovelace", "Grace Hopper", "Alan Turing"];

function People() {
  const [people, setPeople] = useState(PEOPLE);
  return (
    <div className="flex flex-wrap gap-1.5">
      {people.map((name) => (
        <Chip key={name} leading={<Avatar name={name} size="sm" />} onRemove={() => setPeople(people.filter((person) => person !== name))}>{name}</Chip>
      ))}
    </div>
  );
}

function Choice() {
  const [on, setOn] = useState(true);
  return <Chip isSelected={on} onPress={() => setOn(!on)}>Weekdays</Chip>;
}

export const { meta, examples } = defineExamples(
  {
    component: "Chip",
    samples: {
      Chip: `<Chip leading={<Avatar name="Alex" size="xs" />} onRemove={() => toast("Alex removed")}>Alex</Chip>`,
    },
    category: "data-display",
    status: "beta",
    description: "A person, tag or picked value that can be pressed or removed.",
    whenToUse: ["People or values in a list that can be removed."],
    whenNotToUse: ["A read-only label: use Badge.", "A file: use AttachmentChip."],
    keyboard: ["Enter or Space: press.", "Delete or Backspace: remove."],
    tokens: ["radius-badge"],
    related: ["Badge", "TagField"],
    preview: () => <People />,
  },
  [
    {
      name: "People",
      description: "An avatar at the start, a remove button at the end. `leading` takes an element or a semantic visual such as `{ kind: \"avatar\", name }`, as in `ListRow`.",
      render: () => <People />,
      code: `<Chip leading={<Avatar name="Ada Lovelace" size="sm" />} onRemove={remove}>Ada Lovelace</Chip>`,
    },
    {
      name: "States",
      description: "With an icon, selected, invalid and disabled.",
      render: () => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip leading={<Hash aria-hidden />} onRemove={() => {}}>design</Chip>
          <Choice />
          <Chip isInvalid onRemove={() => {}}>ada@example</Chip>
          <Chip isDisabled onRemove={() => {}}>Locked</Chip>
        </div>
      ),
      code: `<Chip isInvalid onRemove={remove}>ada@example</Chip>
<Chip isSelected={on} onPress={toggle}>Weekdays</Chip>`,
    },
    {
      name: "All chips",
      description: "Every label, thing and control in every state, side by side.",
      render: () => <ChipSheet />,
      code: `<Badge tone="category-1">Design</Badge>`,
    },
  ],
);
