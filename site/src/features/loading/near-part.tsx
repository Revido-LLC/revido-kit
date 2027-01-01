'use client';

import {createContext, createElement, lazy, startTransition, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode, type RefObject} from 'react';
import {atRest} from './at-rest';

const never = () => () => undefined;

const CONTROL = 'button,input,select,textarea,a[href],label,[role],[tabindex]';
/** The same kind of element with the same name. The live part can have an element more or less around it. */
const alike = (root: Element, tag: string, name: string) => [...root.querySelectorAll<HTMLElement>(tag)].filter(element => nameOf(element) === name);
const nameOf = (element: Element) => element.getAttribute('aria-label') ?? element.textContent;

/** A control, in a way that finds it again in another drawing of the same part. */
interface Place {tag: string; name: string; index: number; /** The same by its number among all elements, for a control whose name has changed meanwhile. */ order: number}
function placeOf(target: Element, root: Element): Place {
  const control = target.closest(CONTROL);
  const element = control && root.contains(control) ? control : target;
  const [tag, name] = [element.localName, nameOf(element)];
  return {tag, name, index: alike(root, tag, name).indexOf(element as HTMLElement), order: [...root.querySelectorAll(tag)].indexOf(element)};
}
const exactlyAt = (root: Element, {tag, name, index}: Place): HTMLElement | undefined => alike(root, tag, name)[index];
const elementAt = (root: Element, place: Place): HTMLElement | undefined => exactlyAt(root, place) ?? root.querySelectorAll<HTMLElement>(place.tag)[place.order];

/** A table measures its room first and draws its rows after that, so a control can arrive later than the part it is in. */
const PATIENCE = 1000;
function whenThere(root: Element, place: Place, then: (element: HTMLElement | undefined) => void) {
  const since = performance.now();
  const look = () => {
    const element = exactlyAt(root, place);
    if (element) then(element);
    else if (!root.isConnected) then(undefined);
    else if (performance.now() - since > PATIENCE) then(elementAt(root, place));
    else requestAnimationFrame(look);
  };
  look();
}

/** A press, or with `value` what somebody typed. */
interface Act {place: Place; value?: string}

/** As if a person typed it: React hears of a value only when it is set behind its back and then told. */
function type(field: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const kind = field instanceof HTMLInputElement ? HTMLInputElement : HTMLTextAreaElement;
  Object.getOwnPropertyDescriptor(kind.prototype, 'value')!.set!.call(field, value);
  field.dispatchEvent(new Event('input', {bubbles: true}));
}

/**
 * Somebody can use something that is drawn but not yet live. `listen` notes it and asks for the code. When the live part
 * takes the same place, `handOverFocus` moves the focus in the same moment, so no key press falls in between, and `handOver`
 * does the rest there: every press and every text, in the same order.
 */
function useHandOver(box: RefObject<HTMLElement | null>) {
  const acts = useRef<Act[]>([]);
  const focused = useRef<Place | null>(null);
  /** A press that has begun and not ended. */
  const held = useRef<Place | null>(null);
  const listen = useCallback((bring: () => void) => {
    const element = box.current;
    if (!element) return () => undefined;
    const press = ({target}: Event) => {
      // A link works without any script.
      if (!(target instanceof Element) || target.closest('a[href]')) return;
      // The browser presses the field of a label itself, which comes here too.
      const field = target.closest('label')?.control;
      if (field && !field.contains(target)) return;
      acts.current.push({place: placeOf(target, element)});
      bring();
    };
    const write = ({target}: Event) => {
      if (!(target instanceof HTMLTextAreaElement) && !(target instanceof HTMLInputElement && !/^(checkbox|radio|file)$/.test(target.type))) return;
      const place = placeOf(target, element);
      const last = acts.current.at(-1);
      if (last?.value !== undefined && last.place.order === place.order && last.place.tag === place.tag) last.value = target.value;
      else acts.current.push({place, value: target.value});
      bring();
    };
    const focus = ({target}: Event) => {
      if (!(target instanceof Element)) return;
      focused.current = placeOf(target, element);
      bring();
    };
    const leave = ({target, relatedTarget}: FocusEvent) => {
      if (relatedTarget instanceof Node && element.contains(relatedTarget)) return;
      // The browser says the same when the drawn part is taken away, and that is no reason to forget the focus.
      queueMicrotask(() => {if ((target as Node).isConnected) focused.current = null;});
    };
    const hold = ({target}: Event) => {if (target instanceof Element && !target.closest('a[href]')) held.current = placeOf(target, element);};
    const release = () => {held.current = null;};
    if (document.activeElement && element.contains(document.activeElement)) {
      focused.current = placeOf(document.activeElement, element);
      bring();
    }
    const listeners = [['click', press], ['input', write], ['focusin', focus], ['focusout', leave], ['pointerdown', hold]] as [string, EventListener][];
    for (const [name, listener] of listeners) element.addEventListener(name, listener);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      for (const [name, listener] of listeners) element.removeEventListener(name, listener);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, [box]);
  const handOverFocus = useCallback(() => {
    const element = box.current;
    const place = focused.current;
    focused.current = null;
    if (!element || !place) return;
    whenThere(element, place, target => {
      // Somebody who went on meanwhile is not called back.
      if (!document.activeElement || document.activeElement === document.body) target?.focus({preventScroll: true});
    });
  }, [box]);
  const handOver = useCallback(() => {
    const element = box.current;
    if (!element) return;
    const act = ({value}: Act, target: HTMLElement | undefined) => {
      if (value === undefined) target?.click();
      else if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) type(target, value);
      // What one act changed is on the page before the next one. It can have changed the name of the control too.
      if (acts.current.length > 0) setTimeout(() => {
        const next = acts.current.shift();
        if (next) act(next, elementAt(element, next.place));
      });
    };
    const first = acts.current.shift();
    if (first) whenThere(element, first.place, target => act(first, target));
    // The browser makes no click of a press that began on an element that is gone by now.
    const begun = held.current;
    held.current = null;
    if (!begun) return;
    const end = ({type: how, clientX, clientY}: PointerEvent) => {
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      const target = elementAt(element, begun);
      if (how === 'pointerup' && target?.contains(document.elementFromPoint(clientX, clientY))) target.click();
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }, [box]);
  return {listen, handOverFocus, handOver};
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
  const {listen, handOverFocus, handOver} = useHandOver(box);
  useEffect(() => {
    if (isLive) return;
    const stopListening = listen(() => setLive(true));
    const leaveQueue = queueTurn(() => startTransition(() => setLive(true)));
    return () => {stopListening(); leaveQueue();};
  }, [isLive, listen]);
  useLayoutEffect(() => {
    if (!isLive) return;
    handOverFocus();
    handOver();
  }, [isLive, handOverFocus, handOver]);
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
    const {listen, handOverFocus, handOver} = useHandOver(box);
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
    useLayoutEffect(() => {if (isLive) handOverFocus();}, [isLive, handOverFocus]);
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
