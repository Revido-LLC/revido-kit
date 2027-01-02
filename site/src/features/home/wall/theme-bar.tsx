'use client';

import type {CSSProperties} from 'react';
import {Button, ColorPicker, Icon, SegmentedControl, Select, Tooltip} from '@revido/kit';
import {Code, Moon, Rows2, Rows3, Rows4, Shuffle, Sun, Type} from 'lucide-react';
import type {Mode} from '@revido/kit/tokens';
import {BRANDS, CORNERS, DENSITIES, FONTS, GRAYS, nextSample, type WallLook} from './looks';
import styles from './wall.module.css';

const COLORS = BRANDS.map(({label, color}) => ({value: color as string, label, leading: {kind: 'icon' as const, icon: <span className={styles.swatch} style={{'--swatch': color} as CSSProperties} />}}));
const CORNER_OPTIONS = CORNERS.map(({id, label, drawn}) => ({value: id as string, label, leading: {kind: 'icon' as const, icon: <span className={styles.corner} style={{borderStartStartRadius: drawn}} />}}));
const DENSITY_ICONS = {compact: Rows4, balanced: Rows3, comfortable: Rows2};
const DENSITY_OPTIONS = DENSITIES.map(({id, label}) => ({id, label, leading: {kind: 'icon' as const, icon: <Icon as={DENSITY_ICONS[id]} />}}));
const GRAY_OPTIONS = GRAYS.map(({id, label, color}) => ({id, label, leading: {kind: 'color' as const, color}}));
const FONT_OPTIONS = FONTS.map(({id, label}) => ({id, label, leading: {kind: 'icon' as const, icon: <Icon as={Type} />}}));
const MODES = [
  {value: 'light', label: 'Light', leading: {kind: 'icon', icon: <Icon as={Sun} tone="inherit" />}},
  {value: 'dark', label: 'Dark', leading: {kind: 'icon', icon: <Icon as={Moon} tone="inherit" />}},
] as const;

export function ThemeBar({look, onLook, mode, onMode, onCode}: {look: WallLook; onLook: (look: WallLook) => void; mode: Mode; onMode: (mode: Mode) => void; onCode: () => void}) {
  const set = (part: Partial<WallLook>) => onLook({...look, ...part});
  return <div role="group" aria-label="Theme of the components below" className={styles.bar}>
    <div className={styles.colors}>
      <SegmentedControl aria-label="Brand color" iconOnly size="lg" value={look.brand} onChange={brand => set({brand})} options={COLORS} />
      <ColorPicker aria-label="Your own brand color" size="lg" value={look.brand} onChange={brand => set({brand})} />
    </div>
    <div className={styles.tools}>
      <SegmentedControl aria-label="Corners" iconOnly size="lg" value={look.corners} onChange={corners => set({corners})} options={CORNER_OPTIONS} />
      <SegmentedControl aria-label="Light or dark" iconOnly size="lg" value={mode} onChange={onMode} options={MODES} />
      <Tooltip content="Try another theme"><Button variant="outline" size="icon-lg" aria-label="Try another theme" onPress={() => onLook(nextSample(look))}><Icon as={Shuffle} /></Button></Tooltip>
    </div>
    <div className={styles.choices}>
      <Select className={styles.select} size="lg" aria-label="Gray tone" items={GRAY_OPTIONS} selectedKey={look.gray} onSelectionChange={gray => set({gray: String(gray)})} />
      <Select className={styles.wide} size="lg" aria-label="Font" items={FONT_OPTIONS} selectedKey={look.font} onSelectionChange={font => set({font: String(font)})} />
      <Select className={styles.select} size="lg" aria-label="Density" items={DENSITY_OPTIONS} selectedKey={look.density} onSelectionChange={density => set({density: String(density)})} />
      <Button size="lg" onPress={onCode}><Icon as={Code} />Get the code</Button>
    </div>
  </div>;
}
