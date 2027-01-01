'use client';
import {useId} from 'react';
import {Button, NumberField, Select, Switch, TextField} from '@revido/kit';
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

/** One JSX attribute for a control value: shorthand for a true boolean, braces for numbers and unsafe strings. */
function attribute(name: string, value: ControlValue): string {
  if (typeof value === 'boolean') return value ? name : `${name}={false}`;
  if (typeof value === 'number') return `${name}={${value}}`;
  return /["\n]/.test(value) ? `${name}={${JSON.stringify(value)}}` : `${name}="${value}"`;
}

// Attributes every form element of the browser takes, so the registry does not list them for each component.
const NATIVE = new Set(['disabled', 'placeholder', 'required', 'type', 'value']);

/**
 * The sample for a component that does not write its own: its name plus every current control value that is a prop. A
 * control can also change something around the component, and that must not read as a prop of it.
 */
export function genericSnippet(component: string, values: ControlValues, props: readonly string[]): string {
  const attributes = Object.entries(values).filter(([name]) => props.includes(name) || NATIVE.has(name)).map(([name, value]) => attribute(name, value));
  return `<${[component, ...attributes].join(' ')} />`;
}

function Field({name, control, value, onChange}: {name: string; control: PreviewControl; value: ControlValue; onChange: (value: ControlValue) => void}) {
  const note = useId();
  const described = control.description ? {'aria-describedby': note} : {};
  return <div className="prop-control" data-control={control.type}>
    <span className="prop-control-name" aria-hidden="true">{name}</span>
    {control.type === 'boolean' ? <Switch aria-label={name} {...described} isSelected={value === true} onChange={onChange} />
      : control.type === 'select' ? <Select aria-label={name} {...described} items={control.options.map(option => ({id: option, label: option}))} selectedKey={String(value)} onSelectionChange={key => { if (key != null) onChange(String(key)); }} />
      : control.type === 'number' ? <NumberField aria-label={name} {...described} value={Number(value)} onChange={onChange} minValue={control.min} maxValue={control.max} step={control.step} />
      : <TextField aria-label={name} {...described} value={String(value)} onChange={onChange} />}
    {control.description ? <p id={note} className="prop-control-note">{control.description}</p> : null}
  </div>;
}

/** The props of a component as controls, name at the start and control at the end of each row. */
export function PropControls({controls, values, onChange, onReset}: {controls: PreviewControls; values: ControlValues; onChange: (patch: ControlValues) => void; onReset: () => void}) {
  const changed = Object.entries(controls).some(([name, control]) => values[name] !== control.default);
  return <section className="prop-controls" aria-labelledby="playground-heading">
    <div className="prop-controls-head">
      <h2 id="playground-heading">Try the props</h2>
      <Button variant="ghost" size="sm" onPress={onReset} disabled={!changed}>Reset</Button>
    </div>
    {Object.entries(controls).map(([name, control]) => <Field key={name} name={name} control={control} value={values[name] ?? control.default} onChange={value => onChange({[name]: value})} />)}
  </section>;
}
