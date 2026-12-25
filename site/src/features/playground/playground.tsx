'use client';

import {useCallback, useEffect, useMemo, useState} from 'react';
import {Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button, Callout, ColorPicker, FieldLabel, MessageCopyButton, MultiComboBox, SegmentedControl, Select, SelectItem, Slider, Switch, TextField} from '@revido/kit';
import {createKitThemeSnapshot, type Mode} from '@revido/kit/tokens';
import {CodeBlock} from '../catalog/code-block';
import {
  CATEGORIES, DEFAULT_STATE, MAIN_COLORS, PILL, STARTING_POINTS, VALUE_GROUPS, differs, isChanged, isChoice, parsePlayground, readValue, serializePlayground,
  themeCode, themeFromLook, valueOf, withValue, type ChoiceValue, type Look, type ModeView, type NumberValue, type PlaygroundState, type Scope, type ThemeValue,
} from './model';
import {Specimen, previewKey, type Settle, type Variant} from './specimen';

export interface PlaygroundEntry {slug: string; name: string; parent?: string}

const MODES = [{value: 'light', label: 'Light'}, {value: 'dark', label: 'Dark'}, {value: 'both', label: 'Both'}] as const;
const SCOPES = [{value: 'both', label: 'Both modes'}, {value: 'light', label: 'Light'}, {value: 'dark', label: 'Dark'}] as const;
const optionLabel = (option: string) => option === '0' ? 'White' : option[0]!.toUpperCase() + option.slice(1).replace('-', ' ');
const KIT = {light: createKitThemeSnapshot(undefined, 'light'), dark: createKitThemeSnapshot(undefined, 'dark')};

interface ControlProps<T> {value: T; look: Look; scope: Scope; onChange: (look: Look) => void}

/** The name of a value with the mode a change applies to, and what it is now when the control cannot show that. */
function ValueLabel({value, scope, shown}: {value: ThemeValue; scope: Scope; shown?: string}) {
  return <>{value.label}{value.perMode && scope !== 'both' && `, ${scope} mode`}{shown && <> <span className="font-normal text-foreground-tertiary tabular-nums">{shown}</span></>}</>;
}
const perMode = (look: Look, path: string) => `${valueOf(look, path, 'light')} light, ${valueOf(look, path, 'dark')} dark`;

/** A slider in the unit of the value; the last step of a corner that can be a pill is the pill. */
function ValueSlider({value, look, scope, onChange}: ControlProps<NumberValue>) {
  const at = value.perMode ? scope : 'both';
  const current = Number(valueOf(look, value.path, at));
  const end = value.pill ? value.max + value.step : value.max;
  const shown = value.pill && current >= PILL ? 'pill'
    : at === 'both' && differs(look, value.path) ? perMode(look, value.path) : String(current);
  return <Slider
    label={<ValueLabel value={value} scope={scope} shown={shown} />}
    min={value.min} max={end} step={value.step} value={Math.min(current, end)}
    onChange={next => {
      const number = Math.round(Number(next) * 10) / 10;
      onChange(withValue(look, value.path, value.pill && number >= end ? PILL : number, at));
    }}
  />;
}

/** A few short options side by side, more or longer ones in a list. */
function ValueChoice({value, look, scope, onChange}: ControlProps<ChoiceValue>) {
  const at = value.perMode ? scope : 'both';
  const current = String(valueOf(look, value.path, at));
  // Two different values leave the list empty, so choosing either of them sets both modes.
  const mixed = at === 'both' && differs(look, value.path);
  const label = <ValueLabel value={value} scope={scope} shown={mixed ? perMode(look, value.path) : undefined} />;
  const choose = (next: string) => onChange(withValue(look, value.path, next, at));
  if (value.perMode || value.options.join('').length > 26) return <Select label={label} size="sm" placeholder="Differs per mode" selectedKey={mixed ? null : current} onSelectionChange={next => { if (next !== null) choose(String(next)); }}>
    {value.options.map(option => <SelectItem key={option} id={option}>{optionLabel(option)}</SelectItem>)}
  </Select>;
  return <div className="flex min-w-0 flex-col gap-1.5">
    <FieldLabel elementType="span">{label}</FieldLabel>
    <SegmentedControl aria-label={value.label} size="sm" value={current} onChange={choose} options={value.options.map(option => ({value: option, label: optionLabel(option)}))} />
  </div>;
}

/** How many values of a folded group are not the Kit default. */
const Changed = ({count}: {count: number}) => count > 0 && <span className="font-normal text-foreground-tertiary"> {count} changed</span>;

function MainColor({color: {path, label, base}, look, onChange}: {color: (typeof MAIN_COLORS)[number]; look: Look; onChange: (look: Look) => void}) {
  return <div className="flex items-center justify-between gap-2"><FieldLabel elementType="span">{label}</FieldLabel><ColorPicker aria-label={label} size="sm" value={String(look[path] ?? base)} onChange={hex => onChange(withValue(look, path, hex === base ? undefined : hex))} presets={path === 'colors.brand' ? [base, '#136F53', '#AA4825', '#5749CC'] : [base]} /></div>;
}

/** Hex colors as text. What is typed stays as typed; the theme takes it once every color is complete. */
function CategoryColors({look, onChange}: {look: Look; onChange: (look: Look) => void}) {
  const current = String(look[CATEGORIES] ?? '');
  const [draft, setDraft] = useState({text: '', theme: ''});
  // A look that came from elsewhere, such as a starting point, replaces the draft.
  const text = draft.theme === current ? draft.text : current.replaceAll(',', ', ');
  const usable = (typed: string) => typed.trim() === '' ? '' : readValue(CATEGORIES, typed);
  return <TextField label="Category colors" description="Up to 8 hex colors, such as #7C3AED, #0D9488" size="sm" spellCheck="false" value={text} isInvalid={usable(text) === undefined} onChange={typed => {
    const theme = String(usable(typed) ?? current);
    setDraft({text: typed, theme});
    if (theme !== current) onChange(withValue(look, CATEGORIES, theme || undefined));
  }} />;
}

function CopyLink({search}: {search: string}) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async () => {
    const link = `${window.location.origin}${window.location.pathname}${search}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(search);
    } catch {
      window.prompt('Copy this link', link);
    }
  };
  const done = copied === search;
  return <Button size="sm" variant="outline" onPress={copy}><span aria-live="polite">{done ? 'Link copied' : 'Copy link'}</span></Button>;
}

/**
 * Any component in any Kit theme, beside the unchanged Kit. The server renders the default view; the address applies
 * after mount and follows every change, so a link always opens what its sender saw. `data-ready` turns true once every
 * preview is on screen, which is what a screenshot waits for.
 */
export function Playground({entries}: {entries: readonly PlaygroundEntry[]}) {
  const [state, setState] = useState<PlaygroundState>(DEFAULT_STATE);
  const [ignored, setIgnored] = useState<string[]>([]);
  const [opened, setOpened] = useState(false);
  const [tuning, setTuning] = useState(false);
  const [scope, setScope] = useState<Scope>('both');
  const [settled, setSettled] = useState<Readonly<Record<string, string | null>>>({});
  const names = useMemo(() => new Map(entries.map(entry => [entry.slug, entry])), [entries]);

  useEffect(() => {
    const read = () => {
      const result = parsePlayground(window.location.search, new Set(names.keys()));
      setState(result.state);
      setIgnored(result.ignored);
      setOpened(true);
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [names]);

  const search = serializePlayground(state);
  useEffect(() => {
    if (!opened || ignored.length > 0 || search === window.location.search) return;
    // Safari refuses more than 100 history writes in 30 seconds, and dragging a slider makes far more changes.
    const timer = setTimeout(() => {
      try {
        window.history.replaceState(null, '', `${window.location.pathname}${search}`);
      } catch {
        /* The view still works; only the shareable address lags behind. */
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [search, opened, ignored]);

  const patch = useCallback((next: Partial<PlaygroundState>) => {
    setIgnored([]);
    setState(current => ({...current, ...next}));
  }, []);
  const setLook = (look: Look) => patch({look});
  const onSettled = useCallback<Settle>((slug, key) => setSettled(current => current[slug] === key ? current : {...current, [slug]: key}), []);

  const {look, mode, compare, bare} = state;
  const variants = useMemo<Variant[]>(() => {
    const theme = themeFromLook(look);
    const modes: Mode[] = mode === 'both' ? ['light', 'dark'] : [mode];
    return modes.flatMap(each => [
      ...(compare && !state.screen ? [{id: `kit-${each}`, label: `Kit default, ${each}`, theme: KIT[each]}] : []),
      {id: `theme-${each}`, label: `This theme, ${each}`, theme: createKitThemeSnapshot(theme, each)},
    ]);
  }, [look, mode, compare, state.screen]);
  const shown = state.screen ? state.show.slice(0, 1) : state.show;
  const ready = opened && shown.every(slug => settled[slug] === previewKey(slug, state.examples));
  const code = themeCode(look);

  const problem = ignored.length > 0 && <Callout tone="warning" title="Some of this link was not used"><span data-ignored>{ignored.join(', ')}</span></Callout>;
  if (state.screen) return <div data-playground="screen" data-ready={ready}>
    {problem}
    {opened && shown.map(slug => <Specimen key={slug} slug={slug} name={names.get(slug)?.name ?? slug} parent={names.get(slug)?.parent} variants={variants} examples={state.examples} onSettled={onSettled} screen />)}
  </div>;

  return <div data-playground={bare ? 'bare' : 'full'} data-ready={ready} className={bare ? 'bg-background p-6' : 'grid min-w-0 grid-cols-1 items-start gap-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]'}>
    {!bare && <div className="flex min-w-0 flex-col gap-4 lg:col-start-2">
      <MultiComboBox label="Components and screens" placeholder="Add a component" items={entries.map(entry => ({id: entry.slug, label: entry.name}))} selectedKeys={[...state.show]} onSelectionChange={show => patch({show})} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <SegmentedControl aria-label="Mode" size="sm" value={mode} onChange={next => {
          patch({mode: next as ModeView});
          // What you see is what you change.
          if (scope !== 'both' && next !== 'both') setScope(next as Scope);
        }} options={[...MODES]} />
        <Switch isSelected={compare} onChange={next => patch({compare: next})}>Beside the Kit default</Switch>
        <Switch isSelected={state.examples} onChange={next => patch({examples: next})}>Every example</Switch>
        <CopyLink search={search} />
      </div>
    </div>}
    {!bare && <aside aria-label="Theme values" className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-1 playground-values lg:overflow-y-auto lg:pb-4 scrollbar-subtle">
      <div className="flex flex-wrap gap-2 lg:px-3" role="group" aria-label="Start from">
        <Button size="sm" variant="outline" aria-pressed={Object.keys(look).length === 0} onPress={() => setLook({})}>Kit default</Button>
        {STARTING_POINTS.map(point => <Button key={point.label} size="sm" variant="outline" aria-pressed={serializePlayground({...DEFAULT_STATE, look: point.look}) === serializePlayground({...DEFAULT_STATE, look})} onPress={() => setLook(point.look)}>{point.label}</Button>)}
        <Button size="sm" variant="ghost" className="lg:hidden" aria-expanded={tuning} aria-controls="theme-values" onPress={() => setTuning(!tuning)}>{tuning ? 'Hide values' : 'Every value'}</Button>
      </div>
      <div id="theme-values" className={`${tuning ? 'flex' : 'hidden'} min-w-0 flex-col gap-4 lg:flex`}>
        <div className="flex min-w-0 flex-col gap-1.5 px-3">
          <FieldLabel elementType="span">Set shadows, lines and parts for</FieldLabel>
          <SegmentedControl aria-label="Set shadows, lines and parts for" size="sm" value={scope} options={[...SCOPES]} onChange={next => {
            setScope(next as Scope);
            // A change to a mode that is not on screen would look like nothing happened.
            if (next !== 'both' && next !== mode && mode !== 'both') patch({mode: 'both'});
          }} />
        </div>
        <Accordion type="multiple" variant="flush" density="compact" defaultExpandedKeys={[VALUE_GROUPS[0]!.label]}>
          {VALUE_GROUPS.map(group => <AccordionItem key={group.label} id={group.label}>
              <AccordionTrigger>{group.label}<Changed count={group.values.filter(value => isChanged(look, value.path)).length} /></AccordionTrigger>
              <AccordionContent><div className="flex flex-col gap-3">
                {group.hint && <p className="text-xs text-foreground-tertiary">{group.hint}</p>}
                {group.values.map(value => isChoice(value)
                  ? <ValueChoice key={value.path} value={value} look={look} scope={scope} onChange={setLook} />
                  : <ValueSlider key={value.path} value={value} look={look} scope={scope} onChange={setLook} />)}
              </div></AccordionContent>
            </AccordionItem>)}
          <AccordionItem id="colors">
            <AccordionTrigger>More colors<Changed count={[...MAIN_COLORS.slice(1).map(color => color.path), CATEGORIES].filter(path => look[path] !== undefined).length} /></AccordionTrigger>
            <AccordionContent><div className="flex flex-col gap-3">
              {MAIN_COLORS.slice(1).map(color => <MainColor key={color.path} color={color} look={look} onChange={setLook} />)}
              <CategoryColors look={look} onChange={setLook} />
            </div></AccordionContent>
          </AccordionItem>
        </Accordion>
        <div className="flex flex-col px-3"><MainColor color={MAIN_COLORS[0]} look={look} onChange={setLook} /></div>
      </div>
    </aside>}
    <div className="flex min-w-0 flex-col gap-8 lg:col-start-2">
      {problem}
      {opened && state.show.map(slug => <Specimen key={slug} slug={slug} name={names.get(slug)?.name ?? slug} parent={names.get(slug)?.parent} variants={variants} examples={state.examples} onSettled={onSettled} />)}
      {opened && state.show.length === 0 && <p className="text-body text-foreground-tertiary">Choose a component to see it in this theme.</p>}
      {!bare && <section aria-labelledby="use-theme" className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="use-theme" className="text-sm font-semibold">Use this theme</h2>
          <MessageCopyButton text={code} label="Copy theme code" />
        </div>
        <CodeBlock label="Theme code">{code}</CodeBlock>
      </section>}
    </div>
  </div>;
}
