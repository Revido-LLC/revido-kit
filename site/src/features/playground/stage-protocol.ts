import type {Mode} from '@revido/kit/tokens';
import type {Look} from './model';
import type {Role} from './trace';

/** What the editor asks a frame to draw. A frame that loads again gets the whole of it again. */
export interface StageView {
  show: readonly string[];
  examples: boolean;
  look: Look;
  mode: Mode;
  /** Clicks choose a part. Off, the app in the frame works as it would for its users. */
  editing: boolean;
  /** Its answers fill the controls. The other side of a divider only shows the same. */
  leads: boolean;
  /** The chosen part, by its place in the page, so both sides of a divider mark the same one. */
  selected: string | null;
  /** The theme value whose other users get a dashed outline. */
  marked: string | null;
}

export interface PartRef {place: string; name: string}
export interface PartInfo extends PartRef {
  /** The theme values that shape it, what each one does there, and what else on the page it changes. */
  values: readonly {path: string; roles: readonly Role[]; /** Only something small in it changes, such as a dot. */ inside: boolean; also: readonly string[]}[];
  /** What it sits in, nearest first. */
  inside: readonly PartRef[];
  /** Other parts in it, one of each kind: the way to them without a mouse. */
  holds: readonly PartRef[];
}

export type StageMessage =
  | {kit: 'loaded'}
  | {kit: 'settled'; key: string | null}
  /** `chosen` is a person's click. `known` is the page looking again after it changed, without anyone asking. */
  | {kit: 'chosen' | 'known'; part: PartInfo | null}
  | {kit: 'key'; key: 'undo' | 'redo' | 'escape'}
  | ScrollMessage;
/** Two sides of a divider show the same place. `place` is what scrolled; null is the page itself. `initial` is where new content starts by itself. */
export interface ScrollMessage {kit: 'scroll'; place: string | null; left: number; top: number; initial?: boolean}
export type EditorMessage = {kit: 'view'; view: StageView} | ScrollMessage;

/** What the usual keys for it ask for, in the editor and in its frames. */
export function undoOrRedo(event: KeyboardEvent): 'undo' | 'redo' | undefined {
  if (!event.metaKey && !event.ctrlKey) return undefined;
  const key = event.key.toLowerCase();
  return key === 'z' ? event.shiftKey ? 'redo' : 'undo' : key === 'y' && event.ctrlKey ? 'redo' : undefined;
}

/** Which content is on screen, so "ready" is never about the one before it. */
export const contentKey = (view: Pick<StageView, 'show' | 'examples'>) => `${view.show.join()}:${view.examples}`;
