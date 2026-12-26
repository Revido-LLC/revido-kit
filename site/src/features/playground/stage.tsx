'use client';

import './font-files';
import {useEffect, useMemo, useRef, useState} from 'react';
import {KitProvider, KitThemeScope} from '@revido/kit';
import {createKitThemeSnapshot} from '@revido/kit/tokens';
import {PreviewBoundary} from '../catalog/preview-boundary';
import {PreviewStage} from '../catalog/preview-stage';
import {themeFromLook} from './model';
import {loadPieces, screenOf, type Loaded} from './specimen';
import {contentKey, type EditorMessage, type StageMessage, type StageView} from './stage-protocol';
import {StageMarks} from './stage-marks';

const tell = (message: StageMessage) => window.parent.postMessage(message, window.location.origin);

export interface StageEntry {slug: string; name: string; parent?: string}

/** The page inside the editor's frame: a screen or some components in one theme, at the frame's own window size. */
export function Stage({entries}: {entries: readonly StageEntry[]}) {
  const [view, setView] = useState<StageView | null>(null);
  const [content, setContent] = useState<{key: string; loaded: readonly (StageEntry & {loaded: Loaded})[]} | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const names = useMemo(() => new Map(entries.map(entry => [entry.slug, entry])), [entries]);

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

  const drawn = content?.key ?? null;
  useEffect(() => { if (drawn) tell({kit: 'settled', key: drawn}); }, [drawn]);

  const look = view?.look;
  const mode = view?.mode;
  const theme = useMemo(() => look && mode && createKitThemeSnapshot(themeFromLook(look), mode), [look, mode]);
  if (!view || !theme || !content) return <div data-playground="stage" />;

  const only = content.loaded.length === 1 ? content.loaded[0]! : undefined;
  const wholeScreen = only && screenOf(only.slug) && 'pieces' in only.loaded ? only.loaded.pieces[0] : undefined;
  return <div ref={root} data-playground="stage" data-look={`theme-${view.mode}`} data-editing={view.editing || undefined}>
    <KitThemeScope theme={theme}><div data-slot="stage-page" className="min-h-dvh bg-background text-body text-foreground [--screen-height:100dvh]"><KitProvider>
      {wholeScreen
        ? <PreviewBoundary fallback={<span data-problem>This screen could not be drawn.</span>}>{wholeScreen.render()}</PreviewBoundary>
        : <div className="flex flex-col gap-10 p-6 sm:p-10">
          {content.loaded.length === 0 && <p className="text-body text-foreground-tertiary">Choose something to see it in this theme.</p>}
          {content.loaded.map(({slug, name, loaded}) => <section key={slug} data-specimen={slug} aria-label={name} className="flex min-w-0 flex-col gap-4">
            {content.loaded.length > 1 && <h2 className="text-xs font-medium text-foreground-tertiary">{name}</h2>}
            {'problem' in loaded ? <p data-problem className="text-body text-foreground-tertiary">{loaded.problem}</p>
              : loaded.pieces.map(piece => <div key={piece.name} className="flex min-w-0 flex-col gap-2">
                {loaded.pieces.length > 1 && <h3 className="text-xs text-foreground-tertiary">{piece.name}</h3>}
                <PreviewStage><PreviewBoundary fallback={<span data-problem>This preview could not be drawn.</span>}>{piece.render()}</PreviewBoundary></PreviewStage>
              </div>)}
          </section>)}
        </div>}
    </KitProvider></div></KitThemeScope>
    <StageMarks view={view} content={content.key} tell={tell} />
  </div>;
}
