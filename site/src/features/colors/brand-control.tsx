'use client';

import {useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {ColorPicker, Slider, TextField} from '@revido/kit';
import {BRANDS, colorOf, withColor} from '../playground/choices';
import {readColor} from '../playground/import-theme';
import type {Look} from '../playground/model';
import {TileGroup} from '../playground/tile-group';
import {wheelOf, withHue} from './scales';
import styles from './brand-control.module.css';

const BRAND = 'colors.brand';
interface BrandProps {look: Look; onChange: (look: Look) => void}

export function BrandDots({look, onChange, label}: BrandProps & {label: string}) {
  // Colors to pick from are data, not styling.
  return <TileGroup label={label} hideLabel shape="big-dot" value={BRANDS.find(({color}) => color === colorOf(look, BRAND))?.color} onChange={hex => onChange(withColor(look, BRAND, hex))}
    tiles={BRANDS.map(({label: name, color}) => ({id: color, label: name, picture: <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="12" fill={color} /></svg>}))} />;
}

/** Close enough together that the line between two of them has the hues in between. */
const WHEEL_STOPS = Array.from({length: 25}, (_, index) => index * 15);

/** The one control this page is about: type a color, pick one, or turn the wheel. */
export function BrandControl({look, onChange, note}: BrandProps & {note: ReactNode}) {
  const color = colorOf(look, BRAND);
  const [typed, setTyped] = useState({text: '', from: ''});
  const text = typed.from === color ? typed.text : color;
  // Turning the wheel goes through hues that can be less strong. The color it started from is kept, so nothing gets lost on the way.
  const turned = useRef({hex: '', from: wheelOf(color), hue: 0});
  const wheel = turned.current.hex === color ? turned.current : {hex: color, from: wheelOf(color), hue: Math.round(wheelOf(color).h)};
  const set = (hex: string) => onChange(withColor(look, BRAND, hex));
  return <div className={styles.control}>
    <div className={styles.row}>
      <ColorPicker size="lg" aria-label="Pick your brand color" value={color} onChange={set} />
      <TextField size="lg" aria-label="Brand color" className="flex-1" spellCheck="false" autoComplete="off" value={text} isInvalid={readColor(text) === undefined} onBlur={() => {
        const hex = readColor(text);
        if (hex && hex !== color) set(hex);
        setTyped({text: '', from: ''});
      }} onChange={next => {
        // A short hex such as #0f7 is also the start of a longer one, so only the full form counts while typing.
        const hex = next.replace('#', '').length === 3 ? undefined : readColor(next);
        setTyped({text: next, from: hex ?? color});
        if (hex && hex !== color) set(hex);
      }} />
    </div>
    <div className={styles.hue}>
      <span aria-hidden className={styles.wheel} style={{'--wheel': WHEEL_STOPS.map(hue => withHue(wheel.from, hue)).join()} as CSSProperties} />
      <Slider aria-label="Hue" min={0} max={360} step={1} value={wheel.hue} onChange={next => {
        const hue = Number(next);
        const hex = withHue(wheel.from, hue);
        turned.current = {hex, from: wheel.from, hue};
        set(hex);
      }} />
    </div>
    <BrandDots look={look} onChange={onChange} label="Brand color quick picks" />
    {note}
  </div>;
}
