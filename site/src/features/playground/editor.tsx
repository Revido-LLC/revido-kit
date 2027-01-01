'use client';

import {useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ComponentProps, type PointerEvent} from 'react';
import {Button, Callout, EditableTitle, Icon, Link, Menu, MenuItem, MenuSection, MenuTrigger, Popover, PopoverTrigger, SegmentedControl, Tooltip} from '@revido/kit';
import type {Mode} from '@revido/kit/tokens';
import {ArrowLeft, Check, Columns2, Ellipsis, Monitor, Moon, MousePointer2, Pointer, Redo2, Smartphone, Sun, TriangleAlert, Undo2} from 'lucide-react';
import {RevidoMark} from '../brand/revido-mark';
import type {PlaygroundEntry} from './entries';
import {BRANDS, withColor} from './choices';
import {themeId} from './export-theme';
import type {History} from './history';
import {cleanName, serializePlayground, type Look, type ModeView, type PlaygroundState, type Scope} from './model';
import {CopyButton} from './copy-button';
import {AllSettings, PartPanel, ProblemNote, ThemePanel, partValues} from './panels';
import {ScreenPicker} from './screen-picker';
import {StageFrames, type Side} from './stage-frames';
import {contentKey, undoOrRedo, type PartInfo, type StageMessage, type StageView} from './stage-protocol';
import type {Problem} from './readability';
import type {PasteDialog, UseThemeDialog} from './theme-dialogs';
import {laterPart} from '../loading/later-part';
import {useProblems} from './use-problems';
import type {Change} from './value-controls';
import styles from './editor.module.css';

const useTakeDialog = laterPart<ComponentProps<typeof UseThemeDialog>>(() => import('./theme-dialogs').then(part => part.UseThemeDialog));
const usePasteDialog = laterPart<ComponentProps<typeof PasteDialog>>(() => import('./theme-dialogs').then(part => part.PasteDialog));

const KIT: Look = {};
const MODES = [{id: 'light', label: 'Light', icon: Sun}, {id: 'dark', label: 'Dark', icon: Moon}, {id: 'both', label: 'Split', icon: Columns2}] as const;
/** The same width as in the stylesheet, where the controls become a sheet. */
const SMALL = '(max-width: 767px)';
const onSmall = (changed: () => void) => {
  const query = window.matchMedia(SMALL);
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
};
type Sheet = 'closed' | 'half' | 'full';

export interface EditorProps {
  entries: readonly PlaygroundEntry[];
  state: PlaygroundState;
  history: History;
  ignored: readonly string[];
  opened: boolean;
  /** What is hard to read in the theme the page opens with. */
  problemsAtStart: readonly Problem[];
  onPatch: (patch: Partial<Omit<PlaygroundState, 'look'>>) => void;
  onChange: Change;
  onUndo: () => void;
  onRedo: () => void;
}

/** A theme on a real app: the stage, the controls for it, and the ways to take it along. */
export function Editor({entries, state, history, ignored, opened, problemsAtStart, onPatch, onChange, onUndo, onRedo}: EditorProps) {
  const {look, mode, compare, show, examples, name} = state;
  const [scope, setScope] = useState<Scope>('both');
  const [selected, setSelected] = useState<string | null>(null);
  const [found, setPart] = useState<PartInfo | null>(null);
  // The frame can still answer about a part after someone left it.
  const part = selected === null ? null : found;
  const [marked, setMarked] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [trying, setTrying] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [settled, setSettled] = useState<Readonly<Record<string, string | null>>>({});
  const [dialog, setDialog] = useState<'use' | 'paste' | null>(null);
  const take = useTakeDialog();
  const paste = usePasteDialog();
  const [sheet, setSheet] = useState<Sheet>('closed');
  const panel = useRef<HTMLElement>(null);
  const answer = useProblems(look, problemsAtStart);
  // Before the address is read nobody knows which theme this is.
  const problems = opened ? answer : null;
  const small = useSyncExternalStore(onSmall, () => window.matchMedia(SMALL).matches, () => false);

  const split = mode === 'both';
  const phone = state.phone && !narrow;
  const back = useCallback(() => {
    setSelected(null);
    setPart(null);
    setMarked(null);
    setAll(false);
  }, []);

  const base = {show, examples, editing: !trying, selected, marked};
  const oneMode: Mode = mode === 'dark' ? 'dark' : 'light';
  const views: (Omit<Side, 'view'> & {look: Look; mode: Mode})[] = split ? [{id: 'dark', label: 'Dark', look, mode: 'dark'}, {id: 'theme', label: 'Light', look, mode: 'light'}]
    : compare ? [{id: 'kit', label: 'Before', look: KIT, mode: oneMode}, {id: 'theme', label: 'After', look, mode: oneMode}]
      : [{id: 'theme', label: '', look, mode: oneMode}];
  const sides = useStable(views.map(({id, label, ...own}): Side => ({id, label, view: {...base, ...own, leads: id === 'theme'} satisfies StageView})));

  const key = contentKey({show, examples});
  const ready = opened && sides.every(side => settled[side.id] === key);
  useEffect(() => back(), [key, back]);

  const onMessage = useCallback((side: string, message: StageMessage) => {
    if (message.kit === 'settled') setSettled(current => current[side] === message.key ? current : {...current, [side]: message.key});
    else if (message.kit === 'chosen') {
      if (!message.part) return back();
      setPart(message.part);
      setSelected(message.part.place);
      setMarked(firstMark(message.part));
      setAll(false);
      setSheet(current => current === 'closed' ? 'half' : current);
    } else if (message.kit === 'known') {
      const known = message.part;
      // The left side only follows; what is on the right decides.
      if (side === 'theme') setPart(current => known && known.place !== current?.place ? (setMarked(firstMark(known)), known) : known ?? current);
    } else if (message.kit === 'key') {
      if (message.key === 'undo') onUndo();
      else if (message.key === 'redo') onRedo();
      else back();
    }
  }, [back, onUndo, onRedo]);

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      const field = event.target instanceof Element && event.target.closest('input:not([type=range]),textarea,[contenteditable=true]');
      const command = undoOrRedo(event);
      if (command && !field) {
        event.preventDefault();
        if (command === 'redo') onRedo();
        else onUndo();
      } else if (event.key === 'Escape' && !event.defaultPrevented && !field && !document.querySelector('[role=dialog],[role=listbox],[role=menu]')) back();
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [back, onUndo, onRedo]);

  // Someone who works by keyboard or screen reader lands on what they opened.
  const place = part ? part.place : all ? 'all' : 'theme';
  const lastPlace = useRef(place);
  useEffect(() => {
    if (lastPlace.current === place) return;
    lastPlace.current = place;
    panel.current?.querySelector('[data-panel-body]')?.scrollTo({top: 0});
    if (panel.current?.contains(document.activeElement) || document.activeElement === document.body || document.activeElement instanceof HTMLIFrameElement) panel.current?.querySelector<HTMLElement>('[data-panel-title]')?.focus({preventScroll: true});
  }, [place]);

  const setMode = (next: ModeView) => {
    onPatch({mode: next, ...(next === 'both' ? {compare: false} : {})});
    if (next === 'both') setTrying(false);
    // What you see is what you change.
    else if (scope !== 'both') setScope(next);
  };
  const onScope = (next: Scope) => {
    setScope(next);
    // A change to a mode that is not on screen would look like nothing happened.
    if (next !== 'both' && !split && next !== mode) onPatch({mode: next});
  };
  const toggleCompare = () => {
    onPatch({compare: !compare, ...(split ? {mode: 'light'} : {})});
    setTrying(false);
  };
  const toggleTrying = () => {
    setTrying(!trying);
    if (!trying) {
      back();
      // The app is used in one place, not in two halves that drift apart.
      onPatch({compare: false, ...(split ? {mode: 'light'} : {})});
    }
  };
  const link = useCallback(() => `${window.location.origin}/playground${serializePlayground(state)}`, [state]);
  // eslint-disable-next-line revido-kit/no-own-part -- the last resort without a clipboard: the browser's own box holds the link ready to copy
  const copyLink = () => navigator.clipboard.writeText(link()).catch(() => window.prompt('Copy this link', link()));
  const panelProps = {look, scope, onScope, onChange, problems: problems ?? []};
  const app = show.length === 1 ? entries.find(entry => entry.slug === show[0])?.name ?? 'App' : 'Parts';
  const step = history.now.label;
  const count = problems?.length ?? 0;

  return <div data-playground="full" data-ready={ready} className={styles.editor} data-sheet={sheet}>
    <header className={styles.bar}>
      <h1 className="sr-only">Theme editor</h1>
      <div className={styles.barStart}>
        <Link href="/" variant="subtle" underline={false} aria-label="Back to Revido Kit" className={styles.homeLink}><span className={styles.home}><Icon as={ArrowLeft} size="sm" className="rtl:-scale-x-100" /><RevidoMark size={24} tone="brand" /><span className={styles.homeName}>Revido <b>Kit</b></span></span></Link>
        <div className={styles.name}><EditableTitle mode="clickToEdit" size="sm" value={name} onChange={next => onPatch({name: cleanName(next)})} placeholder="My theme" aria-label="Theme name" commitMode="blur" truncate /></div>
        <Tooltip content={step ? `Undo ${step.toLowerCase()}` : 'Undo'} shortcut={['Ctrl', 'Z']}><Button variant="ghost" size="icon" aria-label="Undo" disabled={history.past.length === 0} onPress={onUndo}><Icon as={Undo2} /></Button></Tooltip>
        <Tooltip content={history.future[0] ? `Redo ${history.future[0].label.toLowerCase()}` : 'Redo'} shortcut={['Ctrl', 'Shift', 'Z']}><Button variant="ghost" size="icon" aria-label="Redo" disabled={history.future.length === 0} onPress={onRedo}><Icon as={Redo2} /></Button></Tooltip>
        <span className={styles.last} role="status">{step}</span>
      </div>
      <div className={styles.barMiddle}>
        <ScreenPicker entries={entries} show={show} examples={examples} onShow={next => onPatch({show: next, examples: false})} onExamples={next => onPatch({examples: next})} />
        <div className={styles.modes}><SegmentedControl aria-label="Mode" value={mode} onChange={setMode} options={MODES.map(({id, label, icon: Glyph}) => ({value: id, label, leading: {kind: 'icon', icon: <Glyph />}}))} /></div>
        <div className={styles.wide}>
          <SegmentedControl aria-label="Window" iconOnly value={phone ? 'phone' : 'desktop'} onChange={next => onPatch({phone: next === 'phone'})} options={[{value: 'desktop', label: 'Desktop', leading: {kind: 'icon', icon: <Monitor />}}, {value: 'phone', label: 'Phone', leading: {kind: 'icon', icon: <Smartphone />}}]} />
          <SegmentedControl aria-label="Clicks" iconOnly value={trying ? 'use' : 'choose'} onChange={next => { if ((next === 'use') !== trying) toggleTrying(); }} options={[{value: 'choose', label: 'Click to change a part', leading: {kind: 'icon', icon: <MousePointer2 />}}, {value: 'use', label: 'Use the app', leading: {kind: 'icon', icon: <Pointer />}}]} />
        </div>
      </div>
      <div className={styles.barEnd}>
        <div className={styles.wideOnly}><Button variant="outline" aria-pressed={compare && !split} onPress={toggleCompare}>Before and after</Button>
        <CopyButton text={link} label="Share" done="Link copied" /></div>
        <div className={styles.slimOnly}><MenuTrigger>
          <Button variant="ghost" size="icon" aria-label="More"><Icon as={Ellipsis} /></Button>
          <Menu onAction={action => { if (action === 'light' || action === 'dark' || action === 'both') setMode(action); else if (action === 'compare') toggleCompare(); else if (action === 'use') toggleTrying(); else void copyLink(); }}>
            {small && <MenuSection title="Mode">
              {MODES.map(({id, label, icon: Glyph}) => <MenuItem key={id} id={id} leading={{kind: 'icon', icon: mode === id ? <Check /> : <Glyph />}}>{label}</MenuItem>)}
            </MenuSection>}
            <MenuItem id="compare">{compare && !split ? 'Hide before and after' : 'Before and after'}</MenuItem>
            <MenuItem id="use">{trying ? 'Click to change a part' : 'Use the app'}</MenuItem>
            <MenuItem id="share">Copy link</MenuItem>
          </Menu>
        </MenuTrigger></div>
        <Button onPress={() => take.open(() => setDialog('use'))}>Use theme</Button>
      </div>
    </header>

    {/* Before the app, so the keyboard reaches the controls without passing through all of it. */}
    <aside ref={panel} aria-label="Theme values" className={styles.panel}>
      <SheetHandle sheet={sheet} onSheet={setSheet} title={part ? part.name : all ? 'All settings' : 'Theme'} />
      <div data-panel-body className={styles.panelBody}>
        {part ? <PartPanel {...panelProps} part={part} onBack={back} onMark={setMarked} onPart={setSelected} />
          : all ? <AllSettings {...panelProps} onBack={() => setAll(false)} />
            : <ThemePanel {...panelProps} onPaste={() => paste.open(() => setDialog('paste'))} onAll={() => setAll(true)} />}
      </div>
      <div className={styles.foot} role="status">
        {problems === null ? <span className={styles.hint}>Checking contrast</span>
          : count === 0 ? <><Icon as={Check} size="sm" tone="success" /><span>Readable in light and dark</span></>
            : <PopoverTrigger>
              <Button variant="ghost" size="sm"><Icon as={TriangleAlert} size="sm" tone="warning" />{count === 1 ? '1 thing to fix' : `${count} things to fix`}</Button>
              <Popover aria-label="Things to fix" size="sm" placement="top start"><div className="flex flex-col gap-2">{problems.map(problem => <ProblemNote key={problem.path} problem={problem} look={look} onChange={onChange} />)}</div></Popover>
            </PopoverTrigger>}
      </div>
    </aside>

    <main id="main-content" tabIndex={-1} className={styles.work}>
      {ignored.length > 0 && <div className={styles.ignored}><Callout tone="warning" title="Some of this link was not used"><span data-ignored>{ignored.join(', ')}</span></Callout></div>}
      {opened && <StageFrames sides={sides} phone={phone} app={app} onMessage={onMessage} onNarrow={setNarrow} />}
    </main>
    {take.render({isOpen: dialog === 'use', onOpenChange: open => setDialog(open ? 'use' : null), look, name, link})}
    {paste.render({isOpen: dialog === 'paste', onOpenChange: open => setDialog(open ? 'paste' : null), onTheme: ({look: pasted, name: named, colorOnly}) => {
      onChange(colorOnly ? withColor(look, 'colors.brand', String(pasted['colors.brand'] ?? BRANDS[0]!.color)) : pasted, 'Pasted theme', `paste ${Date.now()}`);
      // Code only has the short form of a name; the one already here can be the long form of the same.
      if (named && themeId(named) !== themeId(name)) onPatch({name: cleanName(named)});
    }})}
  </div>;
}

/** The first value with a shape or a size: its other users are the ones worth pointing at. A color is usually everywhere. */
const firstMark = (part: PartInfo): string | null => (partValues(part).find(({path}) => !path.startsWith('colors.')) ?? partValues(part)[0])?.path ?? null;

/** The same sides as last time when nothing in them changed, so a frame only hears about changes. */
function useStable(sides: readonly Side[]): readonly Side[] {
  const text = JSON.stringify(sides);
  return useMemo(() => sides, [text]);
}

/** On a phone the controls are a sheet at the bottom: tap or drag its top edge. */
function SheetHandle({sheet, onSheet, title}: {sheet: Sheet; onSheet: (sheet: Sheet) => void; title: string}) {
  const start = useRef<{y: number; moved: boolean} | null>(null);
  const dragged = useRef(false);
  const toggle = () => onSheet(sheet === 'closed' ? 'half' : 'closed');
  const panelOf = (event: PointerEvent<HTMLElement>) => event.currentTarget.closest<HTMLElement>('aside')!;
  const down = (event: PointerEvent<HTMLElement>) => {
    start.current = {y: event.clientY, moved: false};
    dragged.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    if (!start.current) return;
    const by = event.clientY - start.current.y;
    if (Math.abs(by) > 4) start.current.moved = true;
    if (start.current.moved) panelOf(event).style.setProperty('--sheet-drag', `${by}px`);
  };
  const up = (event: PointerEvent<HTMLElement>) => {
    const from = start.current;
    start.current = null;
    if (!from?.moved) return;
    dragged.current = true;
    const target = panelOf(event);
    target.style.removeProperty('--sheet-drag');
    const by = event.clientY - from.y;
    const steps: readonly Sheet[] = ['closed', 'half', 'full'];
    const at = steps.indexOf(sheet);
    onSheet(steps[Math.min(2, Math.max(0, at + (by < -40 ? by < -320 ? 2 : 1 : by > 40 ? by > 320 ? -2 : -1 : 0)))]!);
  };
  // A tap waits for its click. Closing when the finger lifts would let that click land on the app that comes free below.
  const tap = () => {
    if (!dragged.current) toggle();
    dragged.current = false;
  };
  return <div className={styles.handle} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={tap}>
    <span aria-hidden className={styles.grabber} />
    <div role="button" tabIndex={0} aria-expanded={sheet !== 'closed'} className={styles.handleTitle} onKeyDown={event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      toggle();
    }}>{sheet === 'closed' ? `Change: ${title.toLowerCase()}` : title}</div>
  </div>;
}
