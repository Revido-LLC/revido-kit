'use client';

import {createContext, createElement, lazy, startTransition, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode, type RefObject} from 'react';
import {atRest} from './at-rest';

const never = () => () => undefined;

/** Where an element is inside `root`, as the number of each ancestor among its siblings. */
function pathTo(element: Element, root: Element): number[] {
  const path: number[] = [];
  for (let at = element; at !== root && at.parentElement; at = at.parentElement) path.unshift([...at.parentElement.children].indexOf(at));
  return path;
}
const elementAt = (root: Element, path: readonly number[]) => path.reduce<Element | undefined>((at, index) => at?.children[index], root);

interface Waiting {path: number[]; kind: 'press' | 'focus'}

/**
 * Somebody can press or focus something that is drawn but not yet live. `listen` notes it and asks for the code;
 * `handOver`, called when the live part has taken the same place, does it there.
 */
function useHandOver(box: RefObject<HTMLElement | null>) {
  const waiting = useRef<Waiting | null>(null);
  const listen = useCallback((bring: () => void) => {
    const element = box.current;
    if (!element) return () => undefined;
    const keep = (kind: Waiting['kind']) => (event: Event) => {
      const target = event.target instanceof Element ? event.target : null;
      // A link works without any script.
      if (!target || (kind === 'press' && target.closest('a[href]'))) return;
      if (kind === 'press' || waiting.current?.kind !== 'press') waiting.current = {path: pathTo(target, element), kind};
      bring();
    };
    const press = keep('press');
    const focus = keep('focus');
    const leave = ({relatedTarget}: FocusEvent) => {
      if (waiting.current?.kind === 'focus' && !(relatedTarget instanceof Node && element.contains(relatedTarget))) waiting.current = null;
    };
    if (waiting.current?.kind !== 'press' && document.activeElement && element.contains(document.activeElement)) waiting.current = {path: pathTo(document.activeElement, element), kind: 'focus'};
    element.addEventListener('click', press);
    element.addEventListener('focusin', focus);
    element.addEventListener('focusout', leave);
    return () => {
      element.removeEventListener('click', press);
      element.removeEventListener('focusin', focus);
      element.removeEventListener('focusout', leave);
    };
  }, [box]);
  const handOver = useCallback(() => {
    if (!box.current || !waiting.current) return;
    const {path, kind} = waiting.current;
    waiting.current = null;
    const target = elementAt(box.current, path);
    target?.closest<HTMLElement>('button,input,select,textarea,[tabindex],[role]')?.focus({preventScroll: true});
    if (kind === 'press' && target instanceof HTMLElement) target.click();
  }, [box]);
  return {listen, handOver};
}

/** What the server drew for each `Turn` inside a near part, so it can stay on screen until the turn comes. */
const Drawings = createContext<ReadonlyMap<string, string> | null>(null);

// One part at a time, and only when the browser has a moment.
const turns: (() => void)[] = [];
let isRunning = false;
function nextTurn() {
  const turn = turns.shift();
  isRunning = Boolean(turn);
  if (!turn) return;
  const then = () => {turn(); nextTurn();};
  if (typeof requestIdleCallback === 'undefined') setTimeout(then, 60);
  else requestIdleCallback(then, {timeout: 500});
}
function queueTurn(turn: () => void) {
  turns.push(turn);
  if (!isRunning) nextTurn();
  return () => {
    const index = turns.indexOf(turn);
    if (index >= 0) turns.splice(index, 1);
  };
}

/** One of many pieces of a near part. They go live one after the other, so that no step holds up the page. */
export function Turn({name, className, children}: {/** Unique inside the near part. */ name: string; className?: string; children: ReactNode}) {
  const box = useRef<HTMLDivElement>(null);
  const drawing = useContext(Drawings)?.get(name);
  const [isLive, setLive] = useState(drawing === undefined);
  const {listen, handOver} = useHandOver(box);
  useEffect(() => {
    if (isLive) return;
    const stopListening = listen(() => setLive(true));
    const leaveQueue = queueTurn(() => startTransition(() => setLive(true)));
    return () => {stopListening(); leaveQueue();};
  }, [isLive, listen]);
  useLayoutEffect(() => {if (isLive) handOver();}, [isLive, handOver]);
  return isLive
    ? <div key="live" ref={box} className={className} data-turn={name}>{children}</div>
    : <div key="drawn" ref={box} className={className} data-turn={name} dangerouslySetInnerHTML={{__html: drawing!}} />;
}

/**
 * A large part of a page below the first screen. The server draws it, so it is in the page for everybody from the start;
 * its code arrives when the reader comes near it, or when the page is at rest. Until then React leaves the drawn part
 * alone. Somebody who presses or focuses something in it before that loses nothing: it happens once the code is there.
 *
 * `onServer` gives the component itself, behind `typeof window === 'undefined'`, which keeps it out of the page's script.
 * The page has to import the part's stylesheets, because the browser does not know about the part yet.
 *
 * After a click on a link nothing is drawn. Then the part leaves a room and fills it, or with `isFirst`, for a part on the
 * first screen, the click keeps the old page until the part is there.
 */
export function nearPart<Props extends object>(load: () => Promise<ComponentType<Props>>, onServer: () => ComponentType<Props> | null, {isFirst = false}: {isFirst?: boolean} = {}) {
  let loading: Promise<ComponentType<Props>> | undefined;
  const get = () => loading ??= load().catch(error => {loading = undefined; throw error;});
  const Awaited = lazy(() => get().then(part => ({default: part}))) as unknown as ComponentType<Props>;
  const Drawn = onServer();

  return function NearPart({className, ...given}: Props & {/** Of the box around the part. */ className?: string}) {
    const props = given as unknown as Props;
    const box = useRef<HTMLDivElement>(null);
    // True only while React takes over the server's page; after a click on a link there is nothing drawn yet.
    const isTakingOver = useSyncExternalStore(never, () => false, () => true);
    const [isDrawn] = useState(isTakingOver);
    const [part, setPart] = useState<{Part: ComponentType<Props>; drawings: ReadonlyMap<string, string>} | null>(null);
    const {listen, handOver} = useHandOver(box);
    const isLive = part !== null;

    useEffect(() => {
      const element = box.current;
      if (isLive || !element || (isFirst && !isDrawn)) return;
      let isOn = true;
      const bring = () => void get().then(Part => {
        if (!isOn) return;
        isOn = false;
        const drawings = new Map([...element.querySelectorAll<HTMLElement>('[data-turn]')].map(turn => [turn.dataset.turn!, turn.innerHTML]));
        // In steps, so a large part never holds up the scrolling that asked for it.
        startTransition(() => setPart({Part, drawings}));
      }, () => undefined);
      const stopListening = listen(bring);
      const watch = new IntersectionObserver(entries => {if (entries.some(entry => entry.isIntersecting)) bring();}, {rootMargin: '800px 0px'});
      if (isDrawn) watch.observe(element);
      else bring();
      const stop = atRest(bring);
      return () => {
        isOn = false;
        stop();
        watch.disconnect();
        stopListening();
      };
    }, [isLive, isDrawn, listen]);
    // After the effects of the turns inside, which pass it on to the piece it was meant for.
    useEffect(() => {if (isLive) handOver();}, [isLive, handOver]);

    if (Drawn) return <div className={className}><Drawn {...props} /></div>;
    if (isFirst && !isDrawn) return <div className={className}>{createElement(Awaited, props)}</div>;
    if (part) return <div key="live" ref={box} className={className}><Drawings value={part.drawings}><part.Part {...props} /></Drawings></div>;
    return isDrawn
      ? <div key="drawn" ref={box} className={className} suppressHydrationWarning dangerouslySetInnerHTML={{__html: ''}} />
      : <div key="empty" ref={box} className={className} style={{minBlockSize: '100vh'}} />;
  };
}
