"use client";

import { useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { ToggleButton, ToggleButtonGroup } from "react-aria-components";
import { cn } from "../../lib/cn";
import { directionOf } from "../../lib/local-direction";
import { rootRem } from "../../lib/root-rem";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { useMounted } from "../../lib/use-mounted";
import { observeResize } from "../../lib/use-resize-observer";
import { SCROLL_FADE, useScrollFade } from "../../lib/use-scroll-fade";
import { OptionItemContent } from "../option/option-item-content";
import type { Option } from "../option/option";
import { Tooltip } from "../tooltip/tooltip";
import { SegmentIndicator, useSegmentIndicator } from "../../lib/segment-indicator";
import { segmentStyles } from "../../lib/segment-styles";

export interface SegmentedControlOption<T extends string> extends Omit<Option, "id"> {
  value: T;
}

export interface SegmentedControlProps<T extends string> {
  /** Value of the selected option. */
  value: T;
  /** Called with the value of the option the person picks. */
  onChange: (value: T) => void;
  /** The choices, in order. */
  options: ReadonlyArray<SegmentedControlOption<T>>;
  /** Accessible name of the group. */
  "aria-label": string;
  /** Control size for the segmented control; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: "sm" | "md" | "lg";
  /** Strong selection for a primary workspace view; neutral keeps the compact toolbar treatment. */
  emphasis?: "neutral" | "primary";
  /** Shows only the icons; each label becomes the accessible name and a tooltip. */
  iconOnly?: boolean;
  /**
   * Hide the labels visually below this breakpoint (icons stay; the label stays
   * the accessible name). For view switches in tight toolbars on small screens.
   * Every option needs a `leading` visual.
   */
  hideLabelsBelow?: "sm" | "md";
  /**
   * What the arrow keys do. `automatic` chooses each option they reach, as in every radio group. `manual` only moves
   * the focus until Space or Enter: for choices that start slow work, such as loading a large report.
   * @default "automatic"
   */
  keyboardActivation?: "automatic" | "manual";
  className?: string;
}

const SEGMENT_SELECTOR = '[data-slot="segmented-control-option"]';
const INDICATOR_SELECTOR = '[data-slot="segmented-control-indicator"]';

const HIDDEN_LABEL = { sm: "max-sm:sr-only", md: "max-md:sr-only" } as const;

interface TrackOverflow { overflow: boolean; start: boolean; end: boolean; rtl: boolean }
const FITS: TrackOverflow = { overflow: false, start: false, end: false, rtl: false };
/** What the server sends: it cannot measure, so the track can scroll until the browser knows that it fits. */
const UNMEASURED: TrackOverflow = { ...FITS, overflow: true };

/**
 * How much of the options the track hides, in px. The pill follows one render after the options, or glides, so for a
 * moment it can stick out past options that just got narrower: that is not a hidden option, and nothing would measure
 * again once it is in place.
 */
function hiddenWidth(track: HTMLElement): number {
  const hidden = track.scrollWidth - track.clientWidth;
  const pill = track.querySelector<HTMLElement>(INDICATOR_SELECTOR);
  const options = [...track.querySelectorAll<HTMLElement>(SEGMENT_SELECTOR)];
  if (hidden <= 1 || !pill || options.length === 0) return hidden;
  const { direction, paddingInlineEnd } = getComputedStyle(track);
  const rects = options.map((option) => option.getBoundingClientRect());
  const isRtl = direction === "rtl";
  const pillSticksOut = isRtl
    ? pill.getBoundingClientRect().left < Math.min(...rects.map((rect) => rect.left))
    : pill.getBoundingClientRect().right > Math.max(...rects.map((rect) => rect.right));
  if (!pillSticksOut) return hidden;
  const room = Number.parseFloat(paddingInlineEnd) || 0;
  return isRtl
    ? room - Math.min(...options.map((option) => option.offsetLeft))
    : room + Math.max(...options.map((option) => option.offsetLeft + option.offsetWidth)) - track.clientWidth;
}

/** Scrolls the selected option clear of the fades, if it is not. */
function revealSelected(track: HTMLElement) {
  const selected = track.querySelector<HTMLElement>(`${SEGMENT_SELECTOR}[data-selected="true"]`);
  if (!selected) return;
  const isRtl = directionOf(track) === "rtl";
  // In a right-to-left track both run from 0 at the right edge to below 0, so the same sums hold.
  const left = selected.offsetLeft;
  const right = left + selected.offsetWidth;
  const fade = SCROLL_FADE * rootRem();
  if (left - fade < track.scrollLeft) track.scrollLeft = isRtl ? left - fade : Math.max(0, left - fade);
  else if (right + fade > track.scrollLeft + track.clientWidth) track.scrollLeft = isRtl ? Math.min(0, right + fade - track.clientWidth) : right + fade - track.clientWidth;
}

/**
 * When the options are wider than the room the track has, the track scrolls sideways instead of spilling out. Each
 * edge that hides options fades out, and the selected option is scrolled clear of the fade. The scroll treatment is
 * applied only while the track overflows: a scroll container clips on both axes, so a track that fits keeps its focus
 * rings unclipped. Scrolling sets the track's own scrollLeft, never scrollIntoView, so the page does not move.
 */
function useTrackOverflow(trackRef: RefObject<HTMLElement | null>, value: string, deps: ReadonlyArray<unknown>): TrackOverflow {
  // A control that starts in the browser is plain from the start: taking the scroll treatment away to measure it would lay
  // the page out once for every control.
  const [state, setState] = useState<TrackOverflow>(useMounted() ? FITS : UNMEASURED);
  const isMeasured = useRef(false);
  /** Where the track was left when the selected option was last shown: somewhere else means that a person scrolled. */
  const shownAt = useRef(0);

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const hidden = hiddenWidth(track);
      const overflow = hidden > 1;
      // RTL tracks report a negative scrollLeft that grows towards the inline end.
      const offset = Math.abs(track.scrollLeft);
      const next: TrackOverflow = overflow
        ? { overflow, start: offset > 1, end: offset < hidden - 1, rtl: directionOf(track) === "rtl" }
        : FITS;
      setState((prev) => (prev.overflow === next.overflow && prev.start === next.start && prev.end === next.end && prev.rtl === next.rtl && prev !== UNMEASURED ? prev : next));
    };
    if (!isMeasured.current) {
      isMeasured.current = true;
      // A track that scrolls can be narrower than one that does not, so the first time it is measured as a plain one.
      if (track.hasAttribute("data-overflow")) track.removeAttribute("data-overflow");
      const fits = track.scrollWidth - track.clientWidth <= 1;
      if (!fits) track.setAttribute("data-overflow", "");
    }
    update();
    track.addEventListener("scroll", update, { passive: true });
    const stopObserving = observeResize([track, ...track.querySelectorAll(SEGMENT_SELECTOR)], () => {
      // Options grow when the web font arrives, and push the selected one out of sight.
      if (track.hasAttribute("data-overflow") && Math.abs(track.scrollLeft - shownAt.current) <= 1) {
        revealSelected(track);
        shownAt.current = track.scrollLeft;
      }
      update();
    });
    return () => {
      track.removeEventListener("scroll", update);
      stopObserving();
    };
  }, deps);

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || !state.overflow || state === UNMEASURED) return;
    revealSelected(track);
    shownAt.current = track.scrollLeft;
  }, [value, state.overflow, state.rtl, state === UNMEASURED]);

  return state;
}

/**
 * An exclusive switch for how the same data is shown: Board/List, Day/Week/Month,
 * or chart type. Use Tabs when each choice owns a panel of content, Switch for on/off,
 * and Select when there are more than about five choices. Tab reaches the chosen
 * option and the arrow keys choose the next one, so `onChange` runs for each option
 * passed on the way; `keyboardActivation="manual"` waits for Space or Enter. Inside
 * a Toolbar the arrow keys always move only the focus. When the options
 * are wider than the room available, the track scrolls sideways with a fade at
 * each edge that hides more, and keeps the selected choice in view.
 */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  "aria-label": ariaLabel,
  size = "md",
  emphasis = "neutral",
  iconOnly = false,
  hideLabelsBelow,
  keyboardActivation = "automatic",
  className,
}: SegmentedControlProps<T>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const { box, animated } = useSegmentIndicator(trackRef, SEGMENT_SELECTOR, [value, options.length, size, iconOnly, hideLabelsBelow]);
  const overflow = useTrackOverflow(trackRef, value, [options.length, size, iconOnly, hideLabelsBelow]);
  useScrollFade(trackRef, "x", overflow.overflow);

  const enabled = options.filter((option) => !option.isDisabled);
  // One Tab stop, as in every radio group: the chosen option, or the first one while nothing is chosen.
  const tabStop = (enabled.find((option) => option.value === value) ?? enabled[0])?.value;

  // The radio group pattern, which React Aria's ToggleButtonGroup leaves out. A Toolbar around it handles the keys first.
  function chooseNext(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false;
    const horizontal = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const vertical = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    const step = vertical || (directionOf(event.currentTarget) === "rtl" ? -horizontal : horizontal);
    if (!step) return false;
    const segments = [...event.currentTarget.querySelectorAll<HTMLElement>(SEGMENT_SELECTOR)].filter((_, index) => !options[index]?.isDisabled);
    const from = segments.indexOf(event.target as HTMLElement);
    if (from < 0) return false;
    const to = (from + step + segments.length) % segments.length;
    event.preventDefault();
    event.stopPropagation();
    segments[to]!.focus();
    const next = enabled[to]!.value;
    if (next !== value) onChange(next);
    return true;
  }

  return (
    <ToggleButtonGroup
      ref={trackRef}
      render={keyboardActivation === "manual" ? undefined : ({ onKeyDownCapture, ...props }) => (
        <div {...props} onKeyDownCapture={(event) => { if (!chooseNext(event)) onKeyDownCapture?.(event); }} />
      )}
      data-slot="segmented-control"
      data-emphasis={emphasis}
      aria-label={ariaLabel}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={new Set([value])}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next !== undefined && next !== value) onChange(next as T);
      }}
      // `relative isolate` anchors the sliding pill; `data-pill` tells the options it now paints the raised surface.
      data-pill={box ? "" : undefined}
      data-overflow={overflow.overflow ? "" : undefined}
      data-overflow-start={overflow.start ? "" : undefined}
      data-overflow-end={overflow.end ? "" : undefined}
      className={cn(
        segmentStyles.track,
        "group/segments relative isolate",
        "data-overflow:scroll-fade-x data-overflow:overflow-x-auto data-overflow:overscroll-x-contain data-overflow:[scrollbar-width:none] data-overflow:[&::-webkit-scrollbar]:hidden",
        // A scrolling track cuts off what sticks out, so there the area to press fills the track.
        emphasis === "primary" ? "data-overflow:[--touch-reach:var(--size-step-1)]" : "data-overflow:[--touch-reach:var(--size-step-0-5)]",
        emphasis === "primary" && "gap-1 rounded-control border border-border p-1",
        className,
      )}
    >
      <SegmentIndicator box={box} animated={animated} slot="segmented-control-indicator" className={emphasis === "primary" ? "rounded-control bg-primary" : undefined} />
      {options.map((option) => {
        const button = (
          <ToggleButton
            key={option.value}
            id={option.value}
            aria-label={iconOnly ? option.label : undefined}
            isDisabled={option.isDisabled}
            excludeFromTabOrder={option.value !== tabStop}
            data-slot="segmented-control-option"
            className={cn(...segmentStyles.segment, segmentStyles.sizes[size], "group-data-overflow/segments:focus-visible:ring-inset",
              emphasis === "primary" && "rounded-control selected:bg-primary selected:text-primary-foreground selected:font-semibold")}
          >
            <OptionItemContent inheritIconColor={emphasis === "primary"} presentation="value" label={option.label} leading={option.leading} hideLabel={iconOnly} labelClassName={hideLabelsBelow ? HIDDEN_LABEL[hideLabelsBelow] : undefined} />
          </ToggleButton>
        );
        return iconOnly ? <Tooltip key={option.value} content={option.label}>{button}</Tooltip> : button;
      })}
    </ToggleButtonGroup>
  );
}
