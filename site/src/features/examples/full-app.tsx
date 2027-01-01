'use client';

import '../playground/font-files';
import {useCallback, useEffect, useState, useSyncExternalStore} from 'react';
import {KitProvider, KitThemeScope} from '@revido/kit';
import {LoadBoundary} from '../loading/load-boundary';
import {readView, type AppView, type FromApp, type ToApp} from './app-view';
import {themeOf} from './looks';
import {WorkflowDemo} from './workflow-demo';
import type {WorkflowSlug} from './workflow-examples';
import styles from '../../app/examples/examples.module.css';

const tell = (message: FromApp) => {if (window.parent !== window) window.parent.postMessage(message, window.location.origin);};
const never = () => () => {};

/** The app alone in the window. The example page shows this page in a frame, so the app reacts to the width of the frame. */
export function FullApp({slug, title}: {slug: WorkflowSlug; title: string}) {
  const search = useSyncExternalStore(never, () => window.location.search, () => '');
  const [told, setTold] = useState<AppView | null>(null);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const {look, status} = told ?? readView(search);

  useEffect(() => {
    const receive = ({data, origin, source}: MessageEvent<ToApp>) => {
      if (origin === window.location.origin && source === window.parent && data?.example === 'view') setTold(data.view);
    };
    window.addEventListener('message', receive);
    tell({example: 'loaded'});
    return () => window.removeEventListener('message', receive);
  }, []);

  // The page around the frame may have started to listen later than this was ready.
  useEffect(() => {if (ready) tell({example: 'drawn'});}, [ready, told]);

  // Trying again always works in a sample: first it loads, then the data is there.
  function retry() {
    const show = (next: AppView['status']) => {tell({example: 'status', status: next}); setTold(view => ({look: view?.look ?? look, status: next}));};
    show('loading');
    setTimeout(() => show('ready'), 900);
  }

  return <main aria-label={title} id="main-content" tabIndex={-1} className={styles.fullApp} data-example-app={slug} data-look={look} data-state={status} data-ready={ready}>
    <KitThemeScope theme={themeOf(slug, look)}><KitProvider><LoadBoundary><WorkflowDemo workflow={slug} status={status} onRetry={retry} onReady={onReady} /></LoadBoundary></KitProvider></KitThemeScope>
  </main>;
}
