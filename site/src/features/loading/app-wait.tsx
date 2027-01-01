'use client';

import {useEffect, useRef, useState} from 'react';
import {Button, Spinner} from '@revido/kit';
import {useGivesFocusTo} from './keep-place';

/** Longer than an app needs on a slow phone. After that it is fair to say that something is wrong. */
const PATIENCE = 20_000;

/**
 * Behind the frame of an app while the app is on its way. The words are for screen readers; the sign is for everybody
 * else. A frame that does not load tells nobody, so after a while this says it, in front of the frame.
 */
export function AppWait({isDrawn, attempt, onRetry}: {isDrawn: boolean; /** Goes up by one with every new start. */ attempt: number; /** Starts the frame again. */ onRetry: () => void}) {
  const [late, setLate] = useState(-1);
  const [again, setAgain] = useState(-1);
  const isLate = !isDrawn && late === attempt;
  const isTrying = !isDrawn && !isLate && again === attempt;
  useEffect(() => {
    if (isDrawn) return;
    const timer = setTimeout(() => setLate(attempt), PATIENCE);
    return () => clearTimeout(timer);
  }, [isDrawn, attempt]);
  return <div className="app-wait" data-late={isLate || isTrying || undefined}>
    {isDrawn || isLate || isTrying ? null : <Spinner size="lg" label="" />}
    <p role="status" className={isLate || isTrying ? undefined : 'sr-only'}>{isDrawn ? 'The app is ready' : isLate ? 'The app did not load. Check your connection and try again.' : isTrying ? 'Loading again…' : 'Loading the app'}</p>
    {(isLate || isTrying) && <Again isTrying={isTrying} onPress={() => {setAgain(attempt + 1); onRetry();}} />}
  </div>;
}

function Again({isTrying, onPress}: {isTrying: boolean; onPress: () => void}) {
  const box = useRef<HTMLDivElement>(null);
  useGivesFocusTo(box, element => [element.closest('.app-wait')?.parentElement]);
  return <div ref={box}><Button variant="outline" pending={isTrying} onPress={onPress}>Try again</Button></div>;
}
