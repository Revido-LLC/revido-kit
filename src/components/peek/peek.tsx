"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ContextType,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Dialog as AriaDialog, OverlayTriggerStateContext } from "react-aria-components";
import { cn } from "../../lib/cn";
import { surfaceTier } from "../../lib/surface-styles";
import { ModalPortalContext } from "../../lib/overlay";
import { springs } from "../../motion";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { getTabbables } from "../../lib/tabbable";
import { PEEK_SWITCH_ATTRIBUTE, useOutsidePressDismiss, type PeekInteractOutsideEvent } from "../../lib/use-outside-press";
import { inertCoveredControls, inertEverythingElse, isOverlayAbovePeek, reachablePageControls, releaseInert } from "./peek-containment";
import {
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogDescriptionProvider,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  useDescriptionWiring,
} from "../dialog/dialog";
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

/** Matches the app shell inset when `--shell-inset` is set; falls back for Kit demos. */
const PEEK_INSET = "var(--peek-inset, var(--shell-inset, 0px))";

type OverlayState = NonNullable<ContextType<typeof OverlayTriggerStateContext>>;

export { PEEK_SWITCH_ATTRIBUTE, type PeekInteractOutsideEvent };

export interface PeekProps {
  /** Content rendered inside the peek; provide it when composing its body or slots. */
  children?: ReactNode;
  /** Controlled open for the peek; provide it when the application owns this state. */
  isOpen?: boolean;
  /** Initial uncontrolled open for the peek; use it when the application does not control subsequent changes. */
  defaultOpen?: boolean;
  /** Receive open changes from the peek; use it to synchronize controlled state. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Fires after the close slide-out finishes. Keep the Peek mounted until then so exit motion can play. */
  onExitComplete?: () => void;
  /**
   * Pressing outside the Peek closes it (mouse or touch, on the page beside it or the inset around it); Escape inside
   * it closes too. Presses inside the Peek, inside menus, selects, popovers, tooltips, toasts and dialogs it opened,
   * on controls marked `data-peek-switch`, or that end a drag or text selection are not outside. While a select or menu
   * of the Peek is open the press closes that first and the Peek stays. Set `false` for a drawer that holds unsaved
   * work you do not want a stray click to reach, or guard with `onInteractOutside`.
   * @default true
   */
  dismissOnOutsidePress?: boolean;
  /**
   * Called before an outside press dismisses the Peek. Call `event.preventDefault()` to keep it open, for example
   * while a form is dirty or to ask "Discard changes?" first, then close through your own state.
   */
  onInteractOutside?: (event: PeekInteractOutsideEvent) => void;
  /** Accessible name when there is no PeekTitle. */
  "aria-label"?: string;
  /**
   * Cookie name used to remember the peek width across sessions
   * (e.g. `"revido-peek-width"`). Omit to skip persistence.
   */
  widthCookie?: string;
  /** Initial width from Kit layout tokens, before optional user resizing. */
  size?: keyof typeof WIDTHS;
  /** Controlled expanded (full-width) state. */
  expanded?: boolean;
  /** Initial uncontrolled expanded for the peek; use it when the application does not control subsequent changes. */
  defaultExpanded?: boolean;
  /** Receive expanded changes from the peek; use it to synchronize controlled state. */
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

function usePeekState({
  isOpen,
  defaultOpen,
  onOpenChange,
}: Pick<PeekProps, "isOpen" | "defaultOpen" | "onOpenChange">): OverlayState {
  const context = useContext(OverlayTriggerStateContext);
  const [uncontrolled, setUncontrolled] = useState(defaultOpen ?? false);
  const useLocal = isOpen !== undefined || defaultOpen !== undefined || !context;
  if (!useLocal) return context;
  const open = isOpen ?? uncontrolled;
  const setOpen = (next: boolean) => {
    if (isOpen === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };
  return {
    isOpen: open,
    setOpen,
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!open),
    point: null,
    setPoint: () => {},
  };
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
 * visible rest of the page usable (Tab from its last control returns to the
 * opener). When the Peek is as wide as the viewport it is modal: `aria-modal`,
 * the rest of the app is `inert`, and Tab wraps inside it. Escape and the close
 * button return focus to the opener.
 *
 * Floats inset from the viewport like the dashboard content panel (`--shell-inset`
 * / `--peek-inset`), with card radius and shadow — not flush full-bleed.
 * Expanded mode keeps the same inset on all sides. Compose with PeekHeader /
 * PeekTitle / PeekBody / PeekFooter. For modal forms use Sheet.
 */
export function Peek({
  children,
  isOpen,
  defaultOpen,
  onOpenChange,
  onExitComplete,
  dismissOnOutsidePress = true,
  onInteractOutside,
  "aria-label": ariaLabel,
  widthCookie,
  size = "default",
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  className,
}: PeekProps) {
  const t = useKitMessages();
  const state = usePeekState({ isOpen, defaultOpen, onOpenChange });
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
  const openerRef = useRef<HTMLElement | null>(null);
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

  // Pressing outside dismisses (see useOutsidePressDismiss for what is not outside).
  useOutsidePressDismiss({ isOpen: state.isOpen, enabled: dismissOnOutsidePress, panelRef, pageRootsRef, onDismiss: state.close, onInteractOutside });

  // Remember what had focus before the peek took it, to give it back on close.
  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (target !== document.body && !panelRef.current?.contains(target)) lastFocusedRef.current = target;
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, []);
  useIsomorphicLayoutEffect(() => {
    if (!state.isOpen) return;
    const active = document.activeElement as HTMLElement | null;
    openerRef.current = active && active !== document.body ? active : lastFocusedRef.current;
    pageRootsRef.current = new Set(Array.from(document.body.children).filter((child) => child !== panelRef.current));
  }, [state.isOpen]);
  // Is the peek as wide as the viewport? Then it is modal.
  useIsomorphicLayoutEffect(() => {
    const panel = panelRef.current;
    if (!state.isOpen || !panel) return;
    const measure = () => {
      setMeasuredWidth(panel.offsetWidth);
      setFullWidth(panel.offsetWidth >= window.innerWidth - FULL_WIDTH_TOLERANCE_PX);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      setFullWidth(false);
    };
  }, [state.isOpen, portalHost]);

  // Keep focus off controls the peek covers. Full width: the whole app is inert.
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
    if (!fullWidth) observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);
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
      const opener = openerRef.current;
      const active = document.activeElement;
      const focusIsLost = !active || active === document.body || panelRef.current?.contains(active);
      if (opener?.isConnected && focusIsLost) opener.focus();
    };
  }, [state.isOpen]);

  // Tab never leaves the peek for BODY or a covered control: wrap, or hand focus to the page.
  useEffect(() => {
    if (!state.isOpen) return;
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
        const opener = openerRef.current;
        const openerReachable = opener?.isConnected && !opener.closest("[inert]") && opener.getClientRects().length > 0;
        go(openerReachable ? opener! : (reachablePageControls(panel, pageRootsRef.current)[0] ?? firstInPeek));
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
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
    const onUp = (upEvent: PointerEvent) => {
      handle.releasePointerCapture(upEvent.pointerId);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      setWidth((current) => {
        if (current !== null) writeCookieWidth(widthCookie, current);
        return current;
      });
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  };

  // Same spring for enter and exit so close mirrors open (slide from/to the right).
  const maxWidthPx = Math.max(MIN_WIDTH_PX, Math.floor((typeof window === "undefined" ? 0 : window.innerWidth) * MAX_WIDTH_RATIO));
  const transition = reduceMotion ? { duration: 0 } : springs.panel;
  const style = {
    top: PEEK_INSET,
    // direction-exception: Peek is anchored to the physical right screen edge
    right: PEEK_INSET,
    bottom: PEEK_INSET,
    // direction-exception: expanding Peek reaches the physical left screen edge
    left: expanded ? PEEK_INSET : undefined,
    width: expanded ? undefined : width === null ? `var(${WIDTHS[size]})` : `${width}px`,
    maxWidth: expanded ? undefined : `calc(100% - 2 * ${PEEK_INSET})`,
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
                `fixed z-modal flex max-w-full flex-col overflow-hidden ${surfaceTier.overlay} text-body text-popover-foreground shadow-dialog outline-none`,
                "border border-border md:rounded-dialog",

                // direction-exception: peek resizes from the physical left edge
                "max-md:border-l max-md:border-y-0 max-md:border-r-0 max-md:rounded-none",
                className,
              )}
              style={style}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={transition}
            >
              {!expanded && !fullWidth ? (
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
                    "absolute top-0 left-0 z-raised h-full w-(--size-step-1-5) -translate-x-1/2 cursor-col-resize outline-none",
                    "hover:bg-primary/40 focus-visible:bg-primary focus-visible:ring-3 focus-visible:ring-ring/35",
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
              <ModalPortalContext.Provider value={portalHost}>
              <AriaDialog
                aria-label={ariaLabel}
                aria-describedby={describedBy}
                className="flex h-full min-h-0 flex-col outline-none"
              >
                {children}
              </AriaDialog>
              </ModalPortalContext.Provider>
            </m.div>
          ) : null}
        </AnimatePresence>
      </DialogDescriptionProvider>
    </OverlayTriggerStateContext.Provider>,
    document.body,
  );
}

export const PeekHeader = DialogHeader;
export const PeekTitle = DialogTitle;
export const PeekDescription = DialogDescription;
export const PeekBody = DialogBody;
export function PeekFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <DialogFooter className={cn("border-t border-border-subtle pt-3 pb-3", className)} {...props} />;
}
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
