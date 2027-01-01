"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import type { SelectOption } from "../select/select";
import { ComboBox } from "./combobox";

const CLIENTS: SelectOption[] = [
  { id: "willow", label: "Willow Clinic", description: "Amsterdam" },
  { id: "globex", label: "Globex", description: "Rotterdam" },
  { id: "initech", label: "Initech", description: "Utrecht" },
  { id: "umbrella", label: "Umbrella", description: "Eindhoven" },
  { id: "hooli", label: "Hooli", description: "Den Haag" },
];

function AsyncClients() {
  const [query, setQuery] = useState("");
  const items = CLIENTS.filter((client) => client.label.toLowerCase().includes(query.toLowerCase()));
  return (
    <ComboBox
      className="w-(--size-step-64)"
      label="Client (server search)"
      filter="none"
      items={items}
      inputValue={query}
      onInputChange={setQuery}
      emptyState="No clients match"
    />
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "ComboBox",
    category: "forms",
    status: "stable",
    description: "Text input with a filtered option list, same rows as Select, an empty state and an async mode.",
    whenToUse: ["Picking one record from a long or searchable list (clients, people, projects)."],
    whenNotToUse: ["Short fixed lists — use Select.", "Free text — use TextField.", "Filtering a table — use SearchField."],
    keyboard: ["Type — filter", "↓ / ↑ — move", "Enter — select", "Escape — close / revert"],
    tokens: ["background-raised", "input", "popover", "shadow-popover", "background-hover", "radius-control", "size-control"],
    related: ["Select", "SearchField"],
    preview: () => <ComboBox className="w-full" aria-label="Client" items={CLIENTS} placeholder="Search clients" />,
    controls: {
      label: { type: "text", default: "Client" },
      loading: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ label, loading, disabled }) => (
      <ComboBox className="w-(--size-step-64)" label={label} items={CLIENTS} isLoading={loading} isDisabled={disabled} />
    ),
  },
  [
    {
      name: "Filtering",
      description: "Shows filtering with ComboBox. Use it for picking one record from a long or searchable list (clients, people, projects).",
      render: () => <ComboBox className="w-(--size-step-64)" label="Client" items={CLIENTS} placeholder="Search clients" />,
      code: `<ComboBox label="Client" items={clients} selectedKey={clientId} onSelectionChange={setClientId} />`,
    },
    {
      name: "Async search",
      description: '`filter="none"` + `onInputChange`: you fetch and pass the matching `items`; set `isLoading` while waiting.',
      render: () => <AsyncClients />,
      code: `<ComboBox label="Client" filter="none" items={results} inputValue={query}
  onInputChange={setQuery} isLoading={isFetching} emptyState="No clients match" />`,
    },
    {
      name: "Error",
      description: "Shows error with ComboBox. Use it for picking one record from a long or searchable list (clients, people, projects).",
      render: () => <ComboBox className="w-(--size-step-64)" label="Owner" items={CLIENTS} isInvalid errorMessage="Pick an owner." />,
      code: `<ComboBox label="Owner" items={people} isRequired errorMessage="Pick an owner." />`,
    },

    {
      name: "Project owner",
      description: "Pass id and label pairs when people know the name they are looking for and would rather type it.",
      render: () => (
        <ComboBox
          label="Project owner"
          placeholder="Search people"
          items={[
            { id: "priya", label: "Priya Nair" },
            { id: "marco", label: "Marco Silva" },
            { id: "lena", label: "Lena Fischer" },
          ]}
        />
      ),
      code: `<ComboBox
  label="Project owner"
  placeholder="Search people"
  items={[
    { id: "priya", label: "Priya Nair" },
    { id: "marco", label: "Marco Silva" },
    { id: "lena", label: "Lena Fischer" },
  ]}
/>`,
    },
  ],
);
