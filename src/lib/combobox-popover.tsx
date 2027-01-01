"use client";

import { useContext, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ComboBoxStateContext, type PopoverProps } from "react-aria-components";
import { LayerPopover } from "./layer-popover";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

/** Time without scrolling, in ms, after which the field has come into view. A smooth scroll has pauses of a few frames. */
const SETTLED_MS = 200;

/**
 * The list of a field that is typed in. Focus on a field that is partly out of view makes the browser scroll it into
 * view, and React Aria closes a list as soon as anything around it scrolls: the list closed as it opened. This one
 * stays open for that scroll and follows the field. Later scrolling still closes it, and so does the person's own.
 * @internal
 */
export function ComboBoxPopover(props: PopoverProps) {
  const state = useContext(ComboBoxStateContext);
  const isOpen = state?.isOpen ?? false;
  const isOwnScroll = useRef(false);
  const [isMoving, setIsMoving] = useState(false);

  // A layout effect, so this listener comes before React Aria's, which closes the list.
  useIsomorphicLayoutEffect(() => {
    if (!isOpen) return;
    let last = performance.now();
    let frame = 0;
    // Off while it scrolls and on again in the next frame: React Aria then places the list anew. Both at once, or
    // React takes them together and nothing changes.
    const move = (isNow: boolean) => {
      if (isOwnScroll.current === isNow) return;
      isOwnScroll.current = isNow;
      flushSync(() => setIsMoving(isNow));
    };
    const tick = () => {
      move(false);
      if (performance.now() - last < SETTLED_MS) frame = requestAnimationFrame(tick);
      else stop();
    };
    const onScroll = () => {
      last = performance.now();
      move(true);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      isOwnScroll.current = false;
      setIsMoving(false);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("wheel", stop, true);
      window.removeEventListener("touchmove", stop, true);
    };
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("wheel", stop, { capture: true, passive: true });
    window.addEventListener("touchmove", stop, { capture: true, passive: true });
    frame = requestAnimationFrame(tick);
    return stop;
  }, [isOpen]);

  return (
    <LayerPopover
      {...props}
      isOpen={isOpen}
      onOpenChange={(open) => { if (!open && !isOwnScroll.current) state?.close(); }}
      shouldUpdatePosition={!isMoving}
    />
  );
}
