import type {ScrollMessage} from './stage-protocol';

/** How far each place on the page has scrolled, and which frame said so, for two sides that show the same content. */
export interface Scrolled {/** The content these places are in. */ key: string | null; places: Map<string | null, {from: unknown; message: ScrollMessage}>}

export const startPlaces = (): Scrolled => ({key: null, places: new Map()});

/** A frame shows its content: the places it has to go to. They belong to one content, so other content starts without any. */
export function settle(scrolled: Scrolled, key: string): ScrollMessage[] {
  if (key === scrolled.key) return [...scrolled.places.values()].map(({message}) => message);
  scrolled.key = key;
  scrolled.places.clear();
  return [];
}

/**
 * A frame has scrolled. With an answer it has to go there instead: a side that comes later goes to where a person left the
 * other one, not the other way round. Its own earlier place is no answer: content that grows finds its place in steps.
 */
export function scroll(scrolled: Scrolled, from: unknown, message: ScrollMessage): ScrollMessage | undefined {
  const known = scrolled.places.get(message.place);
  if (message.initial && known && known.from !== from) return known.message;
  scrolled.places.set(message.place, {from, message});
  return undefined;
}
