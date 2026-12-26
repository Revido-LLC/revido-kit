import {sameLook, type Look} from './model';

/** One step: the look and what was done to get there. */
export interface Step {look: Look; label: string}
export interface History {past: readonly Step[]; now: Step; future: readonly Step[]; /** What the last change was made with, and when. */ last?: {key: string; at: number}}

const LIMIT = 200;
/** Changes to the same value within this time are one step, so holding an arrow key is undone at once. */
const SAME_GESTURE = 800;

export const startHistory = (look: Look): History => ({past: [], now: {look, label: ''}, future: []});

/** `held` is when the pointer went down, if it still is: a drag is one step, however long it takes. */
export function change(history: History, look: Look, label: string, key: string, at: number, held = Infinity): History {
  if (sameLook(look, history.now.look)) return history;
  const now = {look, label};
  const same = history.last?.key === key && (at - history.last.at < SAME_GESTURE || history.last.at >= held);
  // A drag that ends where it began was no change at all.
  const before = history.past.at(-1);
  if (same && before && sameLook(before.look, look)) return {past: history.past.slice(0, -1), now: before, future: [], last: {key, at}};
  return {past: same && before ? history.past : [...history.past, history.now].slice(-LIMIT), now, future: [], last: {key, at}};
}

export function undo(history: History): History {
  const now = history.past.at(-1);
  return now ? {past: history.past.slice(0, -1), now, future: [history.now, ...history.future]} : history;
}

export function redo(history: History): History {
  const [now, ...future] = history.future;
  return now ? {past: [...history.past, history.now], now, future} : history;
}
