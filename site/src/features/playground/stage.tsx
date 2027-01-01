'use client';

import './font-files';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {KitProvider, KitThemeScope, SectionHeading} from '@revido/kit';
import {createKitThemeSnapshot} from '@revido/kit/tokens';
import {PreviewBoundary} from '../catalog/preview-boundary';
import {PreviewStage} from '../catalog/preview-stage';
import {themeFromLook} from './model';
import {addParts} from './parts';
import {loadPieces, screenOf, type Loaded} from './specimen';
import {contentKey, type EditorMessage, type StageMessage, type StageView} from './stage-protocol';
import {StageMarks} from './stage-marks';
import {elementAt, placeOf} from './trace';

const tell = (message: StageMessage) => window.parent.postMessage(message, window.location.origin);

const at = (element: Element) => `${Math.round(element.scrollLeft)} ${Math.round(element.scrollTop)}`;

export interface StageEntry {slug: string; name: string; parent?: string; isScreen?: boolean}

function Shown({onShown}: {onShown: () => void}) {
  useEffect(() => onShown(), [onShown]);
  return null;
}

/** The page inside the editor's frame: a screen or some components in one theme, at the frame's own window size. */
export function Stage({entries}: {entries: readonly StageEntry[]}) {
  const [view, setView] = useState<StageView | null>(null);
  const [content, setContent] = useState<{key: string; loaded: readonly (StageEntry & {loaded: Loaded})[]} | null>(null);
  const root = useRef<HTMLDivElement>(null);
  /** Where an element was put without a person scrolling it: its scroll event is no news. */
  const placed = useRef(new WeakMap<Element, string>());
  const names = useMemo(() => new Map(entries.map(entry => [entry.slug, entry])), [entries]);

  useEffect(() => addParts(entries.filter(entry => !entry.isScreen).map(entry => entry.slug)), [entries]);

  useEffect(() => {
    const receive = ({data, origin, source}: MessageEvent<EditorMessage>) => {
      if (origin === window.location.origin && source === window.parent && data?.kit === 'view') setView(last => {
        // Every message is a copy, so an equal theme would look like a new one and be measured again.
        const same = last && JSON.stringify(last.look) === JSON.stringify(data.view.look);
        return same ? {...data.view, look: last.look} : data.view;
      });
    };
    window.addEventListener('message', receive);
    tell({kit: 'loaded'});
    return () => window.removeEventListener('message', receive);
  }, []);

  // Two sides of a divider scroll together. A scroll that came from the other side is not sent back.
  useEffect(() => {
    const page = () => document.scrollingElement!;
    // Until a person uses this side, what scrolls is the content finding its own place: a conversation going to its last message.
    let used = false;
    const use = () => { used = true; };
    const ways = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    const send = ({target}: Event) => {
      const element = target instanceof Element ? target : page();
      if (placed.current.get(element) === at(element)) return;
      placed.current.delete(element);
      tell({kit: 'scroll', place: element === page() ? null : placeOf(element), left: element.scrollLeft, top: element.scrollTop, ...(used ? {} : {initial: true})});
    };
    const receive = ({data, origin, source}: MessageEvent<EditorMessage>) => {
      if (origin !== window.location.origin || source !== window.parent || data?.kit !== 'scroll') return;
      const element = data.place === null ? page() : elementAt(data.place);
      if (!element) return;
      element.scrollTo({left: data.left, top: data.top, behavior: 'instant'});
      placed.current.set(element, at(element));
    };
    window.addEventListener('scroll', send, {capture: true, passive: true});
    window.addEventListener('message', receive);
    for (const way of ways) window.addEventListener(way, use, {capture: true, passive: true});
    return () => {
      for (const way of ways) window.removeEventListener(way, use, true);
      window.removeEventListener('scroll', send, true);
      window.removeEventListener('message', receive);
    };
  }, []);

  const key = view && contentKey(view);
  useEffect(() => {
    if (!view || !key) return;
    let active = true;
    tell({kit: 'settled', key: null});
    void Promise.all(view.show.map(async slug => {
      const entry = names.get(slug) ?? {slug, name: slug};
      const loaded = await loadPieces(slug, entry.parent, view.examples, true).catch((): Loaded => ({problem: 'This preview could not be loaded.'}));
      return {...entry, loaded};
    })).then(loaded => { if (active) setContent({key, loaded}); });
    return () => { active = false; };
    // The content follows the key; the rest of the view changes far more often.
  }, [key, names]);

  const only = content?.loaded.length === 1 ? content.loaded[0]! : undefined;
  const wholeScreen = only && screenOf(only.slug) && 'pieces' in only.loaded ? only.loaded.pieces[0] : undefined;
  const contentDrawn = content?.key ?? null;
  // A screen brings its code later. Until then the page is an empty box, and the editor keeps its loading sign over it.
  const [screenDrawn, setScreenDrawn] = useState<string | null>(null);
  const onScreen = useCallback(() => setScreenDrawn(contentDrawn), [contentDrawn]);
  const drawn = !wholeScreen || screenDrawn === contentDrawn ? contentDrawn : null;
  useEffect(() => {
    if (!drawn) return;
    tell({kit: 'settled', key: drawn});
    // Other content can start scrolled down already, where the last content was.
    const page = document.scrollingElement!;
    for (const element of [page, ...document.body.querySelectorAll('*')]) {
      const {scrollLeft: left, scrollTop: top} = element;
      if (left === 0 && top === 0) continue;
      placed.current.set(element, at(element));
      tell({kit: 'scroll', place: element === page ? null : placeOf(element), left, top, initial: true});
    }
  }, [drawn]);

  const look = view?.look;
  const mode = view?.mode;
  const theme = useMemo(() => look && mode && createKitThemeSnapshot(themeFromLook(look), mode), [look, mode]);
  if (!view || !theme || !content) return <div data-playground="stage" />;

  return <div ref={root} data-playground="stage" data-look={`theme-${view.mode}`} data-editing={view.editing || undefined}>
    <KitThemeScope theme={theme}><div data-slot="stage-page" className="min-h-dvh bg-background text-body text-foreground [--screen-height:100dvh]"><KitProvider>
      {wholeScreen
        ? <PreviewBoundary fallback={<><span data-problem>This screen could not be drawn.</span><Shown onShown={onScreen} /></>}>{wholeScreen.render(onScreen)}</PreviewBoundary>
        : <div className="flex min-h-dvh flex-col justify-center gap-10 p-6 sm:p-10">
          {content.loaded.length === 0 && <p className="text-body text-foreground-tertiary">Choose something to see it in this theme.</p>}
          {content.loaded.map(({slug, name, loaded}) => <section key={slug} data-specimen={slug} aria-label={name} className="flex min-w-0 flex-col gap-4">
            {content.loaded.length > 1 && <SectionHeading title={name} size="sm" />}
            {'problem' in loaded ? <p data-problem className="text-body text-foreground-tertiary">{loaded.problem}</p>
              : loaded.pieces.map(piece => <div key={piece.name} className="grid min-w-0 grid-cols-1 gap-2">
                {loaded.pieces.length > 1 && <SectionHeading title={piece.name} level={3} size="sm" />}
                <PreviewStage><PreviewBoundary fallback={<span data-problem>This preview could not be drawn.</span>}>{piece.render()}</PreviewBoundary></PreviewStage>
              </div>)}
          </section>)}
        </div>}
    </KitProvider></div></KitThemeScope>
    <StageMarks view={view} content={content.key} tell={tell} />
  </div>;
}
