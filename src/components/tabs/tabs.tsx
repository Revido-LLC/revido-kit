"use client";

import { ChevronDown } from "lucide-react";
import {
  Children, Fragment, createContext, isValidElement, memo, useCallback, useContext,
  useEffect, useId, useMemo, useReducer, useRef, useState, type ComponentPropsWithRef, type MouseEvent as ReactMouseEvent, type ReactElement, type ReactNode, type Ref, type RefObject, type SyntheticEvent,
} from "react";
import { flushSync } from "react-dom";
import {
  CollectionRendererContext,
  DefaultCollectionRenderer,
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  TabListStateContext,
  type Key,
  type TabListProps as AriaTabListProps,
  type TabPanelProps as AriaTabPanelProps,
  type TabProps as AriaTabProps,
  type TabsProps as AriaTabsProps,
} from "react-aria-components";
import { OptionItemContent } from "../option/option-item-content";
import type { OptionLeading } from "../option/option";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { interactiveMotion } from "../../lib/surface-styles";
import { Menu, MenuItem } from "../menu/menu";
import { SegmentIndicator, useSegmentIndicator } from "../../lib/segment-indicator";
import { segmentStyles } from "../../lib/segment-styles";
import { PageGutterBoundary } from "../../lib/page-gutter";

type TabsSize = "sm" | "md";

const SizeContext = createContext<{ size: TabsSize; variant: "primary" | "secondary" }>({ size: "md", variant: "primary" });
const secondaryTabStyles = "rounded-none font-normal border-b-2 border-transparent selected:border-foreground group-data-pill/segments:selected:border-transparent hover:not-selected:bg-transparent selected:bg-transparent selected:font-medium selected:shadow-none";
const SEGMENT_SELECTOR = '[data-slot="tab"]';
const MORE_KEY = "__kit_tabs_more__";
/**
 * Renders the tabs again only for a new collection. Right after hydration React Aria empties the collection it
 * built for the server render in place and renders once more before it has the next one. That removed every tab
 * and added a new one, so a press begun on a tab at that moment never became a click.
 */
const tabRenderer: typeof DefaultCollectionRenderer = {
  ...DefaultCollectionRenderer,
  CollectionRoot: memo(DefaultCollectionRenderer.CollectionRoot, (previous, next) => previous.collection === next.collection),
};
const OverflowContext = createContext<{
  selectedKey: Key | null | undefined;
  select: (key: Key) => void;
  collapsed: Key[];
  setCollapsed: (keys: Key[]) => void;
  triggerRef: RefObject<HTMLDivElement | null>;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  /** Mounted `TabPanel` ids. A tab without one (a filter, a link) must not point at a panel that isn't there. */
  panels: ReadonlySet<Key>;
  registerPanel: (id: Key) => () => void;
} | null>(null);

export interface TabsProps extends Omit<AriaTabsProps, "className" | "orientation"> {
  /** `md` (default) is 32px tall like a control; `sm` 28px for toolbars and panels. */
  size?: TabsSize;
  /** `secondary` is second-level navigation beneath primary tabs; never the only tab row. */
  variant?: "primary" | "secondary";
  className?: string;
}

/**
 * Segmented tabs — the one tab system in the Kit: a pill track with the
 * selected tab raised. Switches between views of the same object (Overview /
 * Activity / Files) or filters a list. `secondary` is quiet second-level
 * navigation beneath primary tabs (a month or sub-section switch); never use
 * it as the only tab row. For alternate presentations of the
 * same data with no panels (Board / List), use SegmentedControl.
 *
 * Compose `TabList` + `Tab` (+ `TabPanel` when tabs swap content). Arrow keys
 * move between tabs. Not for page navigation between routes — pass `href` on
 * `Tab` only when each tab is a URL; not for on/off settings (use Switch).
 * @whenToUse Up to ~7 primary sections; the rest go in More.
 */
export function Tabs({ size = "md", variant = "primary", className, selectedKey, defaultSelectedKey, onSelectionChange, ...props }: TabsProps) {
  const [uncontrolledKey, setUncontrolledKey] = useState(defaultSelectedKey);
  const [collapsed, setCollapsedKeys] = useState<Key[]>([]);
  const [isOpen, setOpen] = useState(false);
  const [panels, setPanels] = useState<ReadonlySet<Key>>(() => new Set());
  const registerPanel = useCallback((id: Key) => {
    setPanels((current) => new Set(current).add(id));
    return () => setPanels((current) => { const next = new Set(current); next.delete(id); return next; });
  }, []);
  const triggerRef = useRef<HTMLDivElement>(null);
  const key = selectedKey !== undefined ? selectedKey : uncontrolledKey;
  const select = useCallback((next: Key) => {
    // Focusing More must not change the current section or show an empty panel.
    if (next === MORE_KEY) return;
    if (selectedKey === undefined) setUncontrolledKey(next);
    onSelectionChange?.(next);
  }, [selectedKey, onSelectionChange]);
  const setCollapsed = useCallback((keys: Key[]) => {
    setCollapsedKeys((previous) => previous.length === keys.length && previous.every((value, index) => value === keys[index]) ? previous : keys);
  }, []);
  const overflow = useMemo(() => ({ selectedKey: key, select, collapsed, setCollapsed, triggerRef, isOpen, setOpen, panels, registerPanel }), [key, select, collapsed, setCollapsed, isOpen, panels, registerPanel]);
  return (
    <SizeContext.Provider value={{ size, variant }}>
      <OverflowContext.Provider value={overflow}>
        <PageGutterBoundary>
          <AriaTabs data-slot="tabs" data-size={size} className={cn("flex min-w-0 flex-col gap-3", className)} selectedKey={key} onSelectionChange={select} {...props} />
        </PageGutterBoundary>
      </OverflowContext.Provider>
    </SizeContext.Provider>
  );
}

/** A secondary section kept in More; hrefs use the Kit router. */
export interface TabOverflowItem {
  id: Key;
  label: ReactNode;
  leading?: OptionLeading;
  href?: string;
  target?: string;
  textValue?: string;
  isDisabled?: boolean;
  /** Primary notification dot on the menu row and More segment. */
  badge?: boolean;
  [attribute: `data-${string}`]: string | boolean | undefined;
}

/** Secondary sections and activation hooks for the More menu. */
export interface TabOverflow {
  /** Visible label while a primary section is selected. Defaults to More. */
  label?: string;
  /** Trigger/menu accessible name. Defaults to More sections. */
  "aria-label"?: string;
  /** These items always stay in the menu, even when the track has room. */
  items: readonly TabOverflowItem[];
  /** Called before activation; return false to cancel selection and navigation. */
  onAction?: (id: Key) => boolean | void;
}

export interface TabListProps<T extends object = object> extends Omit<AriaTabListProps<T>, "className"> {
  className?: string;
  /** Extra sections inside More. Trailing primary tabs also collapse automatically. */
  overflow?: TabOverflow;
}

function tabElements(children: ReactNode): ReactElement<TabProps>[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<TabProps>(child)) return [];
    return child.type === Fragment ? tabElements(child.props.children as ReactNode) : [child];
  });
}

function collapsedContent(tab: TabProps): { label: ReactNode; leading?: OptionLeading } {
  if (tab.leading) return { label: tab.children as ReactNode, leading: tab.leading };
  const parts = Children.toArray(tab.children as ReactNode);
  // Existing tabs compose a glyph followed by text. Lift that decorative glyph
  // into the shared slot when the tab moves into More, preserving rich labels.
  if (isValidElement(parts[0]) && parts.slice(1).some((part) => typeof part === "string" || typeof part === "number")) {
    return { label: parts.slice(1), leading: { kind: "icon", icon: parts[0] } };
  }
  return { label: tab.children as ReactNode };
}

function OverflowDot() {
  return <span aria-hidden="true" data-slot="tab-overflow-badge" className="size-(--size-step-1-5) shrink-0 rounded-pill bg-primary" />;
}

function cancelDisabledPress(event: SyntheticEvent<HTMLElement>) {
  // Capture runs before React Aria suppresses disabled presses. The custom
  // trigger and href guard must honor that state before changing selection.
  if (event.currentTarget.getAttribute("aria-disabled") !== "true") return false;
  event.preventDefault();
  event.stopPropagation();
  return true;
}

const pressTarget = (event: { target: unknown }) => (event.target as Element).closest(`a, button, [role="button"], ${SEGMENT_SELECTOR}`);

function sendVirtualClick(control: Element, { altKey, ctrlKey, metaKey, shiftKey }: Pick<MouseEvent, "altKey" | "ctrlKey" | "metaKey" | "shiftKey">) {
  control.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, altKey, ctrlKey, metaKey, shiftKey }));
}

/**
 * React Aria ignores a click whose press it did not see begin, and stops the link from opening too. That is a press
 * begun on the server-rendered tab and ended after hydration. It gets the click of assistive technology instead,
 * which React Aria takes as a whole press, so selection, the app's router and modifier keys work as always.
 * The click of a button or link inside a tab is not the tab's. A Kit `Button` there needs its own passed on,
 * unless it is disabled: React Aria would then hand the click to the tab.
 */
function completeEarlyPress(event: ReactMouseEvent<HTMLElement>) {
  const control = pressTarget(event);
  if (!control?.matches(`${SEGMENT_SELECTOR}, button[data-slot="button"]:not([aria-disabled="true"])`) || !event.isTrusted || event.detail === 0) return;
  event.preventDefault();
  event.stopPropagation();
  sendVirtualClick(control, event);
}

/**
 * The track holding the `Tab`s. Needs an `aria-label`. The selected pill (or
 * secondary underline) slides between tabs via `segment-indicator`.
 * Up to ~7 primary sections; the rest go in More. Use direct Tab children (or
 * an items render function) so trailing sections can move into the menu.
 */
export function TabList<T extends object>({ className, children, items, overflow, ...props }: TabListProps<T>) {
  const t = useKitMessages();
  const trackRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const widths = useRef(new Map<Key, number>());
  const availableWidth = useRef(0);
  // Never reset: only a press begun before hydration goes unseen, and any later press proves that one is over.
  const sawPressBegin = useRef(false);
  // The tab that had focus from before mount, until the strip is first measured.
  const earlyFocus = useRef<Key>(undefined);
  // While set, the strip stays as the server sent it: folding would take a tab from under a press begun before mount.
  const holdFolding = useRef(false);
  const [refolds, refold] = useReducer((count: number) => count + 1, 0);
  const menuId = useId();
  const { size, variant } = useContext(SizeContext);
  const context = useContext(OverflowContext)!;
  const { triggerRef, isOpen, setOpen, setCollapsed } = context;
  const state = useContext(TabListStateContext);
  const selectedKey = context.selectedKey ?? state?.selectedKey;
  const tabs = useMemo(() => tabElements(typeof children === "function" ? Array.from(items ?? [], children) : children), [children, items]);
  const explicit = useMemo(() => overflow?.items ?? [], [overflow?.items]);
  // React Aria builds collections in a hidden tree before rendering the DOM.
  // Collapse state lives above both trees so they register the same tab keys.
  const collapsed = tabs.filter((tab) => context.collapsed.includes(tab.props.id!) && tab.props.id !== selectedKey);
  const menuItems: Array<TabOverflowItem & { tab?: TabProps }> = [
    ...collapsed.map((tab) => ({
      ...Object.fromEntries(Object.entries(tab.props).filter(([name]) => name.startsWith("data-"))),
      id: tab.props.id!, ...collapsedContent(tab.props),
      href: tab.props.href, target: tab.props.target,
      isDisabled: tab.props.isDisabled, tab: tab.props,
    })),
    ...explicit,
  ];
  const selectedOverflow = explicit.find((item) => item.id === selectedKey);
  const moreKey = selectedOverflow?.id ?? MORE_KEY;
  const moreLabel = selectedOverflow?.label ?? overflow?.label ?? t("More");
  const accessibleName = overflow?.["aria-label"] ?? t("More sections");
  const showMore = menuItems.length > 0;
  const visibleTabs = tabs.filter((tab) => !collapsed.includes(tab));
  const { box, animated } = useSegmentIndicator(trackRef, SEGMENT_SELECTOR, [size, variant]);

  // React Aria did not see a tab get focus before hydration, so the arrow keys would start from the selected tab.
  useEffect(() => {
    const focused = document.activeElement;
    if (!state || !trackRef.current?.contains(focused)) return;
    const key = [...state.collection.getKeys()].find((item) => String(item) === (focused as HTMLElement).dataset.key);
    if (key === undefined) return;
    earlyFocus.current = key;
    state.selectionManager.setFocused(true);
    state.selectionManager.setFocusedKey(key);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only focus from before mount goes unseen.
  }, []);

  // A press begun before mount, on a tab that may be about to fold. A mouse press shows as `:active`: folding waits for
  // its click. A finger need not show, but its events keep going to the tab it is on, even once that has folded: its
  // release there unfolds the strip for the click.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const listeners = new AbortController();
    const release = () => {
      listeners.abort();
      holdFolding.current = false;
      refold();
    };
    if (track.querySelector(`${SEGMENT_SELECTOR}:active`)) {
      holdFolding.current = true;
      // The click comes after this event, that of a finger in a later task.
      const wait = () => setTimeout(release, 500);
      document.addEventListener("pointerup", wait, { capture: true, signal: listeners.signal });
      document.addEventListener("pointercancel", wait, { capture: true, signal: listeners.signal });
    }
    for (const tab of track.querySelectorAll<HTMLElement>(`${SEGMENT_SELECTOR}:not([aria-disabled="true"])`)) {
      const box = tab.getBoundingClientRect();
      tab.addEventListener("touchend", (event) => {
        const { clientX: x, clientY: y } = event.changedTouches[0]!;
        // Not cancelable: the finger scrolled.
        if (sawPressBegin.current || tab.isConnected || !event.cancelable || pressTarget(event) !== tab || x < box.left || x > box.right || y < box.top || y > box.bottom) return;
        // No click for what is in the tab's place now.
        event.preventDefault();
        holdFolding.current = true;
        flushSync(() => setCollapsed([]));
        const unfolded = [...track.querySelectorAll<HTMLElement>(SEGMENT_SELECTOR)].find((item) => item.dataset.key === tab.dataset.key);
        if (unfolded) sendVirtualClick(unfolded, event);
        release();
      }, { signal: listeners.signal });
    }
    return () => listeners.abort();
  }, [setCollapsed]);

  useEffect(() => {
    const list = trackRef.current;
    if (!list || !state) return;
    const parent = list.parentElement?.parentElement;
    const padding = (element: HTMLElement) => {
      const style = getComputedStyle(element);
      return (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
    };
    function measure() {
      if (holdFolding.current) return;
      const segments = list!.querySelectorAll<HTMLElement>(SEGMENT_SELECTOR);
      for (const segment of segments) {
        const tab = tabs.find((item) => String(item.props.id) === segment.dataset.key);
        if (tab && segment.offsetWidth > 0) widths.current.set(tab.props.id!, segment.offsetWidth);
      }
      const available = availableWidth.current || (parent ? parent.clientWidth - padding(parent) - padding(list!) : 0);
      const moreWidth = triggerRef.current?.offsetWidth || measureRef.current?.offsetWidth || 0;
      if (!available || !moreWidth || tabs.some((tab) => !widths.current.has(tab.props.id!))) return;
      const gap = parseFloat(getComputedStyle(list!).columnGap) || 0;
      let total = tabs.reduce((sum, tab) => sum + widths.current.get(tab.props.id!)!, 0) + gap * Math.max(0, tabs.length - 1);
      const next: Key[] = [];
      if (explicit.length || total > available) {
        total += moreWidth + gap;
        for (const tab of [...tabs].reverse()) {
          if (total <= available) break;
          if (tab.props.id === selectedKey) continue;
          next.push(tab.props.id!);
          total -= widths.current.get(tab.props.id!)! + gap;
        }
      }
      // If that tab folds at once, React Aria is left without a tab stop. Later folds are its own to handle.
      if (next.includes(earlyFocus.current!) && state!.selectionManager.focusedKey === earlyFocus.current) {
        state!.selectionManager.setFocused(false);
        state!.selectionManager.setFocusedKey(selectedKey ?? null);
      }
      earlyFocus.current = undefined;
      setCollapsed(next);
    }
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries.find((item) => item.target === parent) ?? entries.find((item) => item.target === list);
      if (entry && entry.contentRect.width > 0) {
        availableWidth.current = entry.contentRect.width - (entry.target === parent ? padding(list) : 0);
      }
      measure();
    });
    observer.observe(list);
    if (parent) observer.observe(parent);
    for (const segment of list.querySelectorAll(SEGMENT_SELECTOR)) observer.observe(segment);
    return () => observer.disconnect();
  }, [tabs, explicit, selectedKey, setCollapsed, state, size, variant, showMore, triggerRef, refolds]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };
  const activate = (item: Pick<TabOverflowItem, "id" | "href">) => {
    if (overflow?.onAction?.(item.id) === false) return false;
    if (item.href) context.select(item.id);
    return true;
  };

  return (
    // The wrapper is the pill's offset parent. The pill is a sibling before the
    // track: React Aria's TabList only renders collection items as children.
    // `data-pill` tells the tabs (via `group-data-pill`) the pill now paints the raised surface.
    <div data-slot="tab-list-frame" data-pill={box ? "" : undefined} onPointerDownCapture={() => { sawPressBegin.current = true; }} onClickCapture={(event) => { if (!sawPressBegin.current) completeEarlyPress(event); }} className="group/segments relative isolate w-fit min-w-0 max-w-full">
      <SegmentIndicator box={box && variant === "secondary" ? { ...box, y: 0 } : box} animated={animated} slot="tab-indicator" className={variant === "secondary" ? "top-auto bottom-0 h-(--size-step-0-5)! rounded-none bg-foreground shadow-none" : undefined} />
      <CollectionRendererContext.Provider value={tabRenderer}>
        <AriaTabList ref={trackRef} data-slot="tab-list" className={cn(variant === "secondary" ? "inline-flex w-fit max-w-full items-center gap-0.5 border-b border-border-subtle" : segmentStyles.track, className)} {...props}>
          {visibleTabs}
          {showMore ? (
            <Tab
              key={moreKey}
              id={moreKey}
              ref={triggerRef}
              aria-label={accessibleName}
              data-overflow-trigger="true"
              onClickCapture={(event) => {
                if (cancelDisabledPress(event)) return;
                event.preventDefault();
                event.stopPropagation();
                setOpen(!isOpen);
              }}
              render={(domProps) => (
                <div
                  {...domProps as ComponentPropsWithRef<"div">}
                  aria-haspopup="menu"
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? menuId : undefined}
                  onKeyDownCapture={(event) => {
                    if (cancelDisabledPress(event)) return;
                    if (["Enter", " ", "ArrowDown"].includes(event.key)) {
                      event.preventDefault();
                      event.stopPropagation();
                      setOpen(true);
                    }
                  }}
                />
              )}
            >
              {moreLabel}<ChevronDown aria-hidden="true" />
              {menuItems.some((item) => item.badge) ? <OverflowDot /> : null}
            </Tab>
          ) : null}
        </AriaTabList>
      </CollectionRendererContext.Provider>
      {!showMore ? (
        <span ref={measureRef} aria-hidden="true" data-slot="tab-overflow-measure" className={cn(...segmentStyles.segment, variant === "secondary" && secondaryTabStyles, segmentStyles.sizes[size],
        // position-exception: hidden measurement element overlays no visible content
        "pointer-events-none invisible absolute top-0 start-0")}>
          {moreLabel}<ChevronDown />
        </span>
      ) : null}
      {state && showMore ? (
        <Menu id={menuId} aria-label={accessibleName} placement="bottom end" triggerRef={triggerRef} isOpen={isOpen} onOpenChange={(open) => open ? setOpen(true) : close()} onClose={close} autoFocus="first">
          {menuItems.map(({ label, leading, badge, tab, ...item }) => (
            <MenuItem
              key={item.id}
              {...item}
              className={interactiveMotion}
              leading={leading}
              isDisabled={item.isDisabled || state.disabledKeys.has(item.id)}
              textValue={item.textValue ?? (typeof label === "string" ? label : undefined)}
              onClickCapture={(event) => {
                if (cancelDisabledPress(event)) return;
                tab?.onClickCapture?.(event as unknown as Parameters<NonNullable<TabProps["onClickCapture"]>>[0]);
                if (event.defaultPrevented || (item.href && !activate(item))) {
                  event.preventDefault();
                  event.stopPropagation();
                }
              }}
              onAction={!item.href ? () => {
                if (overflow?.onAction?.(item.id) !== false) context.select(item.id);
                close();
              } : undefined}
            >
              {label}
              {badge ? <OverflowDot /> : null}
            </MenuItem>
          ))}
        </Menu>
      ) : null}
    </div>
  );
}

export interface TabProps extends Omit<AriaTabProps, "className"> {
  /** Semantic leading visual, preserved when the tab moves into More. */
  leading?: OptionLeading;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/** One segment. `id` links it to the `TabPanel` with the same id. */
export function Tab({ className, leading, children, render, ...props }: TabProps) {
  const { size, variant } = useContext(SizeContext);
  const hasPanel = useContext(OverflowContext)?.panels.has(props.id ?? "") ?? false;
  const renderTab: TabProps["render"] = (domProps, state) => {
    const linked = hasPanel ? domProps : { ...domProps, "aria-controls": undefined };
    if (render) return render(linked as typeof domProps, state);
    return props.href ? <a {...linked as ComponentPropsWithRef<"a">} /> : <div {...linked as ComponentPropsWithRef<"div">} />;
  };
  return (
    <AriaTab
      data-slot="tab"
      className={cn(...segmentStyles.segment, variant === "secondary" && secondaryTabStyles, segmentStyles.sizes[size], className)}
      {...props}
      render={renderTab}
    >
      {leading ? <OptionItemContent presentation="value" label={children as ReactNode} leading={leading} /> : children}
    </AriaTab>
  );
}

export interface TabPanelProps extends Omit<AriaTabPanelProps, "className"> {
  className?: string;
}

/** Content for the `Tab` with the same `id`. Only the selected panel renders. */
export function TabPanel({ className, children, ...props }: TabPanelProps) {
  const registerPanel = useContext(OverflowContext)?.registerPanel;
  const { id } = props;
  useEffect(() => id === undefined ? undefined : registerPanel?.(id), [id, registerPanel]);
  return (
    <AriaTabPanel
      data-slot="tab-panel"
      className={cn("flex min-w-0 flex-col rounded-card outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      {...props}
    >
      {typeof children === "function"
        ? (values) => <PageGutterBoundary>{children(values)}</PageGutterBoundary>
        : <PageGutterBoundary>{children}</PageGutterBoundary>}
    </AriaTabPanel>
  );
}
