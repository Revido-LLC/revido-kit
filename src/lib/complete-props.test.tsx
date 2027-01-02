import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { CalendarDate } from "@internationalized/date";
import { useState, type ComponentProps, type ComponentType } from "react";
import { describe, expect, it } from "vitest";
import { HELD_STATE, NAMED_BOXES, NAMED_FIELDS, NAMED_GROUPS, SILENT_ERRORS } from "../../eslint/usage.js";
import { Button, Checkbox, DatePicker, Dialog, Input, NumberField, Popover, PopoverTrigger, RadioGroup, Select, Switch, TextField, type DatePickerProps, type SelectProps, type TextFieldProps } from "../components";

/** `pnpm typecheck` is the test of these: each `@ts-expect-error` is a mistake that an app cannot build. */
export function Refused() {
  return <>
    {/* @ts-expect-error No name. */}
    <TextField placeholder="Search" />
    {/* @ts-expect-error No name. */}
    <Select items={[]} />
    {/* @ts-expect-error No name. */}
    <RadioGroup defaultValue="a">{null}</RadioGroup>
    {/* @ts-expect-error No name. */}
    <DatePicker />
    {/* @ts-expect-error No words. */}
    <Checkbox />
    {/* @ts-expect-error No words for the icon. */}
    <Button size="icon"><svg /></Button>
    {/* @ts-expect-error Never changes. */}
    <TextField label="Name" value="Anna" />
    {/* @ts-expect-error Never changes. */}
    <DatePicker label="Due" value={new CalendarDate(2026, 12, 30)} />
    {/* @ts-expect-error Never changes. */}
    <Switch isSelected>Send</Switch>
    {/* @ts-expect-error Never changes. */}
    <Input aria-label="Name" value="Anna" />
    {/* @ts-expect-error Never closes. */}
    <Dialog isOpen aria-label="Edit" />
    {/* @ts-expect-error The error never shows. */}
    <NumberField label="Seats" errorMessage="Enter a number." />
    {/* @ts-expect-error The reason never shows. */}
    <Button disabledReason="Not yet">Save</Button>
    {/* @ts-expect-error Opens in the same tab. */}
    <Button href="/a" target="_blank">Open</Button>
    {/* @ts-expect-error No such prop. */}
    <TextField label="Name" helpText="Your own name" />
    {/* @ts-expect-error No such size. */}
    <TextField label="Name" size="huge" />
  </>;
}

interface MineProps extends TextFieldProps { hint?: string }

/** What an app writes correctly, and how it wraps the Kit's parts, stays as it is. */
export function Accepted({ props, select, date, mine: { hint, ...mine }, field, name, error }: {
  props: TextFieldProps; select: SelectProps; date: DatePickerProps<CalendarDate>; mine: MineProps;
  /** What a form library hands on, with a prop the field does not have. */
  field: { value: number | undefined; onChange: (value: number) => void; onBlur: () => void; name: string; disabled?: boolean };
  name: { label: string } | { "aria-label": string }; error?: string;
}) {
  const [day, setDay] = useState<CalendarDate | null>(null);
  const [isOpen, setOpen] = useState(false);
  return <>
    <TextField {...props} /><TextField {...mine} description={hint} /><Select {...select} /><DatePicker {...date} />
    <NumberField label="Seats" {...field} isInvalid={Boolean(error)} errorMessage={error} />
    <TextField aria-label="Name" value="Anna" onChange={(text) => text.trim()} data-test="name" />
    <TextField label="Name" value="Anna" isReadOnly />
    <TextField label="Name" isRequired errorMessage={(validation) => validation.validationErrors.join(" ")} />
    <TextField {...name} />
    <DatePicker label="Due" value={day} onChange={setDay} /><DatePicker label="Due" value={day} onChange={(next) => setDay(next?.add({ days: 1 }) ?? null)} />
    <DatePicker<CalendarDate> label="Due" value={day} onChange={setDay} isInvalid={Boolean(error)} errorMessage={error} />
    <Input type="hidden" value="1" /><Input aria-label="Name" value="Anna" onChange={(event) => event.currentTarget.value} />
    <Checkbox aria-label="Choose" /><Checkbox slot="selection" /><Switch>Send</Switch>
    <PopoverTrigger><Button size="icon" aria-label="More"><svg /></Button><Popover aria-label="More">{({ close }) => <Button onPress={close}>Close</Button>}</Popover></PopoverTrigger>
    <Dialog isOpen={isOpen} onOpenChange={setOpen} aria-label="Edit" />
    <Button href="/a.pdf" reloadDocument download>Download</Button><Button asChild><a href="/a" target="_blank" rel="noreferrer">Open</a></Button>
  </>;
}
export const AS_A_TYPE: ComponentType<SelectProps> = Select;
export const ITS_PROPS = { label: "Name" } satisfies ComponentProps<typeof TextField>;

const COMPONENTS = resolve(import.meta.dirname, "../components");
const sources = readdirSync(COMPONENTS, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx") && !/\.(?:test|examples)\./.test(file)).map((file) => readFileSync(join(COMPONENTS, file), "utf8")).join("\n");
const needsOf = (name: string) => new RegExp(`^export function ${name}<.*P extends .*\\(props: .*Complete<P, .*;$`, "m").exec(sources)?.[0] ?? "";

describe("what the types ask for", () => {
  it("is what the lint rule asks for", () => {
    for (const name of [...NAMED_FIELDS, ...NAMED_GROUPS]) expect(needsOf(name), name).toContain("NeedsName<P>");
    for (const name of NAMED_BOXES) expect(needsOf(name), name).toContain("NeedsWords<P>");
    for (const name of SILENT_ERRORS) expect(needsOf(name), name).toContain("NeedsInvalid<P>");
    expect(needsOf("Button")).toContain("NeedsOfButton<P>");
  });

  it("names the handler of each state that the app can hold", () => {
    // Their tabs and options can be links: then a choice opens a page, which their own props do not show.
    const links = ["ComboBox", "Select", "Tabs"];
    for (const [name, states] of Object.entries(HELD_STATE).filter(([name]) => !links.includes(name))) {
      for (const [state, { handler, initial }] of Object.entries(states as Record<string, { handler: string; initial: string }>)) {
        const needs = needsOf(name);
        if (state === "isOpen") expect(needs, name).toContain("NeedsOpenHandler<P>");
        else if (name === "Input") expect(needs, name).toContain("NeedsInputHandler<P>");
        else expect(needs, name).toMatch(new RegExp(`NeedsHandler<P, [^>]*"${state}"[^>]*, "${handler}", "${initial}">`));
      }
    }
  });
});
