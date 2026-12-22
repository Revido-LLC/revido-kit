'use client';
import {useEffect, useLayoutEffect, useRef, useState, type ReactNode} from 'react';
import {KitProvider} from '@revido/kit';
import {loadPreview} from '../examples/load-preview';
import {PreviewBoundary} from './preview-boundary';
import {PreviewStage} from './preview-stage';
import {RegistryText} from './registry-text';
import {actsOnMountPreview, type PreviewPolicy} from './preview-policy';
import {useInView} from './use-in-view';

type ThumbnailState = 'pending' | 'ready' | 'static' | 'failed';

/**
 * The component's real preview, scaled down inside a clipped box. It mounts only once the card is near the
 * viewport, is inert and hidden from assistive tech (the card's link carries the name), and never throws.
 * The box clips and contains fixed-position children, so an overlay-like preview cannot cover the page.
 */
export function ComponentThumbnail({slug, fallback, maxScale = .9, previewPolicy}: {slug: string; fallback?: string; maxScale?: number; previewPolicy?: PreviewPolicy}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const [state, setState] = useState<ThumbnailState>(actsOnMountPreview(slug, previewPolicy) ? 'static' : 'pending');
  const [preview, setPreview] = useState<ReactNode>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const frame = stage?.closest<HTMLElement>('[data-thumbnail]');
    if (!stage || !frame) return;
    // Fit the natural preview with its padding before the transform is applied.
    const fit = () => {
      const scale = Math.min(maxScale, frame.clientWidth / stage.offsetWidth, frame.clientHeight / stage.offsetHeight);
      stage.style.setProperty('--thumbnail-scale', String(scale));
    };
    fit();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [state, maxScale]);

  useEffect(() => {
    if (!inView || actsOnMountPreview(slug, previewPolicy)) return;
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
  }, [inView, slug, previewPolicy]);

  const summary = fallback ? <RegistryText links={false}>{fallback}</RegistryText> : null;
  return (
    <div ref={ref} data-thumbnail={state} className="thumbnail site-grid" aria-hidden="true" inert>
      {state === 'ready'
        ? <KitProvider><PreviewBoundary fallback={<span className="thumbnail-fallback">{summary}</span>} onError={() => setState('failed')}><div ref={stageRef} className="thumbnail-stage"><PreviewStage>{preview}</PreviewStage></div></PreviewBoundary></KitProvider>
        : <span className="thumbnail-fallback">{state === 'pending' ? null : summary}</span>}
    </div>
  );
}
