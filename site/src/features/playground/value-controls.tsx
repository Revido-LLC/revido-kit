'use client';

import {useState, type ReactNode} from 'react';
import {Button, ColorPicker, FieldLabel, SegmentedControl, Select, SelectItem, Slider, TextField} from '@revido/kit';
import {BRANDS, GRAYS, colorOf, withColor} from './choices';
import {ScaleStrip} from '../colors/scale-strip';
import type {Scale} from '../colors/scales';
import {readColor} from './import-theme';
import {CATEGORIES, PILL, differs, isChoice, readValue, valueOf, withValue, type ChoiceValue, type Look, type NumberValue, type Scope} from './model';
import {currentText, fullName, optionLabel, valueByPath, valueText} from './value-text';
import {TileGroup} from './tile-group';
import styles from './editor.module.css';

/** Every change says what it is, for the undo button, and which control made it, so one drag is one step. */
export type Change = (look: Look, label: string, key: string) => void;
interface ControlProps {path: string; look: Look; scope: Scope; onChange: Change; /** Instead of the value's own name, where the place already says the rest. */ label?: string; note?: ReactNode}

function ValueSlider({value, look, scope, onChange, label = value.label, note, chips}: Omit<ControlProps, 'path'> & {value: NumberValue; chips: boolean}) {
  const at = value.perMode ? scope : 'both';
  const current = Number(valueOf(look, value.path, at));
  const end = value.pill ? value.max + value.step : value.max;
  const set = (next: number) => {
    const look2 = withValue(look, value.path, next, at);
    onChange(look2, `${fullName(value.path)} ${currentText(look2, value.path, at)}`, `${value.path} ${at}`);
  };
  const quick = value.path.startsWith('radius.') && chips ? [0, 4, 8, 12, ...(value.pill ? [PILL] : [])] : [];
  return <div className={styles.field}>
    <Slider label={<span className={styles.sliderLabel}><span>{label}{value.perMode && at !== 'both' && `, ${at} mode`}</span> <span className={styles.hint}>{currentText(look, value.path, at)}</span></span>}
      min={value.min} max={end} step={value.step} value={Math.min(current, end)}
      onChange={next => {
        const number = Math.round(Number(next) * 10) / 10;
        set(value.pill && number >= end ? PILL : number);
      }} />
    {quick.length > 0 && <div role="group" aria-label={`${label} quick picks`} className={styles.chips}>
      {quick.map(number => <Button key={number} size="xs" variant={current === number ? 'secondary' : 'outline'} aria-pressed={current === number} onPress={() => set(number)}>{number === PILL ? 'Pill' : number}</Button>)}
    </div>}
    {note}
  </div>;
}

function ValueChoice({value, look, scope, onChange, label = value.label, note}: Omit<ControlProps, 'path'> & {value: ChoiceValue}) {
  const at = value.perMode ? scope : 'both';
  const current = String(valueOf(look, value.path, at));
  // Two different values leave the control empty, so choosing either of them sets both modes.
  const mixed = at === 'both' && differs(look, value.path);
  const name = <>{label}{value.perMode && at !== 'both' && `, ${at} mode`}</>;
  const set = (next: string) => {
    const look2 = withValue(look, value.path, next, at);
    onChange(look2, `${fullName(value.path)} ${valueText(value.path, next)}`, `${value.path} ${at}`);
  };
  const long = value.perMode || value.options.map(optionLabel).join('').length > 26;
  return <div className={styles.field}>
    {long ? <Select label={name} placeholder={currentText(look, value.path, at)} selectedKey={mixed ? null : current} onSelectionChange={next => { if (next !== null) set(String(next)); }}>
      {value.options.map(option => <SelectItem key={option} id={option}>{optionLabel(option)}</SelectItem>)}
    </Select> : <>
      <div className={styles.fieldHead}><FieldLabel elementType="span">{name}</FieldLabel>{label !== value.label && <span className={styles.hint}>From {value.label.toLowerCase()}</span>}</div>
      <SegmentedControl aria-label={label} className={styles.segments} size="sm" value={current} onChange={set} options={value.options.map(option => ({value: option, label: optionLabel(option)}))} />
    </>}
    {note}
  </div>;
}

/** A color as a swatch and as text. What is typed stays as typed; the theme takes it once it is a color. */
function ColorField({path, look, onChange, label = fullName(path), note, scale}: Omit<ControlProps, 'scope'> & {scale?: Scale}) {
  const color = colorOf(look, path);
  const [draft, setDraft] = useState({text: '', from: ''});
  const text = draft.from === color ? draft.text : color;
  const set = (hex: string) => onChange(withColor(look, path, hex), `${fullName(path)} ${hex.toUpperCase()}`, path);
  return <div className={styles.field}>
    <div className={styles.fieldHead}><FieldLabel elementType="span">{label}</FieldLabel>{label !== fullName(path) && <span className={styles.hint}>{fullName(path)}</span>}</div>
    <div className={styles.colorRow}>
      <ColorPicker aria-label={`Pick ${label.toLowerCase()}`} value={color} onChange={set} />
      <TextField aria-label={label} className="flex-1" spellCheck="false" autoComplete="off" value={text} isInvalid={readColor(text) === undefined} onBlur={() => {
        const hex = readColor(text);
        if (hex && hex !== color) set(hex);
        setDraft({text: '', from: ''});
      }} onChange={typed => {
        // A short hex such as #0f7 is also the start of a longer one, so only the full form counts while typing.
        const hex = typed.replace('#', '').length === 3 ? undefined : readColor(typed);
        setDraft({text: typed, from: hex ?? color});
        if (hex && hex !== color) set(hex);
      }} />
    </div>
    {path === 'colors.brand' && <Dots label="Brand color quick picks" colors={BRANDS.map(brand => ({...brand, id: brand.color}))} value={color} onChange={set} />}
    {scale && <ScaleStrip scale={scale} compact />}
    {note}
  </div>;
}

/** A status color in one line with its shades below: chosen once, then rarely touched. */
export function StatusColor({scale, look, onChange, note}: {scale: Scale; look: Look; onChange: Change; note?: ReactNode}) {
  const {path, label} = scale;
  const color = colorOf(look, path);
  return <div className={styles.status}>
    <div className={styles.fieldHead}>
      <ColorPicker size="sm" aria-label={`Pick ${label.toLowerCase()} color`} value={color} onChange={hex => onChange(withColor(look, path, hex), `${label} ${hex.toUpperCase()}`, path)} />
      <FieldLabel elementType="span">{label}</FieldLabel><span className={styles.hint}>{color}</span>
    </div>
    <ScaleStrip scale={scale} compact />
    {note}
  </div>;
}

export function Dots({label, colors, value, onChange}: {label: string; colors: readonly {id: string; label: string; color: string}[]; value: string; onChange: (hex: string) => void}) {
  // Colors to pick from are data, not styling.
  return <TileGroup label={label} hideLabel shape="dot" value={colors.find(each => each.color === value)?.id} onChange={id => onChange(colors.find(each => each.id === id)!.color)}
    tiles={colors.map(each => ({id: each.id, label: each.label, picture: <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="12" fill={each.color} /></svg>}))} />;
}

export function GrayChoice({look, onChange, note, scale}: {look: Look; onChange: Change; note?: ReactNode; scale?: Scale}) {
  const color = colorOf(look, 'colors.gray');
  const known = GRAYS.find(gray => gray.color === color);
  const set = (hex: string) => onChange(withColor(look, 'colors.gray', hex), `Grays ${GRAYS.find(gray => gray.color === hex)?.label.toLowerCase() ?? hex}`, 'colors.gray');
  return <div className={styles.field}>
    <TileGroup label="Grays" hint={known?.label ?? color} shape="dot" value={known?.id} onChange={id => set(GRAYS.find(gray => gray.id === id)!.color)}
      tiles={GRAYS.map(gray => ({id: gray.id, label: gray.label, picture: <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="12" fill={gray.color} /></svg>}))}
      after={<ColorPicker size="sm" aria-label="Pick a tint for the grays" value={color} onChange={set} />} />
    {scale && <ScaleStrip scale={scale} compact />}
    {note}
  </div>;
}

/** Hex colors as one text. */
function CategoryColors({look, onChange, note}: {look: Look; onChange: Change; note?: ReactNode}) {
  const current = String(look[CATEGORIES] ?? '');
  const [draft, setDraft] = useState({text: '', theme: ''});
  const text = draft.theme === current ? draft.text : current.replaceAll(',', ', ');
  const usable = (typed: string) => typed.trim() === '' ? '' : readValue(CATEGORIES, typed);
  return <div className={styles.field}>
    <TextField label="Category colors" description="Up to 8 hex colors, such as #7C3AED, #0D9488" spellCheck="false" value={text} isInvalid={usable(text) === undefined} onChange={typed => {
      const theme = String(usable(typed) ?? current);
      setDraft({text: typed, theme});
      if (theme !== current) onChange(withValue(look, CATEGORIES, theme || undefined), 'Category colors', CATEGORIES);
    }} />
    {note}
  </div>;
}

/** The right control for any theme value. */
export function ValueControl({path, chips = false, ...props}: ControlProps & {chips?: boolean; /** Shows every shade below a main color. */ scale?: Scale}) {
  if (path === CATEGORIES) return <CategoryColors {...props} />;
  if (path === 'colors.gray') return <GrayChoice {...props} />;
  if (path.startsWith('colors.')) return <ColorField path={path} {...props} />;
  const value = valueByPath(path)!;
  return isChoice(value) ? <ValueChoice value={value} {...props} /> : <ValueSlider value={value} chips={chips} {...props} />;
}

export function ScopeChoice({scope, onScope}: {scope: Scope; onScope: (scope: Scope) => void}) {
  return <div className={styles.field}>
    <FieldLabel elementType="span">Change it in</FieldLabel>
    <SegmentedControl aria-label="Change it in" className={styles.segments} size="sm" value={scope} onChange={onScope} options={[{value: 'both', label: 'Both'}, {value: 'light', label: 'Light'}, {value: 'dark', label: 'Dark'}]} />
  </div>;
}
