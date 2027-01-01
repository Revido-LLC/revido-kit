'use client';
import {useLayoutEffect, useRef, useState, type ReactNode} from 'react';
import {Button, KitProvider} from '@revido/kit';
import {PreviewBoundary} from './preview-boundary';
import {PreviewStage} from './preview-stage';
import {useScrollRegion} from './scroll-region';
import {useHeadingLevels} from './use-heading-levels';

/** The playground renders through a component of its own, so the hooks inside it keep their place when values change. */
function Render({children}: {children: () => ReactNode}) {
  return children();
}

/** One thing up to this size on a large stage is shown larger. */
const SMALL = {width: 300, height: 72};

/** Overlays take their direction from the locale, not from `dir`. This one reads right to left and keeps English words, dates and numbers. */
const RTL_ENGLISH = 'en-Arab';

/**
 * Where something live stands. Wide content scrolls inside it. While the code loads it shows a quiet note on a stage of
 * its own, and a preview that opens a dialog or takes the focus by itself waits for a click.
 */
export function LiveExample({label, render, loading, onDemand = false, isLarge = false, isRtl = false, under, onRetry}: {label: string; render?: (() => ReactNode) | null; loading: boolean; onDemand?: boolean; isLarge?: boolean; isRtl?: boolean; /** The level of the heading it belongs to. */ under: number; /** Given when its code did not load. */ onRetry?: () => void}) {
  const [started, setStarted] = useState(!onDemand);
  const region = useScrollRegion<HTMLDivElement>(label);
  const stage = useRef<HTMLDivElement>(null);
  useHeadingLevels(stage, under, loading || Boolean(onRetry));
  const isDrawn = !loading && started && Boolean(render);
  // Measured once, so the stage does not jump while its props change.
  useLayoutEffect(() => {
    const element = stage.current;
    if (isLarge && isDrawn && element && element.offsetWidth <= SMALL.width && element.offsetHeight <= SMALL.height) element.dataset.small = '';
  }, [isLarge, isDrawn]);
  const note = (text: string) => <p className="stage-note">{text}</p>;
  return <div {...region} className="example-canvas">
    <PreviewStage ref={stage} key={loading || onRetry ? 'note' : 'render'}>
      {onRetry ? <div className="stage-start" role="status">{note('This preview could not be loaded.')}<Button variant="outline" onPress={onRetry}>Try again</Button></div>
        : loading ? note('Loading preview…')
        : !render ? note('This one has no live preview. Its code is below.')
        : !started ? <div className="stage-start">{note('This example opens or takes the focus as soon as it runs.')}<Button variant="outline" onPress={() => setStarted(true)}>Show live preview</Button></div>
        : <KitProvider locale={isRtl ? RTL_ENGLISH : undefined}><PreviewBoundary fallback={note('This preview could not be drawn with these values.')}><Render>{render}</Render></PreviewBoundary></KitProvider>}
    </PreviewStage>
  </div>;
}
