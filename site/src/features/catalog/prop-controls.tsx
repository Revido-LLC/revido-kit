'use client';
import {useId} from 'react';
import {Button, NumberField, Select, Switch, TextField} from '@revido/kit';
import {propHint} from './plain-words';
import {attribute} from './stage-code';
import type {ControlValue, ControlValues} from './use-live-module';

/** One live control, as the registry documents it from a component's `controls`. */
export type PreviewControl =
  | {type: 'select'; options: readonly string[]; default: string; description?: string}
  | {type: 'boolean'; default: boolean; description?: string}
  | {type: 'text'; default: string; description?: string}
  | {type: 'number'; default: number; min?: number; max?: number; step?: number; description?: string};
export type PreviewControls = Record<string, PreviewControl>;

export const defaultValues = (controls: PreviewControls): ControlValues =>
  Object.fromEntries(Object.entries(controls).map(([name, control]) => [name, control.default]));

/** With this many props or fewer, a panel beside the stage would be mostly empty. */
export const FEW = 3;

// Attributes every form element of the browser takes, so the registry does not list them for each component.
const NATIVE = new Set(['disabled', 'placeholder', 'required', 'type', 'value']);

/**
 * The sample for a component that has none in its examples or in stage-code.ts: its name plus every current control value that is a prop. A
 * control can also change something around the component, and that must not read as a prop of it.
 */
export function genericSnippet(component: string, values: ControlValues, props: readonly string[]): string {
  const attributes = Object.entries(values).filter(([name]) => props.includes(name) || NATIVE.has(name)).map(([name, value]) => attribute(name, value));
  return `<${[component, ...attributes].join(' ')} />`;
}

function Field({name, hint, control, value, onChange}: {name: string; hint?: string; control: PreviewControl; value: ControlValue; onChange: (value: ControlValue) => void}) {
  const note = useId();
  const described = hint ? {'aria-describedby': note} : {};
  return <div className="prop-control" data-control={control.type}>
    <span className="prop-control-name" aria-hidden="true">{name}</span>
    {control.type === 'boolean' ? <Switch aria-label={name} {...described} isSelected={value === true} onChange={onChange} />
      : control.type === 'select' ? <Select aria-label={name} {...described} items={control.options.map(option => ({id: option, label: option}))} selectedKey={String(value)} onSelectionChange={key => { if (key != null) onChange(String(key)); }} />
      : control.type === 'number' ? <NumberField aria-label={name} {...described} value={Number(value)} onChange={onChange} minValue={control.min} maxValue={control.max} step={control.step} />
      : <TextField aria-label={name} {...described} value={String(value)} onChange={onChange} />}
    {hint ? <p id={note} className="prop-control-note">{hint}</p> : null}
  </div>;
}

/**
 * The props of a component as controls: a row for each, with the name at the start and the control at the end. A few of
 * them stand in one line under the stage instead (`FEW`).
 */
export function PropControls({slug, controls, values, onChange, onReset}: {slug: string; controls: PreviewControls; values: ControlValues; onChange: (patch: ControlValues) => void; onReset: () => void}) {
  const changed = Object.entries(controls).some(([name, control]) => values[name] !== control.default);
  return <section className="prop-controls" aria-labelledby="playground-heading">
    <div className="prop-controls-head">
      <h2 id="playground-heading">Try the props</h2>
      <Button variant="ghost" size="sm" onPress={onReset} disabled={!changed}>Reset</Button>
    </div>
    <div className="prop-controls-list">{Object.entries(controls).map(([name, control]) => <Field key={name} name={name} hint={propHint(slug, name)} control={control} value={values[name] ?? control.default} onChange={value => onChange({[name]: value})} />)}</div>
  </section>;
}
