import type {ControlValue, ControlValues} from './use-live-module';

/** The value a prop has when nobody sets it, as the registry documents it: `"md"`, `true`, `3`. */
export type PropDefaults = Readonly<Record<string, unknown>>;

/** Writes the props named here as JSX attributes. `isDisabled=disabled` takes the value of the control `disabled`. */
type Props = (...names: string[]) => string;
type Template = (values: ControlValues, props: Props) => string;

const text = (value: ControlValue | undefined) => String(value ?? '');
const jsxText = (value: ControlValue | undefined) => /[{}<>]/.test(text(value)) ? `{${JSON.stringify(value)}}` : text(value);
const plainDefault = (value: unknown) => String(value).replace(/^(['"`])(.*)\1$/, '$2');

/** One JSX attribute: shorthand for a true boolean, braces for numbers and unsafe strings. */
export function attribute(name: string, value: ControlValue): string {
  if (typeof value === 'boolean') return value ? name : `${name}={false}`;
  if (typeof value === 'number') return `${name}={${value}}`;
  return /["\n]/.test(value) ? `${name}={${JSON.stringify(value)}}` : `${name}="${value}"`;
}

/** An attribute that changes nothing is left out: an empty text, and a value the prop already has by itself. */
function isNeeded(value: ControlValue | undefined, fallback: unknown): value is ControlValue {
  if (value === undefined || value === '') return false;
  if (fallback !== undefined) return text(value) !== plainDefault(fallback);
  return value !== false && value !== 'default';
}

const writer = (values: ControlValues, defaults: PropDefaults): Props => (...names) => names.map(name => {
  const [prop = name, control = prop] = name.split('=');
  const value = values[control];
  return isNeeded(value, defaults[prop]) ? ` ${attribute(prop, value)}` : '';
}).join('');

const MONTHS = `const months = [
  { label: "Jul", values: { profit: 9200, expenses: 21400 } },
  { label: "Aug", values: { profit: 7800, expenses: 19600 } },
  { label: "Sep", values: { profit: 10400, expenses: 22100 } },
  { label: "Oct", values: { profit: 11800, expenses: 23200 } },
];`;
const SERIES = `const series = [
  { id: "profit", label: "Profit", tone: 1 },
  { id: "expenses", label: "Expenses", tone: 2 },
] as const;`;
const STATUSES = `const statuses = [
  { id: "todo", label: "Not started" },
  { id: "doing", label: "In progress" },
  { id: "done", label: "Done" },
];`;
const FILE = `const file = { id: "report", name: "quarterly-report.pdf", type: "application/pdf", size: 12288, href: "/report.pdf" };`;

/**
 * The code under the stage for components whose examples do not write it themselves. Each one is complete: it has the
 * children and the data the component needs, so somebody can paste it and see what the stage shows.
 */
const TEMPLATES: Readonly<Record<string, Template>> = {
  accordion: (_, p) => `<Accordion${p('variant', 'density', 'type', 'isCollapsible')}>
  <AccordionItem id="general">
    <AccordionTrigger>General</AccordionTrigger>
    <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
  </AccordionItem>
  <AccordionItem id="members">
    <AccordionTrigger>Members</AccordionTrigger>
    <AccordionContent>Invite teammates and manage their roles.</AccordionContent>
  </AccordionItem>
</Accordion>`,
  amount: (_, p) => `<Amount${p('value', 'signDisplay', 'tone')} unit="pts" />`,
  'announcement-badge': (_, p) => `<AnnouncementBadge${p('variant', 'tone', 'lead', 'title')} href="/changelog" />`,
  'attachment-card': v => `<AttachmentCard item={${v.kind === 'PDF' ? '{ id: "report", name: "quarterly-financial-report.pdf", type: "application/pdf", size: 12288, href: "/report.pdf" }'
    : v.kind === 'Markdown' ? '{ id: "notes", name: "meeting-notes.md", type: "text/markdown", size: 100, href: "/notes.md" }'
    : '{ id: "sketch", name: "sketch.svg", type: "image/svg+xml", size: 2048, previewUrl: "/sketch.svg" }'}} />`,
  'attachment-chip': v => `<AttachmentChip
  item={{ id: "report", name: "quarterly-report.pdf", type: "application/pdf", size: 12288, status: "${text(v.status)}" }}
  onRemove={() => removeFile("report")}
/>`,
  'attachment-preview': v => `${FILE}
const [item, setItem] = useState<AttachmentItem | null>(file);

<AttachmentPreview
  item={item}
  content={${v.kind === 'error' ? '{ kind: "error", message: "The preview could not be loaded.", onRetry: reload }' : `{ kind: "${text(v.kind)}" }`}}
  onOpenChange={(open) => { if (!open) setItem(null); }}
/>`,
  avatar: (_, p) => `<Avatar${p('name', 'size', 'shape', 'color')} />`,
  badge: (v, p) => v.icon === 'none' ? `<Badge${p('tone', 'variant', 'size')}>${jsxText(v.label)}</Badge>`
    : `<Badge${p('tone', 'variant', 'size')} icon={<${BADGE_ICONS[text(v.icon)] ?? 'Check'} />}>${jsxText(v.label)}</Badge>`,
  'bar-chart': (_, p) => `<BarChart
  title="Sprint velocity"
  data={[
    { label: "Sprint 1", value: 28 },
    { label: "Sprint 2", value: 36 },
    { label: "Sprint 3", value: 31 },
    { label: "Sprint 4", value: 42 },
  ]}
 ${p('orientation', 'highlight')}
/>`,
  breadcrumbs: v => {
    const trail = ['{ label: "Clients", href: "/clients" }', '{ label: "Petal & Stem", href: "/clients/petal-stem" }', '{ label: "Projects", href: "/projects" }', '{ label: "Website redesign", href: "/projects/42" }', '{ label: "Tasks", href: "/projects/42/tasks" }'];
    return `<Breadcrumbs
  items={[
${[...trail.slice(0, Math.max(1, Number(v.depth)) - 1), '{ label: "REV-128" }'].map(item => `    ${item},`).join('\n')}
  ]}
/>`;
  },
  'button-group': (_, p) => `<ButtonGroup aria-label="Steps"${p('orientation', 'isAttached=attached', 'gap')}>
  <Button${p('variant', 'size', 'shape')}>Back</Button>
  <Button${p('variant', 'size', 'shape')}>Next</Button>
</ButtonGroup>`,
  callout: (_, p) => `<Callout${p('tone', 'density', 'layout', 'title')}>
  Complete the required fields to continue.
</Callout>`,
  card: (v, p) => `<Card${p('variant')}>
  <CardHeader>
    <CardTitle>${jsxText(v.title)}</CardTitle>
    <CardDescription>Invoiced, excl. VAT</CardDescription>
  </CardHeader>
  <CardContent>€ 48.250</CardContent>
</Card>`,
  checkbox: (v, p) => `<Checkbox${v.state === 'checked' ? ' defaultSelected' : v.state === 'indeterminate' ? ' isIndeterminate' : ''}${p('isDisabled=disabled')}>${jsxText(v.label)}</Checkbox>`,
  'collapsible-card': (_, p) => `<CollapsibleCard${p('title')} description="Updated 5 minutes ago"${p('titleSize', 'divided')}>
  The numbers of every month, with the change since the last one.
</CollapsibleCard>`,
  'color-picker': v => `const [color, setColor] = useState("#3B5BDB");

<ColorPicker
  aria-label="Brand color"
  value={color}
  onChange={setColor}${v.presets ? '\n  presets={["#3B5BDB", "#2B8A3E", "#E8590C", "#C2255C"]}' : ''}
/>`,
  'combo-box': (_, p) => `<ComboBox
  label="Client"
  placeholder="Find a client"
  items={[
    { id: "petal-stem", label: "Petal & Stem" },
    { id: "trailhead", label: "Trailhead" },
    { id: "willow", label: "Willow" },
  ]}
 ${p('isLoading=loading', 'isDisabled=disabled')}
/>`,
  'combo-chart': (_, p) => `const months = [
  { label: "Jul", values: { revenue: 30600, net: 9200, target: 31000 } },
  { label: "Aug", values: { revenue: 27400, net: -2400, target: 32000 } },
  { label: "Sep", values: { revenue: 32500, net: 6100, target: 33000 } },
  { label: "Oct", values: { revenue: 35000, net: 11800, target: 34000 } },
];

<ComboChart
  title="Revenue, net cash flow and target"
  data={months}
  series={[
    { id: "revenue", label: "Revenue", mark: "bar", tone: 1 },
    { id: "net", label: "Net cash flow", mark: "both", tone: 2 },
    { id: "target", label: "Target", mark: "line", tone: 3, dashed: true },
  ]}
 ${p('highlight', 'interactiveLegend')}
/>`,
  command: (_, p) => `<Command label="Commands">
  <CommandInput${p('placeholder')} />
  <CommandList>
    <CommandEmpty>No results.</CommandEmpty>
    <CommandItem onSelect={() => open("/projects")}>Projects</CommandItem>
    <CommandItem onSelect={() => open("/clients")}>Clients</CommandItem>
  </CommandList>
</Command>`,
  'context-meter': (v, p) => `<ContextMeter${p('value', 'label')} accessibleLabel="Context used" tooltipText="${text(v.value)}% used" />`,
  conversation: (v, p) => `<Conversation${p('width', 'density', 'isBusy')}>
  <Message from="user">Can you summarize the project?</Message>
  <Message from="assistant" author="Assistant">
    The team completed the review and is preparing the next milestone.
  </Message>${v.isBusy ? '\n  <TypingIndicator />' : ''}
</Conversation>`,
  'conversation-empty': (_, p) => `<ConversationEmpty
 ${p('align', 'title', 'description')}
  suggestions={[{ label: "Summarize my projects" }, { label: "Find a client" }, { label: "Prepare for a meeting" }]}
  onSuggestion={(suggestion) => ask(suggestion.label)}
/>`,
  'data-grid': (_, p) => `interface Project { id: string; name: string; budget: number }
const columns: DataGridColumn<Project>[] = [
  { id: "name", header: "Name", kind: "text", getValue: (row) => row.name },
  { id: "budget", header: "Budget", kind: "number", getValue: (row) => row.budget },
];

<DataGrid
  aria-label="Projects"
  data={projects}
  columns={columns}
  onCellCommit={saveCell}
 ${p('loading', 'isReadOnly=readonly')}
/>`,
  'date-picker': (_, p) => `<DatePicker label="Due date" defaultValue={parseDate("2026-10-10")}${p('size', 'displayFormat', 'isDisabled=disabled')} />`,
  dialog: (v, p) => `<DialogTrigger>
  <Button variant="outline">Open dialog</Button>
  <Dialog${p('size')}>
    <DialogHeader>
      <DialogTitle>${jsxText(v.title)}</DialogTitle>
      <DialogDescription>The new name shows everywhere the project appears.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose />
      <Button>Save</Button>
    </DialogFooter>
  </Dialog>
</DialogTrigger>`,
  disclosure: (v, p) => `<Disclosure title="Tasks"${p('count', 'density')}${v.withActions ? ' addAction={{ label: "Add task", onPress: addTask }}' : ''}>
  Your list of tasks.
</Disclosure>`,
  'editable-title': (_, p) => `const [name, setName] = useState("Website redesign");

<EditableTitle aria-label="Project name"${p('mode')} value={name} onChange={setName} />`,
  'empty-state': (_, p) => `<EmptyState icon="folder-open"${p('title', 'description', 'density')} actionLabel="New deal" onAction={createDeal} />`,
  'field-label': (v, p) => `import { TextField } from "react-aria-components";
import { FieldDescription, FieldError, FieldLabel, Input, fieldControlVariants, fieldInputClassName, fieldStyles } from "@revido/kit";

<TextField className={fieldStyles.root}${p('isRequired=required', 'isInvalid=invalid')}>
  <FieldLabel>${jsxText(v.label)}</FieldLabel>
  <div className={fieldControlVariants()}><Input className={fieldInputClassName} /></div>${v.description ? `\n  <FieldDescription>${jsxText(v.description)}</FieldDescription>` : ''}${v.invalid ? '\n  <FieldError>Enter a full reference.</FieldError>' : ''}
</TextField>`,
  'file-drop-zone': (_, p) => `<FileDropZone label="Attachments" accept={[".pdf", "image/*"]} maxSize={5_000_000}${p('multiple', 'isDisabled=disabled')} onFiles={uploadFiles} />`,
  'file-preview-dialog': (v, p) => `const [open, setOpen] = useState(false);

<Button variant="outline" onPress={() => setOpen(true)}>Preview file</Button>
<FilePreviewDialog
  isOpen={open}
  onOpenChange={setOpen}
  title="Release notes"
  name="release-notes.txt"
  type="text/plain"
  text={notes}
 ${p('status')}${v.status === 'error' ? ' errorMessage="The file could not be loaded."' : ''}
/>`,
  'grouped-bar-chart': (_, p) => `${MONTHS}
${SERIES}

<GroupedBarChart title="Profit and expenses" data={months} series={series}${p('orientation', 'highlight')} />`,
  'inline-add-row': (_, p) => `<InlineAddRow label="Add task" onCreate={createTask}${p('compact')} />`,
  'inline-rich-text': (v, p) => `<InlineRichText${p('linkVariant')}>{${JSON.stringify(v.text)}}</InlineRichText>`,
  input: (_, p) => `<TextField${p('label', 'placeholder', 'description', 'isRequired=required', 'isDisabled=disabled')} />`,
  kbd: (_, p) => `<KbdGroup${p('shortcut')} />`,
  label: (v, p) => `<Label htmlFor="email"${p('isRequired=required')}>${jsxText(v.text)}</Label>
<Input id="email" type="email"${p('required')} />`,
  'launcher-button': (_, p) => `<LauncherButton${p('title', 'description', 'shortcut')} onPress={openAssistant} />`,
  link: (_, p) => `<Link${p('href', 'variant')}>Open projects</Link>`,
  menu: (_, p) => `<MenuTrigger>
  <Button variant="outline">Actions</Button>
  <Menu${p('placement')}>
    <MenuItem shortcut="E" onAction={edit}>Edit</MenuItem>
    <MenuItem shortcut="⌘D" onAction={duplicate}>Duplicate</MenuItem>
    <MenuSeparator />
    <MenuItem tone="danger" onAction={remove}>Delete</MenuItem>
  </Menu>
</MenuTrigger>`,
  message: (_, p) => `<Message${p('from', 'identity', 'status')} author="Rev" sentAt={message.sentAt}>
  <p>I found three matching records.</p>
</Message>`,
  meter: (_, p) => `<Meter label="Upload"${p('value', 'size', 'showHeader', 'tooltip')} />`,
  'model-picker': (_, p) => `const [model, setModel] = useState(models[0].id);

<ModelPicker models={models} value={model} onChange={setModel}${p('size', 'disabled')} />`,
  'multi-combo-box': (_, p) => `<MultiComboBox
  label="Labels"
  items={[
    { id: "design", label: "Design" },
    { id: "content", label: "Content" },
    { id: "bug", label: "Bug" },
  ]}
  defaultSelectedKeys={["design"]}
 ${p('isLoading=loading', 'isDisabled=disabled')}
/>`,
  popover: (_, p) => `<PopoverTrigger>
  <Button variant="outline">Open popover</Button>
  <Popover aria-label="Example"${p('placement')}>
    Anchored content.
  </Popover>
</PopoverTrigger>`,
  'progress-pill': (_, p) => `<ProgressPill${p('value', 'tone', 'detail')} />`,
  'progress-ring': (_, p) => `<ProgressRing label="Quota usage"${p('value', 'shape', 'size', 'tone', 'caption')} />`,
  'project-card': (_, p) => `<ProjectCard title="Client portal"${p('size')} metric={{ label: "Labour cost", value: "$6,043" }} />`,
  'property-select': (v, p) => `${STATUSES}

<PropertySelect
  label="${v.kind === 'Labels (colour)' ? 'Labels' : v.kind === 'Status' || v.kind === 'Priority' || v.kind === 'Assignee' ? text(v.kind) : 'Stage'}"
  options={statuses}
  value=${v.selectionMode === 'multiple' ? v.empty ? '{[]}' : '{["doing"]}' : v.empty ? '{null}' : '"doing"'}
  onChange={save}
 ${p('layout', 'selectionMode', 'allowNone', 'noneLabel', 'searchable', 'isDisabled=disabled')}${v.disabled ? p('disabledReason') : ''}
/>`,
  prose: (_, p) => `<Prose${p('density', 'measure')}>
  <h2>Project update</h2>
  <p>Review the next milestone.</p>
  <ul>
    <li>Confirm scope</li>
    <li>Assign owners</li>
  </ul>
</Prose>`,
  'radio-group': (_, p) => `<RadioGroup label="Billing" defaultValue="hourly"${p('orientation', 'isDisabled=disabled')}>
  <Radio value="hourly">Hourly</Radio>
  <Radio value="fixed">Fixed price</Radio>
  <Radio value="retainer">Retainer</Radio>
</RadioGroup>`,
  'recipient-fields': (_, p) => `const [people, setPeople] = useState<RecipientFieldsValue>({ to: [] });

<RecipientFields${p('variant', 'isCollapsible')} value={people} onChange={setPeople} suggestions={contacts} />`,
  'resizable-group': v => `<ResizableGroup orientation="${text(v.orientation)}">
  <ResizablePanel defaultSize="35%" minSize="20%">List</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel minSize="30%">Detail</ResizablePanel>
</ResizableGroup>`,
  'search-field': (_, p) => `<SearchField aria-label="Search"${p('placeholder', 'size')} />`,
  'segmented-control': (_, p) => `const [view, setView] = useState("list");

<SegmentedControl
  aria-label="View"
  value={view}
  onChange={setView}
  options={[
    { value: "list", label: "List", leading: { kind: "icon", icon: <List /> } },
    { value: "board", label: "Board", leading: { kind: "icon", icon: <LayoutGrid /> } },
  ]}
 ${p('size', 'iconOnly')}
/>`,
  select: (_, p) => `${STATUSES}

<Select${p('label')} items={statuses} defaultSelectedKey="doing"${p('size', 'isDisabled=disabled')} />`,
  separator: (_, p) => `<span>Above</span>
<Separator${p('orientation')} />
<span>Below</span>`,
  'setup-checklist': (_, p) => `<SetupChecklist
 ${p('title')}
  description="Complete these steps before issuing invoices."
  steps={[
    { id: "bank", title: "Connect your bank", done: true },
    { id: "clients", title: "Add a client", description: "Who gets the first invoice?", done: false },
    { id: "template", title: "Choose an invoice design", done: false },
  ]}
 ${p('maxPending', 'doneLabel')}
/>`,
  sheet: (_, p) => `<DialogTrigger>
  <Button variant="outline">Open sheet</Button>
  <Sheet${p('side', 'size', 'modal')}>
    <SheetHeader>
      <SheetTitle>Lead details</SheetTitle>
      <SheetDescription>Petal & Stem · added 3 days ago</SheetDescription>
    </SheetHeader>
    <SheetBody>Owner, stage, value and activity go here.</SheetBody>
    <SheetFooter>
      <SheetClose>Close</SheetClose>
      <Button>Save</Button>
    </SheetFooter>
  </Sheet>
</DialogTrigger>`,
  skeleton: (_, p) => `<div role="status" aria-label="Loading content">
  <Skeleton${p('variant', 'rows')} />
</div>`,
  slider: (_, p) => `<Slider label="Zoom"${p('defaultValue=value')}${p('step', 'showValue', 'isDisabled=disabled')} />`,
  spinner: (_, p) => `<Spinner${p('size', 'label')} />`,
  'stacked-bar-chart': (_, p) => `${MONTHS}
${SERIES}

<StackedBarChart title="Revenue split into profit and expenses" data={months} series={series}${p('orientation', 'highlight')} />`,
  'stat-card': (_, p) => `<StatCard
 ${p('label', 'value', 'detail')}
  action={<StatCardAction href="/pipeline">View pipeline</StatCardAction>}
/>`,
  'status-icon': (v, p) => `<StatusIcon${p('category')}${v.category === 'in-progress' ? p('progress') : ''}${p('size', 'color')} />`,
  'step-dots': (_, p) => `<StepDots${p('count', 'defaultStep', 'variant', 'size', 'framed')} />`,
  steps: (_, p) => `<Steps
 ${p('currentStep')}
  steps={[
    { id: "addresses", label: "Addresses" },
    { id: "parcels", label: "Parcels" },
    { id: "carrier", label: "Carrier" },
    { id: "review", label: "Review" },
  ]}
/>`,
  switch: (v, p) => `<Switch${v.selected ? ' defaultSelected' : ''}${p('isDisabled=disabled')}>${jsxText(v.label)}</Switch>`,
  tabs: (_, p) => `<Tabs${p('size')} defaultSelectedKey="overview">
  <TabList aria-label="Project">
    <Tab id="overview">Overview</Tab>
    <Tab id="tasks">Tasks</Tab>
    <Tab id="files">Files</Tab>
  </TabList>
  <TabPanel id="overview">What this project is about.</TabPanel>
  <TabPanel id="tasks">What is left to do.</TabPanel>
  <TabPanel id="files">What everybody shared.</TabPanel>
</Tabs>`,
  textarea: (v, p) => `<Textarea aria-label="Note"${p('placeholder', 'disabled')}${v.invalid ? ' aria-invalid' : ''} />`,
  'time-field': (v, p) => `<TimeField label="Starts at" defaultValue={parseDateTime("2026-10-10T09:30")}${p('granularity')} hourCycle={${text(v.hourCycle)}}${p('size')} />`,
  'time-slot-picker': (v, p) => `<TimeSlotPicker
  label="Time"
  timeZone="Europe/Amsterdam"
  slots={[
    { start: "2026-10-12T09:00:00+02:00" },
    { start: "2026-10-12T09:30:00+02:00" },
    { start: "2026-10-12T13:00:00+02:00", isDisabled: true },
  ]}
  hourCycle={${text(v.hourCycle)}} isGrouped={${text(v.isGrouped)}}${p('isLoading', 'isDisabled')}
/>`,
  toaster: v => `// Once, near the root of your app:
<Toaster />

// Anywhere, after something happened:
<Button onPress={() => toast${v.kind === 'message' ? '' : `.${text(v.kind)}`}(${JSON.stringify(v.message)})}>Save</Button>`,
  tooltip: (_, p) => `<Tooltip${p('content', 'shortcut', 'placement')}>
  <Button variant="ghost" size="icon"${p('aria-label=content')}>
    <Archive />
  </Button>
</Tooltip>`,
  'top-progress-bar': v => `<TopProgressBar active={${v.active ? 'true' : 'isNavigating'}} />`,
  'typing-indicator': (_, p) => `<TypingIndicator${p('label')} />`,
  'weekly-hours-editor': (v, p) => `<WeeklyHoursEditor
  label="Opening hours"
  defaultValue={[
    { weekday: 1, start: "09:00", end: "17:00" },
    { weekday: 2, start: "09:00", end: "17:00" },
  ]}
  hourCycle={${text(v.hourCycle)}}${p('isReadOnly', 'isDisabled')}
/>`,
  'work-item-row': (_, p) => `<WorkItemList aria-label="Tasks"${p('compact')}>
  <WorkItemRow
    item={{ id: "128", name: "Check the invoices" }}
    identifier="REV-128"
    onOpen={openTask}
   ${p('compact', 'actionsAlwaysVisible')}
  />
</WorkItemList>`,
  'work-steps': (v, p) => `<WorkSteps
  state="${text(v.state)}"
  steps={[
    { label: "Read the project", status: "done" },
    { label: "Check invoices", status: "${v.state === 'finished' ? 'done' : 'running'}" },
  ]}
 ${v.state === 'finished' ? ` durationMs={6400}${p('defaultOpen')}` : ' startedAt={startedAt}'}
/>`,
};

const BADGE_ICONS: Readonly<Record<string, string>> = {check: 'Check', clock: 'Clock', info: 'Info', alert: 'AlertTriangle', error: 'XCircle', sparkles: 'Sparkles'};

export const stageCodeSlugs = Object.keys(TEMPLATES);

/** The code for what the stage shows, or nothing when no template exists. A line that got no props is left out. */
export function stageCode(slug: string, values: ControlValues, defaults: PropDefaults): string | undefined {
  const template = Object.hasOwn(TEMPLATES, slug) ? TEMPLATES[slug] : undefined;
  return template?.(values, writer(values, defaults)).replace(/^ +\n/gm, '');
}

/** The code a component's controls can lead to, for everybody who needs to know which names it uses. */
export function stageSamples(slug: string, controls: Readonly<Record<string, {default: ControlValue; options?: readonly string[]}>>): string {
  const start: ControlValues = Object.fromEntries(Object.entries(controls).map(([name, control]) => [name, control.default]));
  const variations = Object.entries(controls).flatMap(([name, control]) => typeof control.default === 'boolean' ? [{...start, [name]: !control.default}] : (control.options ?? []).map(option => ({...start, [name]: option})));
  return [start, ...variations].map(values => stageCode(slug, values, {}) ?? '').join('\n');
}
