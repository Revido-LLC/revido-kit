import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { flushSync } from "react-dom";

/** A slow drag closes past this many px, or past a quarter of a tall sheet. */
const CLOSE_DISTANCE = 72;
const CLOSE_FRACTION = 0.25;
/** A downward flick closes at any distance, from this speed (px per ms). */
const FLICK_SPEED = 0.5;
/** A short press that shakes a little is not a flick. */
const FLICK_DISTANCE = 12;
/** Pulled up, the sheet gives way less and less, up to this many px. The panel is filled that far below its edge. */
const MAX_LIFT = 40;
/** The speed at release is measured over the last movements only, so a drag that stopped first counts as still. */
const SPEED_WINDOW = 80;
const SETTLE = { duration: 260, easing: "cubic-bezier(0.32, 0.72, 0, 1)" };

interface Drag {
  pointerId: number;
  startY: number;
  /** Where the sheet was when it was caught; not 0 when it was still moving. */
  startOffset: number;
  samples: { y: number; time: number }[];
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Closing motion that leaves the finger at the speed it had, and always ends within a quarter of a second. */
function closingMotion(distance: number, speed: number) {
  const duration = clamp((2 * distance) / Math.max(speed, 0.01), 120, 260);
  // A cubic-bezier starts at the slope y1 / x1, in distances per duration.
  const slope = clamp((speed * duration) / Math.max(distance, 1), 1, 3);
  return { duration, easing: `cubic-bezier(0.3, ${(0.3 * slope).toFixed(3)}, 0.4, 1)` };
}

/**
 * Lets a person drag a bottom sheet by its grabber. The sheet follows the finger, the backdrop fades with it, and it can
 * be caught again while it moves. Offsets go straight to `translate`, apart from the `transform` that Motion animates
 * for opening and closing, so a move renders nothing and the two never overwrite each other.
 * @internal
 */
export function useSheetDrag({ isOpen, reduceMotion, onRequestClose, close }: {
  isOpen: boolean;
  reduceMotion: boolean;
  onRequestClose?: () => boolean | void;
  close: () => void;
}) {
  const drag = useRef<Drag | null>(null);
  const motion = useRef<Animation[]>([]);
  const latest = useRef({ isOpen, onRequestClose, close });
  // The sheet has been dragged out of view, so its own closing animation must not run after it.
  const [draggedOut, setDraggedOut] = useState(false);

  useEffect(() => { latest.current = { isOpen, onRequestClose, close }; });
  const stop = () => {
    for (const animation of motion.current) animation.cancel();
    motion.current = [];
  };
  // Where the last drag left the sheet, for one that is opened again before it was gone.
  const moved = useRef<Parts | null>(null);
  useEffect(() => {
    if (isOpen) {
      if (moved.current?.panel.isConnected && !drag.current) place(moved.current, 0);
      moved.current = null;
      return;
    }
    setDraggedOut(false);
    // Closed with a finger still on the grabber: its release never arrives.
    drag.current = null;
    stop();
  }, [isOpen]);
  useEffect(() => stop, []);

  const partsOf = (grabber: Element) => {
    const panel = grabber.closest<HTMLElement>('[data-slot="sheet-panel"]');
    return panel && { panel, overlay: panel.closest<HTMLElement>('[data-slot="sheet-overlay"]'), height: panel.offsetHeight };
  };
  type Parts = NonNullable<ReturnType<typeof partsOf>>;

  const at = ({ height }: Parts, offset: number) => ({
    translate: `0 ${offset}px`,
    backgroundColor: `color-mix(in srgb, var(--overlay) ${100 * (1 - clamp(offset / Math.max(height, 1), 0, 1))}%, transparent)`,
  });
  const place = (parts: Parts, offset: number) => {
    const { translate, backgroundColor } = at(parts, offset);
    parts.panel.style.translate = offset === 0 ? "" : translate;
    if (parts.overlay) parts.overlay.style.backgroundColor = offset === 0 ? "" : backgroundColor;
    moved.current = offset === 0 ? null : parts;
  };
  const offsetOf = ({ panel }: Parts) => Number.parseFloat(getComputedStyle(panel).translate?.split(" ")[1] ?? "") || 0;

  /** Moves on from where the sheet is. `done` runs at the end, unless the sheet is caught first. */
  const moveTo = (parts: Parts, offset: number, timing: KeyframeAnimationOptions, done?: () => void) => {
    const from = at(parts, offsetOf(parts));
    const to = at(parts, offset);
    stop();
    place(parts, offset);
    if (reduceMotion || typeof parts.panel.animate !== "function") return done?.();
    const panel = parts.panel.animate({ translate: [from.translate, to.translate] }, timing);
    motion.current = [panel];
    if (parts.overlay) motion.current.push(parts.overlay.animate({ backgroundColor: [from.backgroundColor, to.backgroundColor] }, timing));
    panel.onfinish = () => done?.();
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    const parts = partsOf(event.currentTarget);
    if (!parts || drag.current || event.button !== 0) return;
    const startOffset = offsetOf(parts);
    stop();
    place(parts, startOffset);
    setDraggedOut(false);
    drag.current = { pointerId: event.pointerId, startY: event.clientY, startOffset, samples: [{ y: event.clientY, time: event.timeStamp }] };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const offsetAt = (current: Drag, y: number) => {
    const offset = current.startOffset + y - current.startY;
    return offset >= 0 ? offset : -MAX_LIFT * (1 - Math.exp(offset / 200));
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const current = drag.current;
    const parts = partsOf(event.currentTarget);
    if (!parts || current?.pointerId !== event.pointerId) return;
    current.samples = [...current.samples.filter((sample) => event.timeStamp - sample.time <= SPEED_WINDOW), { y: event.clientY, time: event.timeStamp }];
    place(parts, offsetAt(current, event.clientY));
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const current = drag.current;
    const parts = partsOf(event.currentTarget);
    if (!parts || current?.pointerId !== event.pointerId) return;
    drag.current = null;
    const offset = offsetAt(current, event.clientY);
    place(parts, offset);
    const first = current.samples.find((sample) => event.timeStamp - sample.time <= SPEED_WINDOW);
    const speed = first && event.timeStamp > first.time ? (event.clientY - first.y) / (event.timeStamp - first.time) : 0;
    const flicked = speed >= FLICK_SPEED && offset >= FLICK_DISTANCE;
    // Moving back up at the end means "keep it", however far down the sheet is.
    const draggedFar = speed > -FLICK_SPEED && offset >= Math.max(CLOSE_DISTANCE, parts.height * CLOSE_FRACTION);
    if ((!flicked && !draggedFar) || latest.current.onRequestClose?.() === false) return moveTo(parts, 0, SETTLE);
    setDraggedOut(true);
    moveTo(parts, parts.height, closingMotion(parts.height - offset, speed), () => {
      // Rendered at once, so that what follows knows whether the sheet did close.
      flushSync(() => latest.current.close());
      // An app that controls `isOpen` may keep the sheet open: bring it back instead of leaving it out of view.
      requestAnimationFrame(() => {
        if (!latest.current.isOpen || !parts.panel.isConnected || drag.current) return;
        setDraggedOut(false);
        moveTo(parts, 0, SETTLE);
      });
    });
  };

  const onPointerCancel = (event: ReactPointerEvent<HTMLElement>) => {
    const parts = partsOf(event.currentTarget);
    if (!parts || drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    moveTo(parts, 0, SETTLE);
  };

  return { draggedOut, grabberProps: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onLostPointerCapture: onPointerCancel } };
}
