'use client';

import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {Button, Icon, SegmentedControl, Select} from '@revido/kit';
import {Expand, Monitor, RotateCcw, Smartphone} from 'lucide-react';
import {AppWait} from '../loading/app-wait';
import {appPath, type AppView, type FromApp, type ToApp} from './app-view';
import type {Look} from './looks';
import {SHOWCASE} from './showcase';
import type {WorkflowSlug} from './workflow-examples';
import styles from '../../app/examples/examples.module.css';

const SIZES = [
  {value: 'desktop' as const, label: 'Desktop', leading: {kind: 'icon' as const, icon: <Icon as={Monitor} tone="inherit" />}},
  {value: 'phone' as const, label: 'Phone', leading: {kind: 'icon' as const, icon: <Icon as={Smartphone} tone="inherit" />}},
];
const STATES = [{id: 'ready', label: 'With data'}, {id: 'loading', label: 'Loading'}, {id: 'empty', label: 'Empty'}, {id: 'error', label: 'Error'}];

/** The app in a frame of its own, so it meets the width it is shown at, like in a real window. */
export function ExampleStage({slug, title, dark}: {slug: WorkflowSlug; title: string; /** The app's own look is dark already. */ dark: boolean}) {
  const {poster, phone, facts} = SHOWCASE[slug];
  const [view, setView] = useState<AppView>({look: 'own', status: 'ready'});
  const [size, setSize] = useState<'desktop' | 'phone'>(phone ? 'phone' : 'desktop');
  const [run, setRun] = useState(0);
  const [drawnRun, setDrawnRun] = useState(-1);
  const frame = useRef<HTMLIFrameElement>(null);

  // The frame keeps its page, so what people did in the app stays when they switch the theme.
  const latest = useRef(view);
  useEffect(() => {
    latest.current = view;
    const message: ToApp = {example: 'view', view};
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  }, [view]);
  useEffect(() => {
    const receive = ({data, origin, source}: MessageEvent<FromApp>) => {
      if (origin !== window.location.origin || source !== frame.current?.contentWindow) return;
      if (data?.example === 'loaded') frame.current!.contentWindow!.postMessage({example: 'view', view: latest.current} satisfies ToApp, window.location.origin);
      if (data?.example === 'drawn') setDrawnRun(run);
      if (data?.example === 'status') setView(now => ({...now, status: data.status}));
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [run]);
  return <section aria-label={`${title}, a working app`} className={styles.demo}>
    <div className={styles.controls}>
      <SegmentedControl aria-label="Theme" size="lg" value={view.look} onChange={look => setView(now => ({...now, look: look as Look}))} options={[{value: 'own', label: 'Own theme'}, {value: 'kit', label: 'Kit default'}, {value: 'other', label: dark ? 'Light' : 'Dark'}]} />
      <div className={styles.controlsEnd}>
        <span className={styles.onlyWide}><SegmentedControl aria-label="Size" size="lg" value={size} onChange={setSize} options={SIZES} /></span>
        <Select size="lg" aria-label="State of the data" items={STATES} selectedKey={view.status} onSelectionChange={status => setView(now => ({...now, status: status as AppView['status']}))} />
        <Button size="icon-lg" variant="outline" aria-label="Start over" onPress={() => {setRun(run + 1); setView(now => ({...now, status: 'ready'}));}}><Icon as={RotateCcw} /></Button>
        <Button size="lg" variant="outline" href={appPath(slug, view)} target="_blank" reloadDocument><Icon as={Expand} />Full screen</Button>
      </div>
    </div>
    <div className={styles.demoStage} data-size={size} style={{'--stage': `var(--poster-${poster})`, '--stage-ink': `var(--poster-${poster}-ink)`} as CSSProperties}>
      <div className={size === 'phone' ? styles.phone : styles.window}><AppWait isDrawn={drawnRun === run} attempt={run} onRetry={() => setRun(run + 1)} /><iframe key={run} ref={frame} src={appPath(slug)} title={`${title} app`} /></div>
      <p>{view.look === 'own' ? facts.join(', ') : view.look === 'kit' ? 'The Kit without a theme' : `The same theme in ${dark ? 'light' : 'dark'}`}</p>
    </div>
  </section>;
}
