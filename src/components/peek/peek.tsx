"use client";

import type { Complete, NeedsOpenHandler } from "../../lib/complete-props";
import { useKitMessages } from "../../providers/kit-messages";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type ReactElement,
} from "react";
import { createPortal } from "react-dom";
import { OverlayTriggerStateContext } from "react-aria-components";
import { cn } from "../../lib/cn";
import { surfaceTier } from "../../lib/surface-styles";
import { LayerDialog } from "../../lib/layer-dialog";
import { ModalPortalProvider } from "../../lib/modal-portal";
import { springs } from "../../motion";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { useOverlayState } from "../../lib/overlay-state";
import { currentOpeners, focusOpener, openersOf, rememberOpeners } from "../../lib/openers";
import { getTabbables } from "../../lib/tabbable";
import { useMediaQuery } from "../../lib/use-media-query";
import { observeResize } from "../../lib/use-resize-observer";
import { inertCoveredControls, inertEverythingElse, isOverlayAbovePeek, reachablePageControls, releaseInert } from "./peek-containment";
import {
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../dialog/dialog";
import { DialogDescriptionProvider, useDescriptionWiring } from "../../lib/dialog-description";
const MIN_WIDTH_PX = 320;
const MAX_WIDTH_RATIO = 0.9;
const RESIZE_STEP_PX = 24;
/** A Peek this close to the viewport width (px) counts as full width, and is modal. */
const FULL_WIDTH_TOLERANCE_PX = 2;
const WIDTHS = {
  default: "--peek-width-default",
  sm: "--record-drawer-width-sm",
  md: "--record-drawer-width-md",
  record: "--record-drawer-width",
} as const;

/** The drawer inset (the app shell inset when one is set), so Peek floats like a Sheet; `--peek-inset` overrides it. */
const PEEK_INSET = "var(--peek-inset, var(--drawer-inset))";

export interface PeekProps {
  /** The panel's content. */
  children?: ReactNode;
  /** Open state, when the app controls it. */
  isOpen?: boolean;
  /** Starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Fires after the close slide-out finishes. Keep the Peek mounted until then so exit motion can play. */
  onExitComplete?: () => void;
  /** Accessible name when there is no PeekTitle. */
  "aria-label"?: string;
  /**
   * Cookie name used to remember the peek width across sessions
   * (e.g. `"revido-peek-width"`). Omit to skip persistence.
   */
  widthCookie?: string;
  /** Initial width from Kit layout tokens, before optional user resizing. The record sizes (`sm`, `md`, `record`) fill a phone. */
  size?: keyof typeof WIDTHS;
  /** Controlled expanded (full-width) state. */
  expanded?: boolean;
  /** Starts expanded, when uncontrolled. */
  defaultExpanded?: boolean;
  /** Called when the panel expands or shrinks. */
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
}

function readCookieWidth(name: string | undefined, fallback: number): number {
  if (!name || typeof document === "undefined") return fallback;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  const parsed = match ? Number.parseInt(decodeURIComponent(match[1]!), 10) : NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
}

function writeCookieWidth(name: string | undefined, width: number) {
  if (!name || typeof document === "undefined") return;
  const maxAge = 60 * 60 * 24 * 365;
  document.cookie = `${name}=${encodeURIComponent(String(Math.round(width)))}; path=/; max-age=${maxAge}; samesite=lax`;
}

/** Elements that handle Enter themselves; Peek only expands when Enter lands elsewhere. */
const PEEK_INTERACTIVE_TARGETS =
  'a,button,input,textarea,select,[contenteditable="true"],[role="button"],[role="link"],[role="checkbox"],[role="radio"],[role="switch"],[role="combobox"],[role="textbox"],[role="row"],[role="option"],[role="menuitem"],[role="tab"]';

/**
 * Record peek: springs in from the right beside the page, drag (or ←/→ on the
 * handle) resizes it, width is remembered in a cookie, Enter expands to full
 * width when focus is inside.
 *
 * Focus containment: page controls that sit under the Peek are made `inert`, so
 * Tab never lands on something you cannot see. A partial-width Peek leaves the
 * visible rest of the page usable, also the free part of a page-wide list (Tab
 * from its last control returns to the opener). When the Peek is as wide as the viewport it is modal: `aria-modal`,
 * the rest of the app is `inert`, and Tab wraps inside it. Escape and the close
 * button return focus to the opener.
 *
 * Floats inset from the viewport like the dashboard content panel (`--shell-inset`
 * / `--peek-inset`), with dialog radius and shadow. With `--drawer-flush: 1`, for
 * example only on phones, it goes from edge to edge: no gap, corners or border.
 * Expanded mode keeps the same inset on all sides. Compose with PeekHeader /
 * PeekTitle / PeekBody / PeekFooter. For modal forms use Sheet.
 */
export function Peek<P extends PeekProps>(props: Pick<PeekProps, "children"> & Complete<P, PeekProps, NeedsOpenHandler<P>>): ReactElement | null;
export function Peek({
  children,
  isOpen,
  defaultOpen,
  onOpenChange,
  onExitComplete,
  "aria-label": ariaLabel,
  widthCookie,
  size = "default",
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  className,
}: PeekProps) {
  const t = useKitMessages();
  const state = useOverlayState({ isOpen, defaultOpen, onOpenChange });
  const reduceMotion = useReducedMotion();
  const { describedBy, value } = useDescriptionWiring();
  const panelRef = useRef<HTMLDivElement>(null);
  const [portalHost, setPortalHost] = useState<Element | null>(null);
  const setPanelRef = useCallback((element: HTMLDivElement | null) => {
    panelRef.current = element;
    setPortalHost(element);
  }, []);
  const [mounted, setMounted] = useState(false);
  const [width, setWidth] = useState<number | null>(null);
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const [fullWidth, setFullWidth] = useState(false);
  const panelId = useId();
  const openersRef = useRef<readonly HTMLElement[]>([]);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  /** Children of `<body>` when the peek opened: the page. Anything added later is an overlay above it. */
  const pageRootsRef = useRef<ReadonlySet<Element>>(new Set());
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(defaultExpanded);
  const expanded = expandedProp ?? uncontrolledExpanded;
  const setExpanded = useCallback(
    (next: boolean) => {
      if (expandedProp === undefined) setUncontrolledExpanded(next);
      onExpandedChange?.(next);
    },
    [expandedProp, onExpandedChange],
  );

  // What a narrow record would leave of a phone is a strip that nobody can use.
  const fillsPhone = useMediaQuery("(width < 40rem)") && size !== "default";
  const fills = expanded || fillsPhone;

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    setWidth(readCookieWidth(widthCookie, 0) || null);
  }, [widthCookie, size]);

  useEffect(() => {
    if (!state.isOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (panelRef.current?.contains(event.target as Node)) state.close();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [state]);

  // Remember what had focus before the peek took it, to give it back on close.
  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (target !== document.body && !panelRef.current?.contains(target)) lastFocusedRef.current = target;
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, []);
  // Read while rendering: a field with `autoFocus` has already taken focus when effects run.
  const [opened, setOpened] = useState<{ isOpen: boolean; openers: readonly HTMLElement[] }>({ isOpen: false, openers: [] });
  if (opened.isOpen !== state.isOpen) setOpened({ isOpen: state.isOpen, openers: state.isOpen ? currentOpeners() : opened.openers });
  useIsomorphicLayoutEffect(() => {
    if (!state.isOpen) return;
    const last = panelRef.current?.contains(lastFocusedRef.current) ? null : lastFocusedRef.current;
    openersRef.current = opened.openers.length > 0 ? opened.openers : openersOf(last);
    if (panelRef.current) rememberOpeners(panelRef.current, openersRef.current);
    pageRootsRef.current = new Set(Array.from(document.body.children).filter((child) => child !== panelRef.current));
  }, [state.isOpen, opened.openers]);
  // Is the peek as wide as the viewport? Then it is modal.
  useIsomorphicLayoutEffect(() => {
    const panel = panelRef.current;
    if (!state.isOpen || !panel) return;
    const measure = () => {
      setMeasuredWidth(panel.offsetWidth);
      // Full width means as wide as the viewport allows: the panel floats inset from both edges, so that inset
      // (`right`, a px value on a fixed box) is not available width.
      const inset = Number.parseFloat(window.getComputedStyle(panel).right) || 0;
      setFullWidth(panel.offsetWidth >= window.innerWidth - 2 * inset - FULL_WIDTH_TOLERANCE_PX);
    };
    measure();
    const stopObserving = observeResize([panel], measure);
    window.addEventListener("resize", measure);
    return () => {
      stopObserving();
      window.removeEventListener("resize", measure);
      setFullWidth(false);
    };
  }, [state.isOpen, portalHost]);

  // Keep focus off controls the peek covers. Full width: the whole app is inert, except its toasts.
  useEffect(() => {
    const panel = portalHost as HTMLElement | null;
    if (!state.isOpen || !panel) return;
    const made = new Set<Element>();
    const dialog = panel.querySelector('[role="dialog"]');
    if (fullWidth) dialog?.setAttribute("aria-modal", "true");
    let frame = 0;
    const apply = () => {
      frame = 0;
      if (fullWidth) inertEverythingElse(panel, made, pageRootsRef.current);
      else inertCoveredControls(panel, made, pageRootsRef.current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    // What is covered depends on positions only beside a partial-width Peek.
    if (!fullWidth) {
      window.addEventListener("resize", schedule);
      window.addEventListener("scroll", schedule, true);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
      dialog?.removeAttribute("aria-modal");
      releaseInert(made);
    };
  }, [state.isOpen, portalHost, fullWidth, measuredWidth]);

  // Declared after the containment effect on purpose: on close its cleanup runs
  // second, once the page is no longer inert, so the opener can take focus back.
  useEffect(() => {
    if (!state.isOpen) return;
    return () => {
      const active = document.activeElement;
      const focusIsLost = !active || active === document.body || panelRef.current?.contains(active);
      if (focusIsLost) focusOpener(openersRef.current);
    };
  }, [state.isOpen]);

  // Tab never leaves the peek for BODY or a covered control: wrap, or hand focus to the page.
  useEffect(() => {
    if (!state.isOpen) return;
    let moving = 0;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || event.ctrlKey || event.altKey || event.metaKey || event.defaultPrevented) return;
      const panel = panelRef.current;
      if (!panel) return;
      const target = event.target as HTMLElement;
      const inside = panel.contains(target);
      const dialog = panel.querySelector<HTMLElement>('[role="dialog"]');
      const inPeek = getTabbables(panel);
      if (!inPeek.length) return;
      const firstInPeek = inPeek[0]!;
      const lastInPeek = inPeek[inPeek.length - 1]!;
      const go = (element: HTMLElement) => {
        event.preventDefault();
        // With its choices open, a combobox takes the marked one on Tab. It has to see the key before the focus goes.
        if (target.matches('[role="combobox"][aria-expanded="true"]')) {
          // Unless the choice closes the Peek.
          moving = window.setTimeout(() => element.focus());
          return;
        }
        // A list handles Tab too, and would take the focus back to itself.
        event.stopPropagation();
        element.focus();
      };
      // A dialog, menu or toast above the peek owns focus: never wrap Tab out of it.
      if (isOverlayAbovePeek(target, panel, pageRootsRef.current)) return;
      if (!inside) {
        if (fullWidth) return;
        const page = reachablePageControls(panel, pageRootsRef.current);
        if (event.shiftKey && (target === document.body || target === page[0])) go(lastInPeek);
        else if (!event.shiftKey && target === page[page.length - 1]) go(firstInPeek);
        return;
      }
      if (event.shiftKey && (target === firstInPeek || target === dialog)) {
        if (fullWidth) return go(lastInPeek);
        const page = reachablePageControls(panel, pageRootsRef.current);
        return go(page[page.length - 1] ?? lastInPeek);
      }
      if (!event.shiftKey && target === lastInPeek) {
        if (fullWidth) return go(firstInPeek);
        const opener = openersRef.current.find((each) => each.isConnected);
        const openerReachable = opener?.isConnected && !opener.closest("[inert]") && opener.getClientRects().length > 0;
        go(openerReachable ? opener! : (reachablePageControls(panel, pageRootsRef.current)[0] ?? firstInPeek));
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.clearTimeout(moving);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [state.isOpen, fullWidth]);

  // Enter expands/collapses when focus is inside the peek (not in a field).
  useEffect(() => {
    if (!state.isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" || event.defaultPrevented || event.isComposing) return;
      if (!panelRef.current?.contains(event.target as Node)) return;
      const target = event.target as HTMLElement;
      // Enter on a link, button, field, row or option belongs to that element.
      if (target.isContentEditable || target.closest(PEEK_INTERACTIVE_TARGETS)) return;
      event.preventDefault();
      setExpanded(!expanded);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [state.isOpen, expanded, setExpanded]);

  const onResizePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = width ?? panelRef.current?.getBoundingClientRect().width ?? 0;
    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);
    const onMove = (moveEvent: PointerEvent) => {
      const delta = startX - moveEvent.clientX;
      const max = window.innerWidth * MAX_WIDTH_RATIO;
      setWidth(Math.min(max, Math.max(MIN_WIDTH_PX, startWidth + delta)));
    };
    // A touch drag the browser takes over ends in `pointercancel`, never `pointerup`.
    const onEnd = (endEvent: PointerEvent) => {
      if (handle.hasPointerCapture?.(endEvent.pointerId)) handle.releasePointerCapture(endEvent.pointerId);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onEnd);
      document.removeEventListener("pointercancel", onEnd);
      setWidth((current) => {
        if (current !== null) writeCookieWidth(widthCookie, current);
        return current;
      });
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onEnd);
    document.addEventListener("pointercancel", onEnd);
  };

  // Same spring for enter and exit so close mirrors open (slide from/to the right).
  const maxWidthPx = Math.max(MIN_WIDTH_PX, Math.floor((typeof window === "undefined" ? 0 : window.innerWidth) * MAX_WIDTH_RATIO));
  const transition = reduceMotion ? { duration: 0 } : springs.panel;
  const style = {
    "--panel-inset": PEEK_INSET,
    // direction-exception: expanding Peek reaches the physical left screen edge
    left: fills ? "var(--panel-left)" : undefined,
    width: fills ? undefined : width === null ? `var(${WIDTHS[size]})` : `${width}px`,
    maxWidth: fills ? undefined : "calc(100% - 2 * var(--panel-gap))",
  } as CSSProperties;

  if (!mounted) return null;

  return createPortal(
    <OverlayTriggerStateContext.Provider value={state}>
      <DialogDescriptionProvider value={value}>
        <AnimatePresence onExitComplete={onExitComplete}>
          {state.isOpen ? (
            <m.div
              ref={setPanelRef}
              key="peek"
              id={panelId}
              data-slot="peek"
              data-expanded={expanded || undefined}
              data-inset=""
              className={cn(
                // `overflow-clip`, not `overflow-hidden`: floating children (Popover, Select, Menu…) portal into this
                // panel, and a hidden-overflow box is still a scroll container, so focus or scrollIntoView on an
                // overlay reaching past the bottom edge scrolled the whole drawer away. A clipped box never scrolls.
                `screen-insets fixed z-modal flex max-w-full flex-col overflow-clip ${surfaceTier.overlay} text-body text-popover-foreground shadow-dialog outline-none`,
                // A floating panel (inset, border, dialog corners), on phones and expanded too. Edge to edge only with `--drawer-flush: 1`.
                "panel-insets top-(--panel-top) bottom-(--panel-bottom) rounded-(--panel-radius) border-(length:--panel-line) border-border pt-(--panel-pad-top) pb-(--panel-pad-bottom)",
                // direction-exception: Peek is anchored to the physical right screen edge
                "right-(--panel-right) pr-(--panel-pad-right)",
                fills &&
                  // direction-exception: expanding Peek reaches the physical left screen edge
                  "pl-(--panel-pad-left)",
                className,
              )}
              style={style}
              initial={{ x: "110%" }}
              animate={{ x: 0 }}
              exit={{ x: "110%" }}
              transition={transition}
            >
              <ModalPortalProvider panel={portalHost}>
              <LayerDialog
                aria-label={ariaLabel}
                aria-describedby={describedBy}
                className="flex h-full min-h-0 flex-col outline-none"
              >
                {/* Inside the dialog, or a screen reader that reads the dialog does not reach it. It is placed against the panel. */}
                {!fills && !fullWidth ? (
                  <div
                    role="separator"
                    aria-orientation="vertical"
                    aria-label={t("Resize peek")}
                    aria-controls={panelId}
                    aria-valuemin={MIN_WIDTH_PX}
                    aria-valuemax={maxWidthPx}
                    aria-valuenow={Math.min(maxWidthPx, Math.max(MIN_WIDTH_PX, Math.round(measuredWidth || width || MIN_WIDTH_PX)))}
                    data-slot="peek-resize"
                    tabIndex={0}
                    className={cn(

                      // direction-exception: peek resizes from the physical left edge

                      // position-exception: resize handle overlaps the Peek edge
                      "absolute top-0 left-0 z-raised h-full w-(--size-step-1-5) -translate-x-1/2 touch-none cursor-col-resize outline-none transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none",
                      // position-exception: the after pseudo-element widens the drag target past the visible edge
                      "after:absolute after:inset-y-0 after:-inset-x-1 after:content-['']",
                      "hover:bg-primary/40 active:bg-primary focus-visible:bg-primary focus-visible:ring-2 focus-visible:ring-ring",
                    )}
                    onPointerDown={onResizePointerDown}
                    onKeyDown={(event) => {
                      const direction = event.key === "ArrowLeft" ? 1 : event.key === "ArrowRight" ? -1 : 0;
                      if (!direction) return;
                      event.preventDefault();
                      const current = width ?? (panelRef.current?.getBoundingClientRect().width || MIN_WIDTH_PX);
                      const next = Math.min(maxWidthPx, Math.max(MIN_WIDTH_PX, current + direction * RESIZE_STEP_PX));
                      setWidth(next);
                      writeCookieWidth(widthCookie, next);
                    }}
                  />
                ) : null}
                {children}
              </LayerDialog>
              </ModalPortalProvider>
            </m.div>
          ) : null}
        </AnimatePresence>
      </DialogDescriptionProvider>
    </OverlayTriggerStateContext.Provider>,
    document.body,
  );
}

/** Top row of a Peek: the title, the description and the actions beside them. */
export const PeekHeader = DialogHeader;
/** Names the record in a Peek, and names the panel for screen readers. */
export const PeekTitle = DialogTitle;
/** One line under the title of a Peek, read out as its description. */
export const PeekDescription = DialogDescription;
/** The content of a Peek. It scrolls, while the header and the footer stay in view. */
export const PeekBody = DialogBody;
/** Actions at the bottom of a Peek, under a line: open the full record, or save. */
export function PeekFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <DialogFooter className={cn("border-t border-border-subtle pt-3 pb-3", className)} {...props} />;
}
/** A button that closes the Peek, for a Cancel or Done in its footer. */
export const PeekClose = DialogClose;

/** Read a peek width cookie on the server (for SSR default width). */
export function peekWidthFromCookie(
  cookieHeader: string | undefined,
  name: string,
  fallback = 0,
): number {
  if (!cookieHeader) return fallback;
  const match = cookieHeader.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  const parsed = match ? Number.parseInt(decodeURIComponent(match[1]!), 10) : NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
}
