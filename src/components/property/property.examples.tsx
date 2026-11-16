"use client";

import { Bug, Calendar, CheckSquare2, CircleDashed, Flag, FolderKanban, Sparkles, Tags, UserPlus, Wrench } from "lucide-react";
import { useState } from "react";
import { defineExamples, type ControlValues } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { Icon } from "../icon/icon";
import { personOption, priorityOptions, statusOption, type OptionSection } from "../option/option";
import { PropertyGrid } from "./property-field";
import { PropertySelect, type PropertyOption } from "./property-select";

const KINDS = ["Status", "Priority", "Assignee", "Labels (colour)", "Custom icon", "Plain text"] as const;
type Kind = (typeof KINDS)[number];
const STATUSES: PropertyOption[] = [
  statusOption("backlog", "Backlog", "backlog"),
  statusOption("todo", "To do", "todo"),
  statusOption("active", "In progress", "in-progress"),
  { id: "review", label: "In review", leading: { kind: "status", category: "in-review", color: "var(--info)" } },
  statusOption("done", "Done", "done"),
  statusOption("canceled", "Canceled", "cancelled"),
  statusOption("blocked", "Blocked", "blocked"),
];
const PEOPLE = [personOption({ id: "ana", name: "Ana Costa", email: "ana@revido.co", role: "QA" }), personOption({ id: "sam", name: "Sam Lee", email: "sam@revido.co", role: "Developer" }), personOption({ id: "maya", name: "Maya Patel", role: "PO" })];
const LABELS: PropertyOption[] = [
  { id: "design", label: "Design", leading: { kind: "color", color: "var(--primary)" } },
  { id: "frontend", label: "Frontend", leading: { kind: "color", color: "var(--success)" } },
  { id: "billing", label: "Billing", leading: { kind: "color", color: "var(--warning)" } },
  { id: "security", label: "Security", leading: { kind: "color", color: "var(--destructive)" } },
];
const TYPES: PropertyOption[] = [
  { id: "feature", label: "Feature", leading: { kind: "icon", icon: <Icon as={Sparkles} tone="primary" />, tone: "primary" } },
  { id: "bug", label: "Bug", leading: { kind: "icon", icon: <Icon as={Bug} tone="danger" />, tone: "danger" } },
  { id: "task", label: "Task", leading: { kind: "icon", icon: <Icon as={CheckSquare2} tone="info" />, tone: "info" } },
  { id: "chore", label: "Chore", leading: { kind: "icon", icon: <Icon as={Wrench} tone="secondary" />, tone: "secondary" } },
];
const COMPANIES: PropertyOption[] = [
  { id: "revido", label: "Revido", leading: { kind: "avatar", name: "Revido", shape: "company" } },
  { id: "acme", label: "Acme Studio", leading: { kind: "avatar", name: "Acme Studio", shape: "company" } },
];
const DATES: PropertyOption[] = [{ id: "today", label: "Today" }, { id: "tomorrow", label: "Tomorrow" }, { id: "next-week", label: "Next week" }];
const PROPERTY_ICONS = { CircleDashed, Flag, UserPlus, Tags, Sparkles, FolderKanban, Calendar };
const OPTION_ICONS = { feature: "Sparkles", bug: "Bug", task: "CheckSquare2", chore: "Wrench" };

interface DemoConfig {
  label: string;
  icon: keyof typeof PROPERTY_ICONS;
  options: PropertyOption[];
  initial: string;
}
const CONFIGS: Record<Kind | "Company", DemoConfig> = {
  Status: { label: "Status", icon: "CircleDashed", options: STATUSES, initial: "active" },
  Priority: { label: "Priority", icon: "Flag", options: priorityOptions(), initial: "high" },
  Assignee: { label: "Assignee", icon: "UserPlus", options: PEOPLE, initial: "ana" },
  "Labels (colour)": { label: "Labels", icon: "Tags", options: LABELS, initial: "design" },
  "Custom icon": { label: "Type", icon: "Sparkles", options: TYPES, initial: "bug" },
  "Plain text": { label: "Due date", icon: "Calendar", options: DATES, initial: "tomorrow" },
  Company: { label: "Client", icon: "FolderKanban", options: COMPANIES, initial: "revido" },
};

const controls = {
  kind: { type: "select", options: KINDS, default: "Status", description: "Each kind supplies its own value leading." },
  layout: { type: "select", options: ["chip", "field"], default: "chip" },
  selectionMode: { type: "select", options: ["single", "multiple"], default: "single" },
  empty: { type: "boolean", default: false },
  allowNone: { type: "boolean", default: false },
  noneLabel: { type: "text", default: "None" },
  showPropertyIcon: { type: "boolean", default: true, description: "Empty chip fallback; always visible beside a field label." },
  searchable: { type: "boolean", default: false, description: "Force search for any list size. People always enable search." },
  optionCount: { type: "number", default: 20, min: 1, max: 30, step: 1 },
  disabled: { type: "boolean", default: false },
  disabledReason: { type: "text", default: "Only the project owner can change this property" },
} as const;
type PlaygroundValues = ControlValues<typeof controls>;
const DEFAULTS: PlaygroundValues = { kind: "Status", layout: "chip", selectionMode: "single", empty: false, allowNone: false, noneLabel: "None", showPropertyIcon: true, searchable: false, optionCount: 20, disabled: false, disabledReason: "Only the project owner can change this property" };

function demoConfig(values: PlaygroundValues): DemoConfig {
  const config = CONFIGS[values.kind as Kind];
  if (!values.searchable) return config;
  const count = Math.max(1, Math.min(30, Math.round(values.optionCount)));
  return {
    ...config,
    initial: "choice-1",
    options: Array.from({ length: count }, (_, index) => {
      if (values.kind === "Assignee") return personOption({ id: `choice-${index + 1}`, name: `Teammate ${index + 1}` });
      const source = config.options[index % config.options.length]!;
      return { ...source, id: `choice-${index + 1}`, label: `${source.label} ${index + 1}` };
    }),
  };
}

function SelectDemo({ config, settings = DEFAULTS, initial }: { config: DemoConfig; settings?: PlaygroundValues; initial?: string | null }) {
  const [value, setValue] = useState<string | null>(settings.empty ? null : initial === undefined ? config.initial : initial);
  const [values, setValues] = useState<string[]>(settings.empty ? [] : config.options.slice(0, 3).map((option) => option.id));
  const props = {
    label: config.label,
    icon: settings.showPropertyIcon ? <Icon as={PROPERTY_ICONS[config.icon]} tone="tertiary" /> : undefined,
    options: config.options,
    layout: settings.layout as "chip" | "field",
    allowNone: settings.allowNone,
    noneLabel: settings.noneLabel,
    placeholder: `Set ${config.label.toLowerCase()}`,
    isDisabled: settings.disabled,
    disabledReason: settings.disabledReason,
    searchable: settings.searchable || config.label === "Assignee",
  };
  return settings.selectionMode === "multiple"
    ? <PropertySelect {...props} selectionMode="multiple" value={values} onChange={setValues} />
    : <PropertySelect {...props} value={value} onChange={setValue} />;
}

function PlaygroundDemo({ settings }: { settings: PlaygroundValues }) {
  const config = demoConfig(settings);
  return <div className={settings.layout === "field" ? "w-(--size-step-80)" : "inline-flex"}><SelectDemo key={`${settings.kind}-${settings.empty}-${settings.searchable}-${settings.optionCount}-${settings.selectionMode}`} config={config} settings={settings} /></div>;
}

// Snippets include real option data, including JSX icons, rather than unresolved fixture names.
function optionsSource(options: PropertyOption[]): string {
  return `[\n${options.map((option) => {
    const { leading } = option;
    let visual = "";
    if (leading?.kind === "icon") {
      const icon = OPTION_ICONS[option.id as keyof typeof OPTION_ICONS] ?? (leading.tone === "danger" ? "Bug" : leading.tone === "info" ? "CheckSquare2" : leading.tone === "secondary" ? "Wrench" : "Sparkles");
      visual = `, leading: { kind: "icon", icon: <Icon as={${icon}} tone=${JSON.stringify(leading.tone ?? "tertiary")} />, tone: ${JSON.stringify(leading.tone ?? "tertiary")} }`;
    } else if (leading) visual = `, leading: ${JSON.stringify(leading)}`;
    return `  { id: ${JSON.stringify(option.id)}, label: ${JSON.stringify(option.label)}${visual}${option.meta ? `, meta: ${JSON.stringify(option.meta)}` : ""}${option.keywords ? `, keywords: ${JSON.stringify(option.keywords)}` : ""} },`;
  }).join("\n")}\n]`;
}

function imports(configs: DemoConfig[], grid = false): string {
  const glyphs = new Set(configs.map((config) => config.icon as string));
  if (configs.some((config) => config.options.some((option) => option.leading?.kind === "icon"))) Object.values(OPTION_ICONS).forEach((icon) => glyphs.add(icon));
  return `"use client";\n\nimport { useState } from "react";\nimport { ${[...glyphs].join(", ")} } from "lucide-react";\nimport { Icon, PropertySelect, ${grid ? "PropertyGrid, " : ""}type PropertyOption } from "@revido-llc/kit";\n`;
}

function selectSource(config: DemoConfig, settings: PlaygroundValues, optionsName = "options", valueName = "value", setter = "setValue", indent = "    "): string {
  return `${indent}<PropertySelect\n${indent}  label=${JSON.stringify(config.label)}${settings.showPropertyIcon ? ` icon={<Icon as={${config.icon}} tone="tertiary" />}` : ""}\n${indent}  options={${optionsName}} value={${valueName}} onChange={${setter}}\n${indent}  layout=${JSON.stringify(settings.layout)} selectionMode=${JSON.stringify(settings.selectionMode)}\n${indent}  searchable={${settings.searchable || config.label === "Assignee"}}\n${indent}  placeholder=${JSON.stringify(`Set ${config.label.toLowerCase()}`)}\n${indent}  allowNone={${settings.allowNone}} noneLabel=${JSON.stringify(settings.noneLabel)}\n${indent}  isDisabled={${settings.disabled}} disabledReason=${JSON.stringify(settings.disabledReason)}\n${indent}/>`;
}

const PEOPLE_SECTIONS: OptionSection[] = [
  { id: "project", label: "In this project", options: [PEOPLE[0]!] },
  { id: "other", label: "Other people", options: [PEOPLE[1]!] },
];
function GroupedPeopleDemo() {
  const [value, setValue] = useState<string | null>("ana");
  return <PropertySelect label="Assignee" options={PEOPLE_SECTIONS} value={value} onChange={setValue} searchable allowNone noneLabel="Unassigned" />;
}

function CompactControls() {
  const [status, setStatus] = useState<string | null>("active");
  const [priority, setPriority] = useState<string | null>("high");
  const [assignee, setAssignee] = useState<string | null>("ana");
  return <div aria-label="Compact work controls" className="flex items-center gap-1">
    <PropertySelect label="Status" presentation="icon" size="xs" value={status} onChange={setStatus} options={STATUSES} />
    <PropertySelect label="Priority" presentation="icon" size="xs" value={priority} onChange={setPriority} options={CONFIGS.Priority.options} />
    <PropertySelect label="Assignee" presentation="icon" size="xs" value={assignee} onChange={setAssignee} options={PEOPLE} icon={<Icon as={UserPlus} size="sm" />} searchable allowNone noneLabel="Unassigned" />
  </div>;
}

function compactSnippet(): string {
  const configs = [CONFIGS.Status, CONFIGS.Priority, CONFIGS.Assignee];
  const names = ["status", "priority", "assignee"];
  return `${imports(configs)}\n${configs.map((config, index) => `const ${names[index]}Options: PropertyOption[] = ${optionsSource(config.options)};`).join("\n")}\n\nexport default function CompactControls() {\n${configs.map((config, index) => `  const [${names[index]}, set${config.label}] = useState<string | null>(${JSON.stringify(config.initial)});`).join("\n")}\n  return <div className="flex items-center gap-1">\n${configs.map((config, index) => `    <PropertySelect label="${config.label}" presentation="icon" size="xs"\n      options={${names[index]}Options} value={${names[index]}} onChange={set${config.label}}${config.label === "Assignee" ? ' searchable allowNone noneLabel="Unassigned" icon={<Icon as={UserPlus} size="sm" />}' : ""} />`).join("\n")}\n  </div>;\n}`;
}

function snippet(config: DemoConfig, settings = DEFAULTS, initial?: string | null): string {
  const multiple = settings.selectionMode === "multiple";
  const value = settings.empty ? (multiple ? [] : null) : multiple ? config.options.slice(0, 3).map((option) => option.id) : initial === undefined ? config.initial : initial;
  return `${imports([config])}\nconst options: PropertyOption[] = ${optionsSource(config.options)};\n\nexport default function Example() {\n  const [value, setValue] = useState<${multiple ? "string[]" : "string | null"}>(${JSON.stringify(value)});\n  return (\n${selectSource(config, settings)}\n  );\n}`;
}

function VariantsDemo({ config }: { config: DemoConfig }) {
  return <ExampleMatrix label={`PropertySelect ${config.label} values`} rows={config.options} rowLabel={(option) => option.label} columns={["Value"] as const}
    renderCell={(option) => <SelectDemo config={config} initial={option.id} />} />;
}

const RAIL_KINDS: Kind[] = ["Status", "Priority", "Assignee", "Labels (colour)", "Custom icon", "Plain text"];
const BAR_KINDS: Kind[] = ["Status", "Priority", "Assignee", "Labels (colour)", "Plain text"];
function RecordProperties({ rail = false }: { rail?: boolean }) {
  const children = (rail ? RAIL_KINDS : BAR_KINDS).map((kind) => <SelectDemo key={kind} config={CONFIGS[kind]} settings={{ ...DEFAULTS, layout: rail ? "field" : "chip", selectionMode: kind === "Labels (colour)" ? "multiple" : "single", allowNone: kind === "Assignee", noneLabel: "Unassigned" }} />);
  return rail ? <div className="w-(--size-step-80)"><PropertyGrid>{children}</PropertyGrid></div> : <div aria-label="Record properties" className="flex flex-wrap items-center gap-2">{children}</div>;
}

function recordSnippet(rail: boolean): string {
  const kinds = rail ? RAIL_KINDS : BAR_KINDS;
  const configs = kinds.map((kind) => CONFIGS[kind]);
  const names = ["status", "priority", "assignee", "labels", ...(rail ? ["type"] : []), "due"];
  const state = configs.map((config, index) => {
    const name = names[index]!;
    const multiple = name === "labels";
    return `  const [${name}, set${name[0]!.toUpperCase()}${name.slice(1)}] = useState<${multiple ? "string[]" : "string | null"}>(${JSON.stringify(multiple ? ["design", "frontend", "billing"] : config.initial)});`;
  }).join("\n");
  const selects = configs.map((config, index) => {
    const name = names[index]!;
    return selectSource(config, { ...DEFAULTS, layout: rail ? "field" : "chip", selectionMode: name === "labels" ? "multiple" : "single", allowNone: name === "assignee", noneLabel: "Unassigned" }, `${name}Options`, name, `set${name[0]!.toUpperCase()}${name.slice(1)}`, "      ");
  }).join("\n");
  return `${imports(configs, rail)}\n${configs.map((config, index) => `const ${names[index]}Options: PropertyOption[] = ${optionsSource(config.options)};`).join("\n")}\n\nexport default function RecordProperties() {\n${state}\n  return (\n    ${rail ? "<PropertyGrid>" : '<div className="flex flex-wrap items-center gap-2">'}\n${selects}\n    ${rail ? "</PropertyGrid>" : "</div>"}\n  );\n}`;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <SelectDemo config={CONFIGS.Status} />,
    component: "PropertySelect", category: "forms", status: "stable",
    description: "Compact searchable record value picker. Field layout aligns wrapping rail labels and content-sized value chips; people use grouped options with role chips.",
    whenToUse: ["Colour properties show swatches (`kind: \"color\"`), never a generic icon.",
      "Status, priority, assignee, labels, clients and dates in record property bars or rails.",
      "icon identifies the property: shown on empty chips and field labels. options[].leading identifies the value: shown in the selected chip and list, taking precedence over icon.",
      "Plain selected options have no visual. allowNone uses a neutral minus in the chip and list; noneLabel customizes None or Unassigned.",
      "Use statusOption, priorityOptions and personOption presets, or provide leading directly. Color and status hues use CSS token variables; avatar src is optional with initials fallback and shape company for clients.",
      "Use selectionMode multiple with string[] value/onChange for labels. The popover stays open; the chip shows the first value and +N while announcing every selected label.",
      "Default value chips are 28px. Compact work rows use presentation icon and size xs for 24px controls with 14px glyphs or 20px avatars; values stay in the accessible name and tooltip. Empty icon controls use the property icon, while the None list choice stays neutral.",
      "searchable forces search for small lists; enable it for every person picker. OptionSection supplies group headings, while allowNone remains above them.",
    ],
    whenNotToUse: ["Bordered chips inside rails — compose with PropertyField for ghost values.", "Conventional forms — use Select.", "Free-form text entry — use ComboBox.", "Calendar date entry — use DatePicker; this chip only chooses predefined text values."],
    keyboard: ["Enter / Space — open and autofocus search", "Arrow keys — move through options", "Type in search — filter names, email keywords and role chips", "Enter — pick; Space — toggle multiple selections", "Escape — close and return focus"],
    tokens: ["foreground-secondary", "foreground-tertiary", "border", "ring", "radius-pill", "size-control-compact"],
    related: ["Option", "PropertyField", "PropertyGrid", "Avatar", "Select", "RecordDrawer"],
    controls,
    playground: (settings) => <PlaygroundDemo settings={settings} />,
    playgroundCode: (settings) => snippet(demoConfig(settings), settings),
  },
  [
    { name: "Status icons", description: "Every workflow category, including blocked. The selected chip and list share their status glyph. API spelling for Canceled is cancelled.", render: () => <VariantsDemo config={CONFIGS.Status} />, code: snippet(CONFIGS.Status) },
    { name: "Priority icons", description: "No priority, low, medium, high and urgent use the shared priority glyph family.", render: () => <VariantsDemo config={CONFIGS.Priority} />, code: snippet(CONFIGS.Priority) },
    { name: "Assignee avatars and Unassigned", description: "People use circular avatars, optional src images and initials fallback. Unassigned clears to null with a neutral minus.", render: () => <ExampleMatrix label="PropertySelect Assignee states" rows={["Assigned", "Unassigned"] as const} columns={["Value"] as const}
      renderCell={(state) => <SelectDemo config={CONFIGS.Assignee} settings={{ ...DEFAULTS, allowNone: true, noneLabel: "Unassigned" }} initial={state === "Unassigned" ? null : CONFIGS.Assignee.initial} />} />, code: snippet(CONFIGS.Assignee, { ...DEFAULTS, allowNone: true, noneLabel: "Unassigned" }) },
    { name: "Labels with colour swatches", description: "Multiple token-coloured labels; the first swatch and label stay visible with +2 overflow. Keep picking until Escape or outside click.", render: () => <SelectDemo config={CONFIGS["Labels (colour)"]} settings={{ ...DEFAULTS, selectionMode: "multiple", allowNone: true }} />, code: snippet(CONFIGS["Labels (colour)"], { ...DEFAULTS, selectionMode: "multiple", allowNone: true }) },
    { name: "Custom icons and tones", description: "Use leading kind icon with Lucide glyphs and semantic tones. Danger is the red intent.", render: () => <VariantsDemo config={CONFIGS["Custom icon"]} />, code: snippet(CONFIGS["Custom icon"]) },
    { name: "Project and company avatars", description: "Company avatars use rounded squares via shape company, with optional src and a name fallback.", render: () => <VariantsDemo config={CONFIGS.Company} />, code: snippet(CONFIGS.Company) },
    { name: "Due date with plain text values", description: "Calendar is the empty property's icon. Selected predefined date text has no option leading. Use DatePicker for calendar input.", render: () => <ExampleMatrix label="PropertySelect Due date states" rows={["Selected", "Empty"] as const} columns={["Value"] as const}
      renderCell={(state) => <SelectDemo config={CONFIGS["Plain text"]} initial={state === "Empty" ? null : CONFIGS["Plain text"].initial} />} />, code: snippet(CONFIGS["Plain text"]) },
    { name: "Empty property and placeholder", description: "With no value and allowNone off, show the property icon plus placeholder. Pick a person to replace it with their avatar.", render: () => <SelectDemo config={CONFIGS.Assignee} settings={{ ...DEFAULTS, empty: true }} />, code: snippet(CONFIGS.Assignee, { ...DEFAULTS, empty: true }) },
    { name: "Disabled with reason", description: "A disabled property remains focusable; hover or focus reveals the tooltip and accessible explanation.", render: () => <SelectDemo config={CONFIGS.Status} settings={{ ...DEFAULTS, disabled: true }} />, code: snippet(CONFIGS.Status, { ...DEFAULTS, disabled: true }) },
    { name: "Searchable people", description: "Search is always enabled for people, including small lists. Names and aliases filter while avatars remain visible.", render: () => <PlaygroundDemo settings={{ ...DEFAULTS, kind: "Assignee", searchable: true, optionCount: 20 }} />, code: snippet(demoConfig({ ...DEFAULTS, kind: "Assignee", searchable: true, optionCount: 20 }), { ...DEFAULTS, searchable: true }) },
    { name: "Rail field layout", description: "Each row has a fixed wrapping label column and a value chip aligned to the left. Use label icons throughout a group or omit them throughout.", render: () => <RecordProperties rail />, code: recordSnippet(true) },
    { name: "Record property bar", description: "Status, priority, assignee, multiple labels and due date compose the property bar used in RecordDrawer.", render: () => <RecordProperties />, code: recordSnippet(false) },

    { name: "Literal anatomy", description: "A controlled property value; bind persistence in the consuming app.", render: () => <SelectDemo config={CONFIGS.Status} />, code: "import { useState } from \"react\";\nimport { PropertySelect } from \"@revido-llc/kit\";\nexport default function PropertyAnatomy() {\n  const [value, setValue] = useState<string | null>(\"todo\");\n  return <PropertySelect label=\"Status\" options={[{ id: \"todo\", label: \"Todo\" }, { id: \"done\", label: \"Done\" }]} value={value} onChange={setValue} />;\n}" },
    { name: "Grouped people with roles", description: "Unassigned stays above section headers. Search names, email addresses or roles; role chips appear in the list only.", render: () => <GroupedPeopleDemo />, code: `"use client";\nimport { useState } from "react";\nimport { PropertySelect, personOption, type OptionSection } from "@revido-llc/kit";
const options: OptionSection[] = [
  { id: "project", label: "In this project", options: [personOption({ id: "ana", name: "Ana Costa", email: "ana@revido.co", role: "QA" })] },
  { id: "other", label: "Other people", options: [personOption({ id: "sam", name: "Sam Lee", email: "sam@revido.co", role: "Developer" })] },
];
export default function Example() {
  const [value, setValue] = useState<string | null>("ana");
  return <PropertySelect label="Assignee" searchable options={options} value={value} onChange={setValue} allowNone noneLabel="Unassigned" />;
}` },
    { name: "Compact icon controls", description: "Always-visible status, priority and person controls in a work row. Closed triggers omit labels and chevrons; open pickers retain their full option content.", render: () => <CompactControls />, code: compactSnippet() },
  ],
);
