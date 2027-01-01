"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { MultiComboBox, type MultiComboBoxOption } from "./multi-combobox";

const OPTIONS: MultiComboBoxOption[] = [
  { id: "design", label: "Design", tone: "primary" },
  { id: "engineering", label: "Engineering", tone: "success" },
  { id: "review", label: "Review", tone: "warning" },
];

function LinkedTeams() {
  const [teams, setTeams] = useState(OPTIONS);
  const [selected, setSelected] = useState(["design"]);
  return <MultiComboBox label="Project teams" items={teams} selectedKeys={selected} onSelectionChange={setSelected}
    loadOptions={async (query) => teams.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()))}
    onCreate={(name) => { setTeams((current) => [...current, { id: name, label: name }]); setSelected((current) => [...current, name]); }} className="w-(--size-step-80) max-w-full" />;
}

export const { meta, examples } = defineExamples({
  component: "MultiComboBox", category: "forms", status: "beta",
  description: "Searchable multiple selection with removable chips, async loading and record creation.",
  whenToUse: ["Pick several tags, people or linked records from a searchable collection."],
  whenNotToUse: ["One selection — use ComboBox.", "A few visible options — use CheckboxGroup."],
  keyboard: ["Type to search; arrows move options; Enter toggles a selection.", "Backspace with an empty input removes the last chip.", "Focus a chip and press Delete to remove it; Escape closes the list."],
  tokens: ["input", "background-raised", "primary-subtle", "radius-badge", "shadow-popover"], related: ["ComboBox", "CheckboxGroup", "DataGrid"],
  preview: () => <MultiComboBox aria-label="Teams" items={OPTIONS} defaultSelectedKeys={["design"]} className="w-full" />,
  controls: { disabled: { type: "boolean", default: false }, loading: { type: "boolean", default: false } },
  playground: ({ disabled, loading }) => <MultiComboBox label="Teams" items={OPTIONS} defaultSelectedKeys={["design"]} isDisabled={disabled} isLoading={loading} className="w-(--size-step-80) max-w-full" />,
}, [
  { name: "Tones and selections",
  description: "Shows tones and selections with MultiComboBox. Use it to pick several tags, people or linked records from a searchable collection.", render: () => <MultiComboBox label="Disciplines" items={OPTIONS} defaultSelectedKeys={["design", "engineering"]} className="w-(--size-step-80) max-w-full" />,
    code: `<MultiComboBox label="Disciplines" items={[{ id: "design", label: "Design", tone: "primary" }, { id: "engineering", label: "Engineering", tone: "success" }]} defaultSelectedKeys={["design"]} />` },
  { name: "Loading and retry",
  description: "Shows loading and retry with MultiComboBox. Use it to pick several tags, people or linked records from a searchable collection.", render: () => <div className="flex flex-col gap-4"><MultiComboBox label="Loading people" isLoading /><MultiComboBox label="People" loadError="People are temporarily unavailable" onRetry={() => {}} /></div>,
    code: `<MultiComboBox label="People" items={people} isLoading={pending} loadError={error} onRetry={reload} />` },
  { name: "Linked records",
  description: "Shows linked records with MultiComboBox. Use it to pick several tags, people or linked records from a searchable collection.", render: () => <LinkedTeams />,
    code: `<MultiComboBox label="Project teams" items={selectedTeams} selectedKeys={teamIds} onSelectionChange={setTeamIds} loadOptions={searchTeams} onCreate={openTeamDrawer} />` },
]);
