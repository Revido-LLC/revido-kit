import type {ReactNode} from 'react';
import {atRest, canLoadAhead} from '../loading/at-rest';

/** A live tile that waits to be drawn. */
export interface WaitingTile {
  load: () => Promise<ReactNode>;
  /** Draws the tile. Settles once it is on the page. */
  draw: (picture: ReactNode) => Promise<void>;
  fail: () => void;
}
interface Entry extends WaitingTile {picture?: ReactNode; stage: 'waiting' | 'loading' | 'loaded'}

/** In pixels from the screen: what is worth loading while the page starts, and on a slow or metered line after that. */
const FIRST = 600;
const SLOW_LINE = 2000;
/** A tile this close is drawn at once, one farther away only while the browser has nothing else to do. */
const SOON = 1600;
const LOADS_AT_ONCE = 24;
/** Every step makes the browser lay out the page once, so one tile at a time would be slow. */
const DRAWS_AT_ONCE = 3;
/** Milliseconds at rest after which someone is taken to read the page, even without a sign of it. */
const READS_AFTER = 4000;
const SIGNS = ['scroll', 'pointermove', 'touchstart', 'keydown'] as const;

const tiles = new Map<Element, Entry>();
let isReading = false;
/** What the reader sees. Kept here, because asking the browser after a tile was drawn makes it lay out the page first. */
const screen = {top: 0, height: 0};
let isDown = true;
let isDrawing = false;
let cancel: (() => void) | undefined;

const reach = () => !isReading ? FIRST : canLoadAhead() ? Infinity : SLOW_LINE;

function look() {
  const top = scrollY;
  if (top !== screen.top) isDown = top > screen.top;
  screen.top = top;
  screen.height = innerHeight;
}

/** Where a tile is on the page. Measured at most twice a second: asking after every drawn tile costs a layout each time. */
const places = new Map<Element, {top: number; bottom: number}>();
let measured = 0;
function measure() {
  if (performance.now() - measured < 500 && [...tiles.keys()].every(element => places.has(element))) return;
  places.clear();
  look();
  for (const element of tiles.keys()) {
    const {top, bottom} = element.getBoundingClientRect();
    places.set(element, {top: top + screen.top, bottom: bottom + screen.top});
  }
  measured = performance.now();
}

/** The tiles in reach, nearest to the screen first. What lies ahead of the reader comes before what is behind. */
function nearest(): {entry: Entry; element: Element; distance: number}[] {
  measure();
  const limit = reach();
  return [...tiles].map(([element, entry]) => {
    const {top, bottom} = places.get(element)!;
    const below = top - screen.top - screen.height;
    const above = screen.top - bottom;
    const distance = Math.max(0, below, above);
    return {entry, element, distance, rank: distance * ((below > 0) === isDown ? 1 : 2)};
  }).filter(({distance}) => distance <= limit).sort((a, b) => a.rank - b.rank);
}

function start({entry, element}: {entry: Entry; element: Element}) {
  entry.stage = 'loading';
  entry.load().then(picture => {
    entry.picture = picture;
    entry.stage = 'loaded';
    plan();
  }, () => {
    if (tiles.get(element) !== entry) return;
    tiles.delete(element);
    entry.fail();
    if (tiles.size > 0) plan();
    else rest();
  });
}

/** A few tiles per step, so that drawing never holds up the scrolling that asked for it. */
function step() {
  cancel = undefined;
  if (isDrawing) return;
  const near = nearest();
  const loading = near.filter(({entry}) => entry.stage === 'loading').length;
  for (const tile of near.filter(({entry}) => entry.stage === 'waiting').slice(0, Math.max(0, LOADS_AT_ONCE - loading))) start(tile);
  const next = near.filter(({entry}) => entry.stage === 'loaded').slice(0, DRAWS_AT_ONCE);
  if (next.length === 0) return;
  const draw = () => {
    isDrawing = true;
    void Promise.all(next.filter(({element}) => tiles.delete(element)).map(({entry}) => entry.draw(entry.picture))).then(() => {
      isDrawing = false;
      if (tiles.size > 0) plan();
      else rest();
    });
  };
  if (next[0]!.distance <= SOON || typeof requestIdleCallback === 'undefined') return draw();
  const id = requestIdleCallback(() => {
    cancel = undefined;
    draw();
  });
  cancel = () => cancelIdleCallback(id);
}

/** Looks again in a moment, and instead of waiting for an idle browser when something has changed. */
function plan() {
  if (isDrawing) return;
  cancel?.();
  const id = setTimeout(step, 0);
  cancel = () => clearTimeout(id);
}

function onMove() {
  look();
  plan();
}
function onSign() {
  if (isReading) return;
  isReading = true;
  plan();
}

/** Listens as long as a tile waits. */
function watch(): () => void {
  addEventListener('scroll', onMove, {passive: true});
  addEventListener('resize', onMove);
  for (const sign of SIGNS) addEventListener(sign, onSign, {passive: true});
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = atRest(() => {timer = setTimeout(onSign, READS_AFTER);});
  return () => {
    removeEventListener('scroll', onMove);
    removeEventListener('resize', onMove);
    for (const sign of SIGNS) removeEventListener(sign, onSign);
    stop();
    clearTimeout(timer);
  };
}
let stopWatching: (() => void) | undefined;
/** Nothing waits any more, so the page does not have to tell about every scroll. */
function rest() {
  cancel?.();
  cancel = undefined;
  stopWatching?.();
  stopWatching = undefined;
}

/** Puts a tile in the queue. Call the result when the tile goes away. */
export function waitForTurn(element: Element, tile: WaitingTile): () => void {
  stopWatching ??= watch();
  tiles.set(element, {...tile, stage: 'waiting'});
  plan();
  return () => {
    tiles.delete(element);
    places.delete(element);
    if (tiles.size > 0) return;
    rest();
    isReading = false;
  };
}
