'use client';
import {useEffect, useState, type ReactNode} from 'react';
import {KitProvider} from '@revido-llc/kit';
import {loadPreview} from '../examples/load-preview';
import {useInView} from './use-in-view';

/** Slugs whose real preview misbehaves as a card thumbnail (for example a modal); they show their description instead. */
export const STATIC_THUMBNAILS: ReadonlySet<string> = new Set([
  // Its preview renders an already-open file-preview modal that portals to <body> and locks page scroll.
  'attachment-preview',
]);

type ThumbnailState = 'pending' | 'ready' | 'static' | 'failed';

/**
 * The component's real preview, scaled down inside a clipped box. It mounts only once the card is near the
 * viewport, is inert and hidden from assistive tech (the card's link carries the name), and never throws.
 * The box clips and contains fixed-position children, so an overlay-like preview cannot cover the page.
 */
export function ComponentThumbnail({slug, fallback}: {slug: string; fallback?: string}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const [state, setState] = useState<ThumbnailState>(STATIC_THUMBNAILS.has(slug) ? 'static' : 'pending');
  const [preview, setPreview] = useState<ReactNode>(null);

  useEffect(() => {
    if (!inView || STATIC_THUMBNAILS.has(slug)) return;
    let active = true;
    loadPreview(slug)
      .then(module => {
        if (!active) return;
        if (module && typeof module.meta.preview === 'function') {
          setPreview(module.meta.preview());
          setState('ready');
        } else setState('static');
      })
      .catch(() => { if (active) setState('failed'); });
    return () => { active = false; };
  }, [inView, slug]);

  return (
    <div ref={ref} data-thumbnail={state} className="thumbnail" aria-hidden="true" inert>
      {state === 'ready'
        ? <KitProvider><div className="thumbnail-stage">{preview}</div></KitProvider>
        : <span className="thumbnail-fallback">{state === 'pending' ? '' : fallback}</span>}
    </div>
  );
}
