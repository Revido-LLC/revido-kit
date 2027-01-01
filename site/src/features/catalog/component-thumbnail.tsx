'use client';
import {createElement, startTransition, useEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {KitProvider} from '@revido/kit';
import {loadPreview} from '../examples/load-preview';
import type {JobId} from './component-jobs';
import {useGalleryFit} from './gallery-fit';
import {FILL, type Tile} from './gallery-layout';
import {PreviewBoundary} from './preview-boundary';
import {PreviewStage} from './preview-stage';
import {actsOnMountPreview, type PreviewPolicy} from './preview-policy';
import {RegistryText} from './registry-text';
import {loadShowcase} from './showcase';
import {waitForTurn} from './tile-queue';

type ThumbnailState = 'pending' | 'ready' | 'static' | 'failed';
interface Props extends Pick<Tile, 'width' | 'crop' | 'poster'> {
  slug: string;
  job?: JobId;
  /** The words shown when there is nothing to draw. */
  fallback?: string;
  previewPolicy?: PreviewPolicy;
}

/** The gallery's own picture first, then the Kit's example. Null means the component has nothing to draw. */
async function loadPicture(slug: string, job: JobId | undefined, previewPolicy: PreviewPolicy | undefined): Promise<ReactNode> {
  const show = job ? await loadShowcase(job, slug) : null;
  if (show) return createElement(show);
  if (actsOnMountPreview(slug, previewPolicy)) return null;
  const module = await loadPreview(slug);
  return module && typeof module.meta.preview === 'function' ? module.meta.preview() : null;
}

/**
 * The real component at its real size; the small tiles of a phone show a part of a big one (gallery-fit.ts). It mounts when its turn comes,
 * the tiles near the screen first, is inert and hidden from assistive tech (the tile's link carries the name), and never
 * throws. The box has its height from the start and contains fixed-position children, so nothing moves when a preview
 * arrives and none can cover the page.
 */
export function ComponentThumbnail({slug, job, fallback, previewPolicy, width, crop, poster}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const isDrawn = useRef<(() => void) | null>(null);
  const fit = useGalleryFit();
  const [state, setState] = useState<ThumbnailState>('pending');
  const [picture, setPicture] = useState<ReactNode>(null);
  /** Counts, because the next picture can leave the state as it was. The queue waits for each one. */
  const [drawings, setDrawings] = useState(0);

  useEffect(() => {
    const leave = waitForTurn(box.current!, {
      load: () => loadPicture(slug, job, previewPolicy),
      draw: next => new Promise(resolve => {
        isDrawn.current = resolve;
        startTransition(() => { setPicture(next); setState(next === null ? 'static' : 'ready'); setDrawings(count => count + 1); });
      }),
      fail: () => setState('failed'),
    });
    return () => { leave(); isDrawn.current?.(); };
  }, [slug, job, previewPolicy]);
  useEffect(() => { if (drawings > 0) isDrawn.current?.(); }, [drawings]);

  const words = fallback ? <span className="gallery-words"><RegistryText links={false}>{fallback}</RegistryText></span> : null;
  return <div
    ref={box}
    className="gallery-stage"
    data-thumbnail={state}
    data-crop={crop || undefined}
    data-poster={poster}
    data-width={width}
    data-fill={width === FILL || undefined}
    style={width ? {'--preview-width': `${width}px`} as CSSProperties : undefined}
    aria-hidden="true"
    inert
  >
    {state === 'ready'
      ? <KitProvider><PreviewBoundary fallback={words} onError={() => setState('failed')}><div ref={fit} className="gallery-picture"><PreviewStage>{picture}</PreviewStage></div></PreviewBoundary></KitProvider>
      : state === 'pending' ? null : words}
  </div>;
}
