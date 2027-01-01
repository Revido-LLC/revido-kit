'use client';

import {useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import {Icon, Spinner} from '@revido/kit';
import {ChevronsLeftRight} from 'lucide-react';
import {type EditorMessage, type ScrollMessage, type StageMessage, type StageView} from './stage-protocol';
import styles from './editor.module.css';

/** An app needs about this much room to look like it does on a computer; a smaller stage shows it smaller. */
const DESKTOP = 1040;
const PHONE = {width: 390, height: 844};
/** Below this a stage is itself a phone, so the app simply fills it. */
export const PHONE_STAGE = 640;

/** The room above the app for the names of two sides, so they cover nothing of it. */
const NAMES = 32;

export interface Side {id: string; label: string; view: StageView}

interface Scrolled {/** The content these places are in. */ key: string | null; places: Map<string | null, {message: ScrollMessage; /** The side it was scrolled on. */ from: string}>}

function Frame({side, title, size, clip, scrolled, onMessage}: {side: Side; /** How far each place on the page has scrolled, for a side that comes later. */ scrolled: Scrolled; title: string; size: {width: number; height: number; scale: number}; clip?: string; onMessage: (side: string, message: StageMessage) => void}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [isDrawn, setDrawn] = useState(false);
  const {view, id} = side;
  const latest = useRef(view);
  const send = useCallback(() => {
    const message: EditorMessage = {kit: 'view', view: latest.current};
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  }, []);
  useEffect(() => {
    latest.current = view;
    send();
  }, [view, send]);
  useEffect(() => {
    const receive = ({data, source, origin}: MessageEvent<StageMessage>) => {
      if (origin !== window.location.origin || source !== frame.current?.contentWindow || typeof data?.kit !== 'string') return;
      // It may have loaded before this listener was there, or load again later.
      if (data.kit === 'loaded') send();
      if (data.kit === 'settled' && data.key !== null) {
        setDrawn(true);
        // Places belong to one content; a side that only now shows the same content goes to where the other one is.
        if (data.key !== scrolled.key) {
          scrolled.key = data.key;
          scrolled.places.clear();
        } else for (const {message} of scrolled.places.values()) frame.current.contentWindow?.postMessage(message, window.location.origin);
      }
      if (data.kit === 'scroll') {
        // A side that comes later goes to where a person left the first one, not the other way round. The first one itself
        // may go anywhere: find in page and screen readers scroll it without a press or a key that it could see.
        const known = scrolled.places.get(data.place);
        if (data.initial && known && known.from !== id) return void frame.current.contentWindow?.postMessage(known.message, window.location.origin);
        scrolled.places.set(data.place, {message: data, from: id});
        for (const other of frame.current.closest('[data-device]')!.querySelectorAll('iframe')) if (other !== frame.current) other.contentWindow?.postMessage(data, window.location.origin);
        return;
      }
      onMessage(id, data);
    };
    window.addEventListener('message', receive);
    send();
    return () => window.removeEventListener('message', receive);
  }, [id, onMessage, scrolled, send]);
  return <iframe ref={frame} title={title} src="/playground/stage" data-side={id} data-drawn={isDrawn || undefined} className={styles.frame} style={{width: size.width, height: size.height, transform: `scale(${size.scale})`, clipPath: clip}} />;
}

/** One frame, or two on top of each other with a divider: the first side is on the left of it. */
export function StageFrames({sides, phone, app, onMessage, onNarrow}: {sides: readonly Side[]; phone: boolean; app: string; onMessage: (side: string, message: StageMessage) => void; /** Tells when the stage itself is as narrow as a phone. */ onNarrow: (narrow: boolean) => void}) {
  const area = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({width: 0, height: 0});
  const [divider, setDivider] = useState(50);
  const [scrolled] = useState((): Scrolled => ({key: null, places: new Map()}));
  useLayoutEffect(() => {
    const element = area.current!;
    const measure = () => {
      const {clientWidth: width, clientHeight: height} = element;
      setStage(last => last.width === width && last.height === height ? last : {width, height});
      onNarrow(width < PHONE_STAGE);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [onNarrow]);

  const split = sides.length > 1;
  const room = split ? {width: stage.width, height: Math.max(0, stage.height - NAMES)} : stage;
  const narrow = room.width < PHONE_STAGE;
  const scale = narrow ? 1 : phone ? Math.min(1, room.height / PHONE.height) : Math.min(1, room.width / DESKTOP);
  const size = narrow ? {...room, scale} : phone ? {...PHONE, scale} : {width: Math.round(room.width / scale), height: Math.round(room.height / scale), scale};
  const shown = {width: size.width * scale, height: size.height * scale};

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.parentElement!.getBoundingClientRect();
    setDivider(Math.min(98, Math.max(2, (event.clientX - box.left) / box.width * 100)));
  };
  const step = (event: KeyboardEvent) => {
    const next = {ArrowLeft: divider - 5, ArrowDown: divider - 5, ArrowRight: divider + 5, ArrowUp: divider + 5, Home: 2, End: 98}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setDivider(Math.min(98, Math.max(2, next)));
  };

  return <div ref={area} className={styles.stage}>
    {room.width > 0 && <div className={styles.named}>{split && <div className={styles.names} style={{inlineSize: shown.width, blockSize: NAMES}}><span>{sides[0]!.label}</span><span>{sides[1]!.label}</span></div>}<div data-device className={styles.device} data-narrow={narrow || undefined} style={shown}>
      {/* Behind the app, until the app is there. */}
      <Spinner size="lg" label="" />
      {/* The right side comes first and stays the same frame when the left one comes and goes. */}
      {[...sides].reverse().map((side, index) => <Frame key={index === 0 ? 'main' : 'other'} side={side} title={split ? `${app}, ${side.label.toLowerCase()}` : app} size={size} scrolled={scrolled} onMessage={onMessage} clip={index === 1 ? `inset(0 ${100 - divider}% 0 0)` : undefined} />)}
      {split && <>
        <div role="slider" tabIndex={0} aria-label={`${sides[0]!.label} and ${sides[1]!.label.toLowerCase()}`} aria-valuemin={2} aria-valuemax={98} aria-valuenow={Math.round(divider)} aria-valuetext={`${Math.round(divider)}% ${sides[0]!.label.toLowerCase()}`}
          className={styles.divider} style={{insetInlineStart: `${divider}%`}} onKeyDown={step} onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)} onPointerMove={drag}>
          <span><Icon as={ChevronsLeftRight} size="sm" tone="inherit" /></span>
        </div>
      </>}
    </div></div>}
  </div>;
}

