'use client';

import {useMemo, type ReactNode} from 'react';
import {Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button, Callout, Icon, Link, Select, SelectItem} from '@revido/kit';
import {ChevronLeft, ChevronRight, ClipboardPaste, RotateCcw} from 'lucide-react';
import {CORNERS, DEPTHS, STARTING_POINTS, applyChoice, cornersOf, depthOf, startFrom, startingPointOf, withColor} from './choices';
import {lookSearch, scalesOf} from '../colors/scales';
import {FONTS, fontById} from './fonts';
import {CATEGORIES, MAIN_COLORS, VALUE_GROUPS, isChanged, themeFromLook, valueOf, withValue, type Look, type Scope} from './model';
import type {Problem} from './readability';
import type {PartInfo} from './stage-protocol';
import {TileGroup} from './tile-group';
import {fullName, listed, valueByPath} from './value-text';
import {GrayChoice, ScopeChoice, StatusColor, ValueControl, type Change} from './value-controls';
import styles from './editor.module.css';

interface PanelProps {look: Look; scope: Scope; onScope: (scope: Scope) => void; onChange: Change; problems: readonly Problem[]}

/** The fix is applied to the look as it is now: it can have changed since the problem was found. */
export function ProblemNote({problem, look, onChange}: {problem: Problem; look: Look; onChange: Change}) {
  return <Callout tone="warning" density="compact" title={problem.title}><div className={styles.problem}>{problem.detail}{problem.fix && <Button size="xs" variant="outline" onPress={() => onChange(withValue(look, problem.path, problem.fix!.value), `${fullName(problem.path)} ${problem.fix!.color}`, 'fix')}>
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden><circle cx="6" cy="6" r="6" fill={problem.fix.color} /></svg>Use {problem.fix.color}
  </Button>}</div></Callout>;
}
const noteFor = (path: string, {problems, look, onChange}: Pick<PanelProps, 'problems' | 'look' | 'onChange'>) => {
  const problem = problems.find(each => each.path === path);
  return problem && <ProblemNote problem={problem} look={look} onChange={onChange} />;
};

/** The small app on a starting point's tile, drawn from the look itself. */
function PointPicture({look, brand}: {look: Look; brand: string}) {
  const inset = Number(valueOf(look, 'frame.inset')) > 0 ? 3 : 0;
  const line = Number(valueOf(look, 'border.default'));
  const button = Math.min(4, Number(valueOf(look, 'radius.button')) / 2.5);
  return <svg viewBox="0 0 60 44" preserveAspectRatio="none" className={styles.point} aria-hidden>
    <rect width="60" height="44" className={inset ? styles.pointShellDeep : styles.pointShell} />
    <rect x="16" y={inset} width={44 - inset} height={44 - 2 * inset} rx={inset ? 4 : 0} className={styles.pointPage} strokeWidth={line > 1 ? 1.4 : 0.8} />
    <rect x="37" y="30" width="17" height="8" rx={button} fill={brand} />
  </svg>;
}

export function ThemePanel({onPaste, onAll, ...props}: PanelProps & {onPaste: () => void; onAll: () => void}) {
  const {look, onChange, scope} = props;
  const brand = String(look['colors.brand'] ?? MAIN_COLORS[0].base);
  const font = String(valueOf(look, 'font.sans'));
  const changed = [...VALUE_GROUPS.flatMap(group => group.values).map(value => value.path).filter(path => isChanged(look, path)), ...MAIN_COLORS.map(color => color.path).filter(path => look[path] !== undefined), ...(look[CATEGORIES] === undefined ? [] : [CATEGORIES])].length;
  return <>
    <PanelHead title="Theme" text="Click any part of the app to change it." />
    <div className={styles.fields}>
      <TileGroup label="Start from" value={startingPointOf(look)} action={<Button size="xs" variant="ghost" className={styles.headEnd} onPress={onPaste}><Icon as={ClipboardPaste} size="xs" />Paste a theme</Button>}
        onChange={id => { const point = STARTING_POINTS.find(each => each.id === id)!; onChange(startFrom(point, look), `Start from ${point.label}`, `start ${id}`); }}
        tiles={STARTING_POINTS.map(point => ({id: point.id, label: point.label, picture: <PointPicture look={point.look} brand={brand} />}))} />
      <Colors {...props} />
      <TileGroup label="Corners" value={cornersOf(look)} onChange={id => { const choice = CORNERS.find(each => each.id === id)!; onChange(applyChoice(look, choice), `Corners ${choice.label.toLowerCase()}`, `corners ${id}`); }}
        tiles={CORNERS.map(choice => ({id: choice.id, label: choice.label, picture: <span className={styles.corner} style={{borderStartStartRadius: choice.corner}} />}))} />
      <TileGroup label="Depth" value={depthOf(look)} onChange={id => { const choice = DEPTHS.find(each => each.id === id)!; onChange(applyChoice(look, choice), `Depth ${choice.label.toLowerCase()}`, `depth ${id}`); }}
        tiles={DEPTHS.map(choice => ({id: choice.id, label: choice.label, picture: <span className={styles.depth} data-depth={choice.id} />}))} />
      <Select label="Font" selectedKey={font} onSelectionChange={id => { if (id !== null) onChange(withValue(look, 'font.sans', String(id)), `Font ${fontById(id)!.label}`, 'font.sans'); }}>
        {FONTS.map(({id, label, family, ...rest}) => <SelectItem key={id} id={id} textValue={label} meta={'note' in rest ? rest.note : undefined}><span style={family ? {fontFamily: `"${family}"`} : undefined}>{label}</span></SelectItem>)}
      </Select>
      <ValueControl path="density" look={look} scope={scope} onChange={onChange} />
      <Button variant="ghost" className={styles.flushRow} onPress={onAll}><span>All settings{changed > 0 && <span className={styles.hint}> {changed} changed</span>}</span><Icon as={ChevronRight} size="sm" className="rtl:-scale-x-100" /></Button>
    </div>
  </>;
}

/** The few colors a person chooses, each with everything the Kit makes from it. */
function Colors(props: PanelProps) {
  const {look, scope, onChange} = props;
  const [brand, gray, ...statuses] = useMemo(() => scalesOf(themeFromLook(look)), [look]);
  return <section className={styles.colors} aria-labelledby="theme-colors">
    <div className={styles.colorsHead}><h3 id="theme-colors">Colors</h3><p className={styles.small}>Choose a few. The Kit makes every shade from them, for light and dark. <Link href={`/colors${lookSearch(look)}`}>See them all</Link></p></div>
    <ValueControl path="colors.brand" look={look} scope={scope} onChange={onChange} scale={brand} note={noteFor('colors.brand', props)} />
    <GrayChoice look={look} onChange={onChange} scale={gray} note={noteFor('colors.gray', props)} />
    {statuses.map(scale => <StatusColor key={scale.path} scale={scale} look={look} onChange={onChange} note={noteFor(scale.path, props)} />)}
  </section>;
}

/** Every theme value by group, for who knows what they are looking for. */
export function AllSettings({onBack, ...props}: PanelProps & {onBack: () => void}) {
  const {look, scope, onScope, onChange} = props;
  const colors = [...MAIN_COLORS.map(color => color.path), CATEGORIES];
  const count = (paths: readonly string[], changed: (path: string) => boolean) => {
    const number = paths.filter(changed).length;
    return number > 0 && <span className={styles.hint}> {number} changed</span>;
  };
  return <>
    <PanelHead title="All settings" back="Theme" onBack={onBack} />
    <div className={styles.fields}>
      <ScopeChoice scope={scope} onScope={onScope} />
      <Accordion type="multiple" variant="flush" density="compact" className={styles.settings} defaultExpandedKeys={[VALUE_GROUPS[0]!.label]}>
        {VALUE_GROUPS.map(group => <AccordionItem key={group.label} id={group.label}>
          <AccordionTrigger>{group.label}{count(group.values.map(value => value.path), path => isChanged(look, path))}</AccordionTrigger>
          <AccordionContent><div className={styles.group}>
            {group.hint && <p className={styles.small}>{group.hint}</p>}
            {group.values.map(value => <ValueControl key={value.path} path={value.path} look={look} scope={scope} onChange={onChange} />)}
          </div></AccordionContent>
        </AccordionItem>)}
        <AccordionItem id="colors">
          <AccordionTrigger>Colors{count(colors, path => look[path] !== undefined)}</AccordionTrigger>
          <AccordionContent><div className={styles.group}>
            {colors.map(path => <ValueControl key={path} path={path} look={look} scope={scope} onChange={onChange} note={noteFor(path, props)} />)}
          </div></AccordionContent>
        </AccordionItem>
      </Accordion>
      <Button variant="ghost" className={styles.flush} disabled={Object.keys(look).length === 0} onPress={() => onChange({}, 'Everything back to the Kit', 'reset')}><Icon as={RotateCcw} size="sm" />Everything back to the Kit theme</Button>
    </div>
  </>;
}

/** Short names, for where the part itself says the rest. A line can be drawn as a shadow, so the value decides, not the drawing. */
const TITLES: readonly (readonly [RegExp, string])[] = [[/radius/, 'Corners'], [/^shadow\./, 'Depth'], [/^(border\.|chat\.border)/, 'Lines'], [/^density$/, 'Height']];
const ORDER = ['Fill', undefined, 'Text', 'Corners', 'Depth', 'Lines', 'Height'];

/** The values of a part in reading order, each with a short name where the part leaves no doubt. */
export function partValues(part: PartInfo): {path: string; title: string; also: readonly string[]}[] {
  const short = ({path, roles, inside}: PartInfo['values'][number]) => {
    if (inside || path === 'colors.gray') return undefined;
    if (path.startsWith('colors.')) return roles.includes('fill') ? 'Fill' : roles.includes('text') ? 'Text' : undefined;
    return TITLES.find(([pattern]) => pattern.test(path))?.[1];
  };
  const titled = part.values.map(value => ({...value, short: short(value)}))
    .sort((a, b) => Number(a.path === 'colors.gray') - Number(b.path === 'colors.gray') || ORDER.indexOf(a.short) - ORDER.indexOf(b.short));
  return titled.map(({path, also, short: title}) => ({path, also, title: title && titled.filter(each => each.short === title).length === 1 ? title : fullName(path)}));
}

export function PartPanel({part, onBack, onPart, onMark, ...props}: PanelProps & {part: PartInfo; onBack: () => void; onPart: (place: string) => void; onMark: (path: string) => void}) {
  const {look, scope, onScope, onChange} = props;
  const values = partValues(part);
  const changed = values.filter(({path}) => path.startsWith('colors.') ? look[path] !== undefined : isChanged(look, path));
  const reset = () => onChange(changed.reduce((next, {path}) => path.startsWith('colors.') ? withoutColor(next, path) : withValue(next, path, undefined), look), `${part.name} back to the Kit`, 'reset');
  return <>
    <PanelHead title={part.name} back="Theme" onBack={onBack} />
    <div className={styles.fields}>
      {values.map(({path, title, also}) => <div key={path} onPointerEnter={() => onMark(path)} onFocus={() => onMark(path)}>
        <ValueControl path={path} label={title} chips look={look} scope={scope} onChange={onChange} note={<>
          {noteFor(path, props)}
          {/* Density and grays reach everything, so a list of names would say less than nothing. */}
          {also.length > 0 && path !== 'density' && path !== 'colors.gray' && <p className={styles.small}>Also changes {listed(also)}.</p>}
        </>} />
      </div>)}
      {values.some(({path}) => valueByPath(path)?.perMode) && <ScopeChoice scope={scope} onScope={onScope} />}
      <Button variant="ghost" className={styles.flush} disabled={changed.length === 0} onPress={reset}><Icon as={RotateCcw} size="sm" />Back to the Kit theme</Button>
      {[{title: 'Part of', parts: part.inside}, {title: 'Inside it', parts: part.holds}].map(({title, parts}) => parts.length > 0 && <div key={title} className={styles.field}><p className={styles.small}>{title}</p><div role="group" aria-label={title} className={styles.chips}>
        {parts.map(({place, name}) => <Button key={place} size="xs" variant="outline" onPress={() => onPart(place)}>{name}</Button>)}
      </div></div>)}
    </div>
  </>;
}
const withoutColor = (look: Look, path: string): Look => path === CATEGORIES ? withValue(look, path, undefined) : withColor(look, path, MAIN_COLORS.find(color => color.path === path)!.base);

function PanelHead({title, text, back, onBack}: {title: string; text?: ReactNode; back?: string; onBack?: () => void}) {
  return <header className={styles.panelHead}>
    {back && <Button size="sm" variant="ghost" className={styles.flush} onPress={onBack}><Icon as={ChevronLeft} size="sm" className="rtl:-scale-x-100" />{back}</Button>}
    <h2 tabIndex={-1} data-panel-title>{title}</h2>
    {text && <p>{text}</p>}
  </header>;
}
