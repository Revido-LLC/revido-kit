'use client';

import './font-files';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Callout} from '@revido/kit';
import {createKitThemeSnapshot, type Mode} from '@revido/kit/tokens';
import {Editor} from './editor';
import type {PlaygroundEntry} from './entries';
import type {Problem} from './readability';
import {change, redo, startHistory, undo, type History} from './history';
import {DEFAULT_STATE, parsePlayground, serializePlayground, themeFromLook, type PlaygroundState} from './model';
import {Specimen, previewKey, type Settle, type Variant} from './specimen';
import type {Change} from './value-controls';

const KIT = {light: createKitThemeSnapshot(undefined, 'light'), dark: createKitThemeSnapshot(undefined, 'dark')};

/**
 * The theme editor, and the plain views of the same address for screenshots. The server renders the default view; the
 * address applies after mount and follows every change, so a link always opens what its sender saw. `data-ready` turns
 * true once everything asked for is on screen, which is what a screenshot waits for.
 */
export function Playground({entries, problems}: {entries: readonly PlaygroundEntry[]; /** What is hard to read in the Kit's own theme. */ problems: readonly Problem[]}) {
  const [view, setView] = useState<Omit<PlaygroundState, 'look'>>(DEFAULT_STATE);
  const [history, setHistory] = useState<History>(() => startHistory({}));
  const [ignored, setIgnored] = useState<string[]>([]);
  const [opened, setOpened] = useState(false);
  const slugs = useMemo(() => new Set(entries.map(entry => entry.slug)), [entries]);
  const {look} = history.now;
  const state = useMemo<PlaygroundState>(() => ({...view, look}), [view, look]);

  useEffect(() => {
    const read = () => {
      const {state: {look: asked, ...rest}, ignored: unused} = parsePlayground(window.location.search, slugs);
      setView(rest);
      setHistory(startHistory(asked));
      setIgnored(unused);
      setOpened(true);
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [slugs]);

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

  const onPatch = useCallback((patch: Partial<Omit<PlaygroundState, 'look'>>) => {
    setIgnored([]);
    setView(current => ({...current, ...patch}));
  }, []);
  const held = useRef<number>(undefined);
  useEffect(() => {
    const down = () => { held.current = Date.now(); };
    // A moment later, so that a change made by letting go still belongs to the drag.
    const up = () => { setTimeout(over); };
    const over = () => { held.current = undefined; };
    // Some releases never arrive, such as one after a context menu or in another window.
    const left = ({target}: Event) => { if (target === window) over(); };
    const ends = [['pointerup', up], ['pointercancel', over], ['contextmenu', over], ['keydown', over], ['blur', left]] as const;
    window.addEventListener('pointerdown', down, true);
    for (const [type, end] of ends) window.addEventListener(type, end, true);
    return () => {
      window.removeEventListener('pointerdown', down, true);
      for (const [type, end] of ends) window.removeEventListener(type, end, true);
    };
  }, []);
  const onChange = useCallback<Change>((next, label, key) => {
    setIgnored([]);
    const at = Date.now();
    const since = held.current;
    setHistory(current => change(current, next, label, key, at, since));
  }, []);
  const onUndo = useCallback(() => setHistory(undo), []);
  const onRedo = useCallback(() => setHistory(redo), []);

  if (state.bare || state.screen) return <PlainView entries={entries} state={state} ignored={ignored} opened={opened} />;
  return <Editor entries={entries} state={state} history={history} ignored={ignored} opened={opened} problemsAtStart={problems} onPatch={onPatch} onChange={onChange} onUndo={onUndo} onRedo={onRedo} />;
}

/** Only the components, for pictures: beside the unchanged Kit, or the first one alone in the whole window. */
function PlainView({entries, state, ignored, opened}: {entries: readonly PlaygroundEntry[]; state: PlaygroundState; ignored: readonly string[]; opened: boolean}) {
  const {look, mode, compare, screen, examples} = state;
  const [settled, setSettled] = useState<Readonly<Record<string, string | null>>>({});
  const onSettled = useCallback<Settle>((slug, key) => setSettled(current => current[slug] === key ? current : {...current, [slug]: key}), []);
  const names = useMemo(() => new Map(entries.map(entry => [entry.slug, entry])), [entries]);
  const variants = useMemo<Variant[]>(() => {
    const theme = themeFromLook(look);
    const modes: Mode[] = mode === 'both' ? ['light', 'dark'] : [mode];
    return modes.flatMap(each => [
      ...(compare && !screen ? [{id: `kit-${each}`, label: `Kit default, ${each}`, theme: KIT[each]}] : []),
      {id: `theme-${each}`, label: `This theme, ${each}`, theme: createKitThemeSnapshot(theme, each)},
    ]);
  }, [look, mode, compare, screen]);
  const shown = screen ? state.show.slice(0, 1) : state.show;
  const ready = opened && shown.every(slug => settled[slug] === previewKey(slug, examples));
  return <main id="main-content" tabIndex={-1} data-playground={screen ? 'screen' : 'bare'} data-ready={ready} className={screen ? undefined : 'flex min-w-0 flex-col gap-8 bg-background p-6'}>
    {ignored.length > 0 && <Callout tone="warning" title="Some of this link was not used"><span data-ignored>{ignored.join(', ')}</span></Callout>}
    {opened && shown.map(slug => {
      const entry = names.get(slug);
      return <Specimen key={slug} slug={slug} name={entry?.name ?? slug} parent={entry?.parent} variants={variants} examples={examples} onSettled={onSettled} screen={screen} />;
    })}
  </main>;
}
