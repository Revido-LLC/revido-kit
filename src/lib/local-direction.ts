import { useState, type RefObject } from "react";
import { useLocale } from "react-aria-components";
import type { Placement } from "react-aria";
import { currentOpeners } from "./openers";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

type Direction = "ltr" | "rtl";

/**
 * The direction an element reads in, from the `dir` or style around it: the one way to ask an element that is drawn.
 * `useLocale().direction` of React Aria is that of the language, for what React Aria itself goes by, such as its keys.
 * @internal
 */
export const directionOf = (element: Element | null | undefined) =>
  element ? (getComputedStyle(element).direction as Direction) || undefined : undefined;

/** The same place for the other reading direction. React Aria reads start and end by the language, not by the part. */
const mirrored = (placement: Placement): Placement =>
  placement.replace(/start|end/g, (side) => side === "start" ? "end" : "start") as Placement;

/**
 * The reading direction of the part of the page that a layer opens from. The layer itself is at the end of the page,
 * so a `dir` on that part does not reach it. `dir` is undefined until the layer is open, and `place` turns a
 * placement with `start` or `end` into what React Aria needs for that direction.
 * @internal
 */
export function useLocalDirection(triggerRef: RefObject<Element | null> | undefined, isOpen: boolean) {
  const locale = useLocale().direction;
  const [dir, setDir] = useState<Direction>();
  // Before the first paint: the anchor may mount together with the layer.
  useIsomorphicLayoutEffect(() => {
    if (isOpen) setDir(directionOf(triggerRef?.current));
  }, [isOpen, triggerRef]);
  return { dir, place: (placement: Placement | undefined) => placement && dir && dir !== locale ? mirrored(placement) : placement };
}

/**
 * The same for a layer without an anchor (Dialog, Sheet): the direction of what had focus when it opened. Undefined
 * when nothing had, so the layer keeps the direction of the page. Call it in a part that mounts when the layer opens.
 * @internal
 */
export function useOpenerDirection(): Direction | undefined {
  // Read while rendering, before the layer takes focus itself.
  return useState(() => currentOpeners().map(directionOf).find(Boolean))[0];
}
