'use client';

import {useEffect, useRef, useState} from 'react';
import {undoOrRedo, type StageMessage, type StageView} from './stage-protocol';
import {Tracer, elementAt, isSeen, placeOf} from './trace';
import {partName} from './parts';
import {stopHover} from './hover';
import styles from './stage.module.css';

interface Box {left: number; top: number; width: number; height: number; corners: string}
interface Marks {selected?: Box & {name: string}; hovered?: Box & {name: string}; shared: Box[]}
const NONE: Marks = {shared: []};
/** More outlines than this say "everything", which a line of text says better. */
const MOST = 40;
/** A page with more elements than this takes seconds to try out, so that waits until a part is chosen. An app has fewer. */
const LARGE = 1500;

function boxOf(element: Element, room: number): Box | undefined {
  const {left, top, width, height} = element.getBoundingClientRect();
  if (width === 0 || height === 0 || top > window.innerHeight || top + height < 0 || left > window.innerWidth || left + width < 0) return undefined;
  const style = getComputedStyle(element);
  const most = Math.min(height, width) / 2;
  const corners = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].map(corner => `${Math.min(Number.parseFloat(corner) || 0, most) + room}px`).join(' ');
  return {left: left - room, top: top - room, width: width + 2 * room, height: height + 2 * room, corners};
}
/** Same boxes, same picture: a frame that looks the same is not drawn again. */
const same = (a: Marks, b: Marks) => JSON.stringify(a) === JSON.stringify(b);

/** Lets a person choose a part of the page, and outlines it together with everything else the same value changes. */
export function StageMarks({view, content, tell}: {view: StageView; content: string; tell: (message: StageMessage) => void}) {
  const {editing, leads, look, mode, selected, marked} = view;
  const [marks, setMarks] = useState<Marks>(NONE);
  const tracer = useRef<Tracer>(null);
  tracer.current ??= new Tracer();
  const chosen = useRef<Element | null>(null);
  const hovered = useRef<Element | null>(null);
  const shared = useRef<Element[]>([]);
  /** How often the whole page was looked at. What is outlined with a part is looked up again then: the page can have been drawn anew. */
  const [looks, setLooks] = useState(0);

  // Everything known about the page belongs to one page, mode and theme.
  const known = useRef<{page: string; look?: StageView['look']}>({page: ''});
  const isChosen = selected !== null;
  useEffect(() => {
    if (!editing) {
      // Using the app can change anything on the page.
      known.current = {page: ''};
      return;
    }
    const trace = tracer.current!;
    const page = `${content} ${mode}`;
    const pageChanged = known.current.page !== page;
    const lookChanged = known.current.look !== look;
    if (pageChanged || lookChanged) trace.reset(look, mode, leads && !pageChanged);
    known.current = {page, look};
    const again = () => {
      setLooks(count => count + 1);
      // Another value can matter now: the corners of the sheet only do once there is room around it.
      const part = chosen.current;
      if (!leads || !part?.isConnected) return;
      tell({kit: 'known', part: trace.partAt(part)?.info ?? null});
      // It can have been chosen after this look at the page began, and have come too late for it.
      trace.catchUp(part);
    };
    const timer = setTimeout(() => {
      // The other side of a divider only shows what is chosen; on a large page it does without the rest.
      if ((leads && isChosen) || document.getElementsByTagName('*').length <= LARGE) trace.finish(again);
    }, lookChanged && !pageChanged ? 400 : 100);
    return () => { clearTimeout(timer); trace.stop(); };
  }, [editing, leads, isChosen, look, mode, content, tell]);

  useEffect(() => {
    if (!editing) return;
    const inPage = (target: EventTarget | null): target is Element => target instanceof Element && !target.closest('[data-stage-marks]');
    // Something unseen can lie on top, such as the buttons a row shows on hover.
    const under = ({clientX, clientY}: MouseEvent) => document.elementsFromPoint(clientX, clientY).find(element => inPage(element) && isSeen(element));
    const choose = (target: Element) => {
      const found = tracer.current!.partAt(target);
      chosen.current = found?.element ?? null;
      tell({kit: 'chosen', part: found?.info ?? null});
      if (found) tracer.current!.catchUp(found.element);
    };
    const block = (event: Event) => {
      if (!inPage(event.target)) return;
      event.stopImmediatePropagation();
      // Cancelling a touch also cancels the click it turns into, and scrolling.
      if (event.cancelable && !event.type.startsWith('touch')) event.preventDefault();
      if (event.type === 'click') choose(under(event as MouseEvent) ?? event.target);
    };
    const keys = (event: KeyboardEvent) => {
      if (!inPage(event.target) || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      if (event.type === 'keydown' && event.target !== document.body) choose(event.target);
    };
    const move = (event: PointerEvent) => { hovered.current = event.pointerType === 'mouse' && inPage(event.target) ? event.target : null; };
    const leave = () => { hovered.current = null; };
    const presses = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'dblclick', 'submit'] as const;
    for (const press of presses) window.addEventListener(press, block, {capture: true, passive: false});
    window.addEventListener('keydown', keys, true);
    window.addEventListener('keyup', keys, true);
    window.addEventListener('pointermove', move, true);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      for (const press of presses) window.removeEventListener(press, block, true);
      window.removeEventListener('keydown', keys, true);
      window.removeEventListener('keyup', keys, true);
      window.removeEventListener('pointermove', move, true);
      document.documentElement.removeEventListener('pointerleave', leave);
      hovered.current = null;
    };
  }, [editing, tell]);

  useEffect(() => editing ? stopHover() : undefined, [editing, content]);

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      const command = undoOrRedo(event);
      const typing = event.target instanceof Element && event.target.matches('input,textarea,[contenteditable=true]');
      if (command && (editing || !typing)) {
        event.preventDefault();
        tell({kit: 'key', key: command});
      } else if (event.key === 'Escape' && editing) tell({kit: 'key', key: 'escape'});
    };
    window.addEventListener('keydown', keys, true);
    return () => window.removeEventListener('keydown', keys, true);
  }, [editing, tell]);

  // The editor decides what is chosen; the other side of a divider learns it here.
  useEffect(() => {
    if (!editing || selected === null) {
      chosen.current = null;
      return;
    }
    if (chosen.current?.isConnected && placeOf(chosen.current) === selected) return;
    const element = elementAt(selected);
    const found = element && tracer.current!.partAt(element);
    chosen.current = found && found.element === element ? element : null;
    tell({kit: 'known', part: chosen.current ? found!.info : null});
  }, [editing, selected, content, tell]);

  useEffect(() => {
    shared.current = [];
    if (!editing || selected === null || marked === null) return;
    const {elements} = tracer.current!.sharedBy(marked, chosen.current);
    const visible = elements.filter(element => boxOf(element, 0));
    shared.current = visible.length <= MOST ? visible : [];
  }, [editing, selected, marked, content, mode, looks]);

  // The page scrolls, moves and changes size under the outlines, so they follow it every frame while there are any.
  useEffect(() => {
    if (!editing) {
      setMarks(NONE);
      return;
    }
    let frame = 0;
    let hoveredFrom: Element | null = null;
    let hoveredPart: Element | null = null;
    const follow = () => {
      const now = chosen.current?.isConnected ? chosen.current : null;
      if (hovered.current !== hoveredFrom) {
        hoveredFrom = hovered.current;
        hoveredPart = tracer.current!.partUnder(hoveredFrom);
      }
      const at = hoveredPart?.isConnected && hoveredPart !== now ? hoveredPart : null;
      const named = (element: Element | null) => {
        const box = element && boxOf(element, 3);
        return box ? {...box, name: partName(element)} : undefined;
      };
      const next: Marks = {selected: named(now), hovered: named(at), shared: now ? shared.current.filter(element => element.isConnected && element !== at).map(element => boxOf(element, 2)).filter(box => box !== undefined) : []};
      setMarks(last => same(last, next) ? last : next);
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [editing]);

  const place = ({left, top, width, height, corners}: Box) => ({transform: `translate(${left}px, ${top}px)`, width, height, borderRadius: corners});
  return <div data-stage-marks className={styles.marks} aria-hidden>
    {marks.shared.map((box, index) => <span key={index} data-mark="shared" className={styles.shared} style={place(box)} />)}
    {marks.hovered && <span data-mark="hovered" className={styles.hovered} style={place(marks.hovered)}><Tag box={marks.hovered} /></span>}
    {marks.selected && <span data-mark="selected" className={styles.selected} style={place(marks.selected)}><Tag box={marks.selected} /></span>}
  </div>;
}

/** The name goes below, above when there is no room there, and inside when the part fills the window. */
function Tag({box}: {box: Box & {name: string}}) {
  const side = box.top + box.height + 28 < window.innerHeight ? 'below' : box.top > 28 ? 'above' : 'inside';
  return <span className={styles.tag} data-side={side} data-end={box.left + box.width > window.innerWidth - 40 || undefined}>{box.name}</span>;
}
