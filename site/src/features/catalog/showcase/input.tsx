'use client';
import {
  AddressFields, Checkbox, CheckboxIndicator, ColorPicker, ComboBox, CurrencyField, DatePicker, DateRangePicker, EditableTitle, Icon, Label, NumberField, PropertyField,
  PropertyLink, PropertyNumber, PropertySelect, PropertyToggle, Radio, RadioGroup, Select, Slider, Switch, TextField, Textarea, TimeField, parseDate, parseDateTime,
} from '@revido/kit';
import {CalendarDays, Clock, Receipt, UserRound} from 'lucide-react';
import {DrawnMap, Pin} from './drawn-map';
import {Layer, LayerLabel, LayerRow, LayerRows} from './parts';
import {PEOPLE, STATUSES} from './view-data';
import type {Showcase} from './index';

const nothing = () => {};
const PRESETS = ['#3448d8', '#0b7a5e', '#c2410c', '#9d174d', '#6d28d9', '#0f766e', '#b45309'];

export const showcase: Showcase = {
  input: () => <TextField label="Route name" defaultValue="Ridge loop, 14 km" description="Hikers see this name." />,
  'address-fields': () => <AddressFields value={{country: 'NL', street: 'Damrak', houseNumber: '12', postalCode: '1012 LG', city: 'Amsterdam'}} onChange={nothing} />,
  textarea: () => <div className="flex flex-col gap-1.5"><Label>Note</Label><Textarea aria-label="Note" rows={3} defaultValue="Bridge at km 6 is closed until spring." /></div>,
  'number-field': () => <NumberField label="Guests" defaultValue={6} minValue={1} maxValue={12} />,
  'currency-field': () => <CurrencyField label="Budget" currency="EUR" defaultValue={1250000} />,
  select: () => <div className="flex flex-col gap-1.5">
    <Select label="Status" items={STATUSES} selectedKey="doing" onSelectionChange={nothing} />
    <Layer><LayerRows>{STATUSES.map(({id, label, leading}) => <LayerRow key={id} label={label} leading={leading} selectionMode="single" isSelected={id === 'doing'} isActive={id === 'doing'} />)}</LayerRows></Layer>
  </div>,
  'combo-box': () => <div className="flex flex-col gap-1.5">
    <ComboBox label="Guide" items={PEOPLE.map(name => ({id: name, label: name, leading: {kind: 'avatar', name}}))} defaultInputValue="n" />
    <Layer><LayerRows>{PEOPLE.map((name, index) => <LayerRow key={name} label={name} leading={{kind: 'avatar', name}} isActive={index === 0} />)}</LayerRows></Layer>
  </div>,
  'radio-group': () => <RadioGroup label="Send the plan" defaultValue="week">
    <Radio value="day">Every day</Radio><Radio value="week">Every week</Radio><Radio value="never">Never</Radio>
  </RadioGroup>,
  switch: () => <div className="flex flex-col gap-4">
    <Switch defaultSelected>Weather alerts</Switch><Switch defaultSelected>New routes near you</Switch><Switch>Weekly summary</Switch>
  </div>,
  slider: () => <Slider label="Distance" defaultValue={62} min={0} max={100} />,
  'color-picker': () => <div className="flex flex-col items-center gap-4">
    <ColorPicker aria-label="Brand color" value="#3448d8" onChange={nothing} presets={PRESETS} />
    <svg viewBox="0 0 244 28" aria-hidden="true" className="h-7">{PRESETS.map((color, index) => <circle key={color} cx={14 + index * 36} cy={14} r={14} fill={color} />)}</svg>
  </div>,
  'date-picker': () => <DatePicker label="First day" defaultValue={parseDate('2026-12-30')} />,
  'date-range-picker': () => <DateRangePicker label="Trip" defaultValue={{start: parseDate('2026-12-26'), end: parseDate('2026-12-30')}} displayFormat="day-month" />,
  'time-field': () => <TimeField label="Leaves at" defaultValue={parseDateTime('2026-12-30T08:30')} hourCycle={24} />,
  checkbox: () => <div className="flex flex-col gap-3"><Checkbox defaultSelected>Bring a headlamp</Checkbox><Checkbox>Dogs are welcome</Checkbox></div>,
  'checkbox-indicator': () => <div className="flex gap-3">{([[true, false], [false, true]] as const).map(([isSelected, isIndeterminate]) => <span key={String(isSelected)} className="flex size-8 items-center justify-center rounded-control bg-primary text-primary-foreground"><CheckboxIndicator isSelected={isSelected} isIndeterminate={isIndeterminate} /></span>)}</div>,
  'editable-title': () => <EditableTitle value="Ridge loop" onChange={nothing} aria-label="Route name" />,
  label: () => <div className="flex flex-col gap-1.5"><Label isRequired>Email</Label><TextField aria-label="Email" defaultValue="nora@trailhead.example" /></div>,
  'field-label': () => <TextField label="Reference" defaultValue="TRL-48" />,
  'field-description': () => <TextField label="Reference" defaultValue="TRL-48" description="Shown on the map." />,
  'field-error': () => <TextField label="Reference" defaultValue="TRL" isInvalid errorMessage="Add the number." />,
  'property-select': () => <PropertySelect label="Status" options={STATUSES} value="doing" onChange={nothing} />,
  'property-number': () => <PropertyNumber label="Estimate" value={8} onChange={nothing} suffix="pts" />,
  'property-toggle': () => <PropertyToggle label="Billable" icon={<Icon as={Receipt} tone="inherit" />} isSelected onChange={nothing} />,
  'property-link': () => <PropertyLink label="Preview" value="https://trailhead.example/ridge" onChange={nothing} />,
  'property-field': () => <div className="flex flex-col gap-2">
    <PropertyField label="Owner" layout="row" icon={<Icon as={UserRound} tone="tertiary" />}><PropertySelect label="Owner" options={PEOPLE.map(name => ({id: name, label: name, leading: {kind: 'avatar', name}}))} value="Nora Lind" onChange={nothing} /></PropertyField>
    <PropertyField label="Estimate" layout="row" icon={<Icon as={Clock} tone="tertiary" />}><PropertyNumber label="Estimate" value={8} onChange={nothing} suffix="pts" /></PropertyField>
    <PropertyField label="Status" layout="row" icon={<Icon as={CalendarDays} tone="tertiary" />}><PropertySelect label="Status" options={STATUSES} value="review" onChange={nothing} /></PropertyField>
  </div>,
  'editor-provider': () => <Layer>
    <p className="border-b border-border-subtle px-3 py-2.5">Ask @n</p>
    <LayerRows><LayerLabel>People</LayerLabel>{PEOPLE.slice(0, 3).map((name, index) => <LayerRow key={name} label={name} leading={{kind: 'avatar', name}} isActive={index === 0} />)}</LayerRows>
  </Layer>,
  'map-pin-picker': () => <DrawnMap><Pin x={52} y={52} label="Trailhead" isSelected /></DrawnMap>,
  'map-area-editor': () => <DrawnMap area="draw" />,
};
