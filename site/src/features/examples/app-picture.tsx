'use client';

import '../playground/font-files';
import {useCallback, useRef, useState, type CSSProperties} from 'react';
import {KitProvider, KitThemeScope} from '@revido/kit';
import {PreviewBoundary} from '../catalog/preview-boundary';
import {useInView} from '../catalog/use-in-view';
import {themeOf} from './looks';
import {WorkflowDemo} from './workflow-demo';
import type {WorkflowSlug} from './workflow-examples';
import styles from '../../app/examples/examples.module.css';

/**
 * The real screen of an app as a picture: the live components in their own theme, made smaller, and out of reach for
 * mouse, keyboard and screen readers. It is drawn when the reader comes near.
 */
export function AppPicture({slug, phone = false, wide = 1280}: {slug: WorkflowSlug; phone?: boolean; /** The width the app is drawn at, when the window is no phone. */ wide?: number}) {
  const [inView, near] = useInView<HTMLDivElement>({rootMargin: '600px'});
  const observer = useRef<ResizeObserver | null>(null);
  const [size, setSize] = useState<{width: number; height: number; scale: number} | null>(null);
  const box = useCallback((element: HTMLDivElement | null) => {
    inView(element);
    observer.current?.disconnect();
    if (!element) return;
    const measure = () => {
      // Apps follow the width of the window, so on a phone the picture shows their phone layout.
      const width = phone || window.innerWidth < 768 ? 390 : wide;
      const scale = element.clientWidth / width;
      if (scale > 0) setSize({width, height: Math.ceil(element.clientHeight / scale), scale});
    };
    observer.current = new ResizeObserver(measure);
    observer.current.observe(element);
  }, [inView, phone, wide]);

  return <div ref={box} className={styles.picture} aria-hidden inert data-picture={slug}>
    {near && size && <div className={styles.pictureApp} style={{'--w': `${size.width}px`, '--h': `${size.height}px`, '--scale': size.scale} as CSSProperties}>
      <KitThemeScope theme={themeOf(slug)}><KitProvider><PreviewBoundary fallback={null}><WorkflowDemo workflow={slug} /></PreviewBoundary></KitProvider></KitThemeScope>
    </div>}
  </div>;
}
