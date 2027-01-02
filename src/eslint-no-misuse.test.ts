import { Linter, RuleTester } from "eslint";
import { describe, expect, it } from "vitest";
import noMisuse from "../eslint/no-misuse.js";
import { HELD_STATE, LISTS, NAMED_BOXES, NAMED_FIELDS, NAMED_GROUPS, NAMED_SURFACES, SILENT_ERRORS } from "../eslint/usage.js";
import manifest from "./generated/manifest.json";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const languageOptions = { ecmaVersion: "latest", sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } } as const;
const kit = 'import { Button, Checkbox, ComboBox, DataGrid, DataTable, Dialog, DialogBody, DialogHeader, DialogTitle, DialogTrigger, EmptyState, Icon, Input, Label, ListRow, ListView, Radio, RadioGroup, SearchField, Select, SelectItem, SelectSection, Sheet, Switch, Tab, TabList, Tabs, TextField, TextField as Field, Tooltip } from "@revido/kit";\nimport { Trash2 } from "lucide-react";\nimport { Row } from "./row";\nimport { COUNTRIES } from "./countries";\n';

new RuleTester({ languageOptions }).run("no-misuse", noMisuse as never, {
  valid: [
    // Names.
    '<TextField label="Name" />',
    '<TextField aria-label="Name" />',
    '<><Label htmlFor="name">Name</Label><TextField id="name" /></>',
    "<label>Name <TextField /></label>",
    "<TextField {...field} />",
    '<Row label="Name"><TextField /></Row>',
    '<Row label="Name"><div><TextField /></div></Row>',
    '<Row title="Name"><Switch /></Row>',
    '<label><Trash2 /> Delete <Button size="icon"><Trash2 /></Button></label>',
    "<RadioGroup>{children}</RadioGroup>",
    "<RadioGroup><Row /></RadioGroup>",
    "<Checkbox>Send a copy</Checkbox>",
    '<Checkbox slot="selection" />',
    '<Button size="icon" aria-label="Delete"><Icon as={Trash2} /></Button>',
    '<Button size="icon" title="Delete"><Trash2 /></Button>',
    '<Button size="icon"><Icon as={Trash2} label="Delete" /></Button>',
    "<Button><Trash2 /> Delete</Button>",
    '<Button size="icon"><Trash2 /><span className="sr-only">Delete</span></Button>',
    '<Button size="icon">{icon}</Button>',
    "<Dialog isOpen={open} onOpenChange={setOpen}><DialogHeader><DialogTitle>Edit</DialogTitle></DialogHeader></Dialog>",
    "<Dialog isOpen={open} onOpenChange={setOpen}><Row /></Dialog>",
    "<Dialog isOpen={open} onOpenChange={setOpen}>{children}</Dialog>",
    "<DialogTrigger><Button>Edit</Button><Dialog><DialogBody>Text</DialogBody></Dialog></DialogTrigger>",
    // Lists.
    '<DataTable data={rows} emptyState={<EmptyState title="No invoices yet" />} />',
    "const rows = [{ id: 1 }]; <DataTable data={rows} />",
    "<DataTable data={[{ id: 1 }]} />",
    "const List = ({ rows }) => rows.length ? <DataTable data={rows} /> : null;",
    "function List({ rows }) { if (none) return <EmptyState title=\"None\" />; return <DataTable data={rows} />; }",
    '<ListView aria-label="Settings"><ListRow title="Name" /><ListRow title="Email" /></ListView>',
    'const SECTIONS = ["a", "b"]; <ListView aria-label="Sections">{SECTIONS.map((each) => <ListRow key={each} title={each} />)}</ListView>',
    "<DataTable data={COUNTRIES} />",
    "const List = ({ rows, total }) => total === 0 ? <NoResults /> : <DataTable data={rows} />;",
    // State.
    '<Tabs selectedKey={path}><TabList aria-label="Views"><Tab id="/a" href="/a">A</Tab></TabList></Tabs>',
    "<Tabs selectedKey={path}><TabList aria-label=\"Views\">{views.map((view) => <Tab key={view.id} {...view} />)}</TabList></Tabs>",
    '<Select label="Period" selectedKey={period}><SelectItem id="week" href="/week">Week</SelectItem></Select>',
    '<Select label="Period" selectedKey={period}><SelectSection title="Past">{periods.map((each) => <SelectItem key={each.id} id={each.id} href={each.href}>{each.name}</SelectItem>)}</SelectSection></Select>',
    // The options are not to be seen here, so nothing is said.
    '<Select label="Period" selectedKey={period}>{options}</Select>',
    '<ComboBox label="Client" selectedKey={client}><SelectItem id="a" href="/clients/a">Anna</SelectItem></ComboBox>',
    "const Passed = (props) => <TextField label=\"Name\" value={props.value} defaultValue={props.defaultValue} onChange={props.onChange} />;",
    '<TextField label="Name" value={name} onChange={setName} />',
    '<TextField label="Name" value={name} isReadOnly />',
    '<TextField label="Name" value={undefined} />',
    '<TextField label="Name" defaultValue={name} />',
    '<Input type="hidden" value={id} />',
    "<DialogTrigger isOpen={open} onOpenChange={setOpen}><Button>Edit</Button><Dialog isOpen={open}><Row /></Dialog></DialogTrigger>",
    "<Sheet isOpen={open} isDismissable={false}><Row /></Sheet>",
    "const Wrapped = ({ value, defaultValue, onChange }) => <TextField label=\"Name\" value={value} defaultValue={defaultValue} onChange={onChange} />;",
    // Props.
    '<TextField label="Name" errorMessage={errors.name} isInvalid={!!errors.name} />',
    '<TextField label="Name" errorMessage="Enter a name." isRequired />',
    '<TextField label="Name" name="name" errorMessage={errors.name} />',
    '<Button disabled={!ready} disabledReason="Fill in the name first">Save</Button>',
    '<Button href="/file.pdf" reloadDocument target="_blank">Open</Button>',
    '<Button href="/a" target="_self">Open</Button>',
    '<Button href="/a.pdf" download={false}>Open</Button>',
    "<fieldset><legend>Plan</legend><RadioGroup><Radio value=\"a\">A</Radio></RadioGroup></fieldset>",
    '<Button asChild target="_blank"><a href="/">Home</a></Button>',
  ].map((code) => kit + code).concat(["<TextField />", '<DataTable data={rows} />']),
  invalid: [
    { code: '<TextField placeholder="Name" />', messageId: "name" },
    { code: "<Field />", messageId: "name" },
    { code: "<div><p>Plan</p><RadioGroup>{plans.map((plan) => <Radio key={plan} value={plan}>{plan}</Radio>)}</RadioGroup></div>", messageId: "name" },
    { code: "<RadioGroup><Label>Plan</Label><Radio value=\"a\">A</Radio></RadioGroup>", messageId: "name" },
    { code: "<Select><SelectItem id=\"a\">A</SelectItem></Select>", messageId: "name" },
    { code: "<Checkbox isSelected={on} onChange={setOn} />", messageId: "name" },
    { code: "<Switch />", messageId: "name" },
    // The title of a drawer, or the label of a row, is not the name of what is somewhere in it.
    { code: '<Row title="Edit"><div><Switch /></div></Row>', messageId: "name" },
    { code: '<Row title="Edit"><Button size="icon"><Trash2 /></Button></Row>', messageId: "name" },
    { code: '<Row label="Steps"><Button size="icon"><Trash2 /></Button></Row>', messageId: "name" },
    { code: '<Button size="icon"><Icon as={Trash2} /></Button>', messageId: "name" },
    { code: "<Tooltip content={text}><Button><Trash2 /></Button></Tooltip>", messageId: "name" },
    { code: '<Tooltip content="Delete"><Button size="icon"><Trash2 /></Button></Tooltip>', messageId: "name", output: '<Tooltip content="Delete"><Button size="icon" aria-label="Delete"><Trash2 /></Button></Tooltip>' },
    { code: '<Tooltip content={on ? "Hide" : "Show"}><Button><Trash2 /></Button></Tooltip>', messageId: "name", output: '<Tooltip content={on ? "Hide" : "Show"}><Button aria-label={on ? "Hide" : "Show"}><Trash2 /></Button></Tooltip>' },
    { code: "<Dialog isOpen={open} onOpenChange={setOpen}><DialogBody><p>Text</p></DialogBody></Dialog>", messageId: "name" },
    { code: "const List = ({ rows }) => <DataTable data={rows} />;", messageId: "empty" },
    { code: "<DataGrid data={rows} />", messageId: "empty" },
    { code: "const List = ({ rows, isLoading }) => isLoading ? <Row /> : <DataTable data={rows} />;", messageId: "empty" },
    { code: '<ListView aria-label="Tasks" items={tasks}>{(task) => <ListRow title={task.title} />}</ListView>', messageId: "empty" },
    { code: '<ListView aria-label="Tasks">{tasks.map((task) => <ListRow key={task.id} title={task.title} />)}</ListView>', messageId: "empty" },
    { code: '<TextField label="Name" value={name} />', messageId: "dead" },
    { code: "<Switch isSelected={on}>Mail</Switch>", messageId: "dead" },
    { code: '<Select label="Period" selectedKey={period}><SelectItem id="week">Week</SelectItem></Select>', messageId: "dead" },
    { code: '<Select label="Period" selectedKey={period} items={periods} />', messageId: "dead" },
    { code: '<Tabs selectedKey={tab}><TabList aria-label="Views"><Tab id="a">A</Tab></TabList></Tabs>', messageId: "dead" },
    { code: "<Sheet isOpen={open}><Row /></Sheet>", messageId: "dead" },
    { code: '<TextField label="Name" value={name} defaultValue="Ada" onChange={setName} />', messageId: "both" },
    { code: '<TextField label="Name" errorMessage="Enter a name." />', messageId: "error" },
    { code: '<TextField label="Name" errorMessage={NAME_ERROR} />', messageId: "error" },
    { code: '<TextField label="Name" errorMessage={formatError} />', messageId: "error" },
    { code: '<Button href="/a.pdf" target={target}>Open</Button>', messageId: "link" },
    { code: '<TextField label="Name" errorMessage={errors.name} />', messageId: "error", suggestion: ["addInvalid", '<TextField label="Name" errorMessage={errors.name} isInvalid={Boolean(errors.name)} />'] },
    { code: '<TextField label="Name" errorMessage={bad ? "Enter a name." : undefined} />', messageId: "error", suggestion: ["addInvalid", '<TextField label="Name" errorMessage={bad ? "Enter a name." : undefined} isInvalid={Boolean(bad)} />'] },
    { code: '<Button disabledReason="Not yet">Save</Button>', messageId: "reason" },
    { code: '<Button target="_blank">Open</Button>', messageId: "link" },
    { code: '<Button href="/a.pdf" target="_blank">Open</Button>', messageId: "link", suggestion: ["addReload", '<Button href="/a.pdf" target="_blank" reloadDocument>Open</Button>'] },
  ].map(({ code, messageId, output, suggestion }) => ({
    code: kit + code,
    output: output ? kit + output : null,
    errors: [{ messageId, ...(suggestion ? { suggestions: [{ messageId: suggestion[0]!, output: kit + suggestion[1]! }] } : {}) }],
  })),
});

describe("no-misuse", () => {
  it("fixes a link during an upgrade, and never makes a field invalid by itself", () => {
    const code = `${kit}<Button href="/a.pdf" target="_blank">Open</Button>;<TextField label="Name" errorMessage={error} />;`;
    const config = { plugins: { kit: { rules: { misuse: noMisuse as never } } }, rules: { "kit/misuse": "error" as const }, languageOptions };
    expect(new Linter().verifyAndFix(code, config).fixed).toBe(false);
    const { output } = new Linter().verifyAndFix(code, { ...config, settings: { "revido-kit/upgrade": true } });
    expect(output).toContain('target="_blank" reloadDocument>');
    expect(output).not.toContain("isInvalid");
  });
});

interface Props { properties?: Record<string, { description?: string }>; required?: string[] }
const components = new Map((manifest.components as unknown as { name: string; props: Props }[]).map(({ name, props }) => [name, { names: new Set(Object.keys(props.properties ?? {})), required: new Set(props.required ?? []), props }]));
const withOptional = (...names: string[]) => [...components].filter(([, { names: own, required }]) => names.every((name) => own.has(name) && !required.has(name))).map(([name]) => name);

describe("the list behind no-misuse", () => {
  it("names parts and props that exist", () => {
    for (const name of [...NAMED_FIELDS, ...NAMED_GROUPS, ...SILENT_ERRORS]) expect(components.get(name)?.names.has("label"), name).toBe(true);
    for (const name of [...NAMED_BOXES, ...Object.keys(NAMED_SURFACES), ...Object.values(NAMED_SURFACES), ...Object.keys(LISTS), ...Object.keys(HELD_STATE)]) expect(components.has(name), name).toBe(true);
    for (const [name, states] of Object.entries(HELD_STATE)) for (const state of Object.keys(states)) expect(components.get(name)!.names.has(state), `${name} ${state}`).toBe(true);
  });

  it("covers every field that can be left without a name", () => {
    const hasOwnName = ["DisplayOptions", "FilterBar", "FilterButton", "SortMenu"];
    const fields = [...components].filter(([, { names, required }]) => names.has("label") && !required.has("label") && ["errorMessage", "defaultValue", "selectedKey"].some((prop) => names.has(prop))).map(([name]) => name);
    expect(fields.filter((name) => ![...NAMED_FIELDS, ...NAMED_GROUPS, ...hasOwnName].includes(name))).toEqual([]);
  });

  it("covers every part that is opened or expanded from outside", () => {
    // Opened by hovering, by their trigger, or by the handlers they require.
    const others = ["AlertDialog", "Callout", "ChatReactionPicker", "ColorPicker", "DatePicker", "DateRangePicker", "DialogTrigger", "EmailThread", "Menu", "MenuTrigger", "PopoverTrigger", "Select", "Tooltip"];
    const held = [...withOptional("isOpen", "onOpenChange"), ...withOptional("isExpanded", "onExpandedChange")];
    expect(held.filter((name) => !Object.hasOwn(HELD_STATE, name) && !others.includes(name))).toEqual([]);
  });
});
