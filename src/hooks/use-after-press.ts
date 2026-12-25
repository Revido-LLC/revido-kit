"use client";

import { useCallback, useEffect, useRef } from "react";
import { flushSync } from "react-dom";

/**
 * Runs an action now, or when the mouse button or finger that is down goes up. For fields that change their height on
 * leaving: a button under them would move away between the press and the release, and the browser drops that click.
 * The action has rendered before any click or press handler runs, so those see the result.
 * @internal
 */
export function useAfterPress(): (action: () => void) => void {
  const isDown = useRef(false);
  const waiting = useRef<(() => void)[]>([]);
  useEffect(() => {
    const down = () => { isDown.current = true; };
    const up = () => {
      isDown.current = false;
      const actions = waiting.current.splice(0);
      if (actions.length) flushSync(() => { for (const action of actions) action(); });
    };
    // A tap sends its mouse events after the finger is up, and takes the focus away with those.
    const starts = ["pointerdown", "mousedown"];
    const ends = ["pointerup", "mouseup", "pointercancel", "dragend", "contextmenu"];
    for (const type of starts) window.addEventListener(type, down, true);
    for (const type of ends) window.addEventListener(type, up, true);
    return () => {
      for (const type of starts) window.removeEventListener(type, down, true);
      for (const type of ends) window.removeEventListener(type, up, true);
    };
  }, []);
  return useCallback((action) => {
    if (isDown.current) waiting.current.push(action);
    else action();
  }, []);
}
