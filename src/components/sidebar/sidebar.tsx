"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronDown, ChevronsUpDown, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Button as AriaButton, Focusable, Link as AriaLink, PopoverContext, useSlottedContext, type PressEvent } from "react-aria-components";
import { cn } from "../../lib/cn";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { MenuTrigger } from "../menu/menu";
import { Spinner } from "../spinner/spinner";
import { CountChip } from "../count-chip/count-chip";
import { Sheet } from "../sheet/sheet";
import { SegmentIndicator, useSegmentIndicator } from "../../lib/segment-indicator";
import { Tooltip } from "../tooltip/tooltip";
import { DelegatedTooltip } from "../../lib/layer-tooltip";
import { useIsAtLeast, useViewportClass } from "../../lib/viewport-scope";

/* ------------------------------------------------------------------------- */
/* State                                                                      */
/* ------------------------------------------------------------------------- */

export interface SidebarContextValue {
  /** The user's choice: icon rail (`true`) or full width. */
  collapsed: boolean;
  /** A collapsed sidebar temporarily showing at full width over the content (Escape / outside press / leaving closes it). */
  peeking: boolean;
  /** Collapsed and not peeking: render icons only, labels in tooltips. */
  isRail: boolean;
  /** True only for the copy rendered inside the mobile sheet. */
  isMobile: boolean;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  toggleMobile: () => void;
  setCollapsed: (collapsed: boolean) => void;
  toggleCollapsed: () => void;
  setPeeking: (peeking: boolean) => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

/** Sidebar state for custom parts (e.g. hide a badge in the rail). */
export function useSidebar(): SidebarContextValue {
  const value = useContext(SidebarContext);
  if (!value) throw new Error("useSidebar must be used inside <SidebarProvider>.");
  return value;
}

export interface SidebarProviderProps {
  /** The app: the `Sidebar` and the page beside it. */
  children: ReactNode;
  /** Controlled collapsed state. Keep it in a cookie to avoid a flash on load. */
  collapsed?: boolean;
  /** Starts as the icon rail, when uncontrolled. */
  defaultCollapsed?: boolean;
  /** Called when it collapses or expands; save the choice here. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Phone sheet open state, when the app controls it. */
  mobileOpen?: boolean;
  /** Phone sheet starts open, when uncontrolled. */
  defaultMobileOpen?: boolean;
  /** Called when the phone sheet opens or closes. */
  onMobileOpenChange?: (open: boolean) => void;
}

/**
 * Holds the sidebar's collapsed (icon rail) and peeking state. Wrap the app
 * shell once; `Sidebar`, `SidebarToggle` and the content offset read it.
 */
export function SidebarProvider({
  children,
  collapsed: controlled,
  defaultCollapsed = false,
  onCollapsedChange,
  mobileOpen: controlledMobileOpen,
  defaultMobileOpen = false,
  onMobileOpenChange,
}: SidebarProviderProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultCollapsed);
  const collapsed = controlled ?? uncontrolled;
  const [uncontrolledMobileOpen, setUncontrolledMobileOpen] = useState(defaultMobileOpen);
  const mobileOpen = controlledMobileOpen ?? uncontrolledMobileOpen;
  const [peekRequested, setPeeking] = useState(false);
  // Peeking only means something while collapsed.
  const peeking = collapsed && peekRequested;

  const setCollapsed = useCallback(
    (next: boolean) => {
      setPeeking(false);
      if (controlled === undefined) setUncontrolled(next);
      onCollapsedChange?.(next);
    },
    [controlled, onCollapsedChange],
  );

  const setMobileOpen = useCallback(
    (next: boolean) => {
      if (controlledMobileOpen === undefined) setUncontrolledMobileOpen(next);
      onMobileOpenChange?.(next);
    },
    [controlledMobileOpen, onMobileOpenChange],
  );

  // The phone sheet closes when its place becomes wide, not because it is. To a page from the server every place becomes
  // wide while hydrating, so a sheet that is closed says nothing.
  const isDesktop = useIsAtLeast(48);
  const wasDesktop = useRef<boolean>(undefined);
  useEffect(() => {
    if (isDesktop && wasDesktop.current === false && mobileOpen) setMobileOpen(false);
    wasDesktop.current = isDesktop;
  }, [isDesktop, mobileOpen, setMobileOpen]);

  const value = useMemo<SidebarContextValue>(
    () => ({
      collapsed,
      peeking,
      isRail: collapsed && !peeking,
      isMobile: false,
      mobileOpen,
      setMobileOpen,
      toggleMobile: () => setMobileOpen(!mobileOpen),
      setCollapsed,
      toggleCollapsed: () => setCollapsed(!collapsed),
      setPeeking,
    }),
    [collapsed, peeking, mobileOpen, setCollapsed, setMobileOpen],
  );
  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
}

/* ------------------------------------------------------------------------- */
/* Frame                                                                      */
/* ------------------------------------------------------------------------- */

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  /** Item height in the whole sidebar: `lg` uses the list row height. */
  itemSize?: "md" | "lg";
  ref?: Ref<HTMLElement>;
}

/**
 * App navigation sidebar: full width (`--sidebar-width`, 220px) or a 48px icon
 * rail (`--sidebar-width-collapsed`) where every item keeps its label as a
 * tooltip. A collapsed sidebar can *peek* — open at full width over the
 * content — from a section icon; it closes on Escape, on leaving it or after
 * navigating.
 * Below the md breakpoint (of the window, or of the `KitViewportScope` around it) it renders as an off-canvas sheet
 * opened by `SidebarTrigger`; items close it after navigating.
 *
 * Compose `SidebarHeader`, `SidebarContent` (with `SidebarGroup` /
 * `SidebarItem` / `SidebarSection`) and `SidebarFooter`, inside a
 * `SidebarProvider`. Place it in a flex row (it stretches to the row's
 * height); the app positions that row (fixed full-height frame, sticky, or a
 * grid column). Not for in-page section
 * navigation — use Tabs or a list.
 */
export function Sidebar({ itemSize = "md", className, children, ...props }: SidebarProps) {
  const value = useSidebar();
  const { collapsed, peeking, isRail, setPeeking, mobileOpen, setMobileOpen } = value;
  const phoneClass = useViewportClass("max-md:hidden", "below-md:hidden");
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  useEffect(() => cancelClose, []);

  // While peeking: Escape anywhere and a press outside the panel close it.
  // (Document-level, because the control that opened the peek is replaced
  // when the rail expands, so focus may no longer be inside the panel.)
  // Not while a row's own menu or popover is open: that sits outside the panel, and is anchored to it.
  const endPeek = useCallback(() => {
    if (!panelRef.current?.querySelector('[aria-haspopup][aria-expanded="true"]')) setPeeking(false);
  }, [setPeeking]);
  useEffect(() => {
    if (!peeking) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") endPeek();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) endPeek();
    };
    // While capturing: a focused row with a tooltip keeps its key presses to itself.
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown);
    // A row's menu kept it open. Once that closes, someone who is no longer in the sidebar has left it.
    const menus = new MutationObserver((changes) => {
      if (!changes.some(({ target }) => target instanceof Element && target.matches('[aria-haspopup]:not([aria-expanded="true"])'))) return;
      cancelClose();
      let waits = 5;
      const closeUnlessInside = () => {
        // Focus returns to the row only after the menu has faded out, which takes longer on a busy page: wait for it.
        const focused = document.activeElement;
        if ((!focused || focused === document.body || focused.closest("[data-exiting]")) && waits-- > 0) closeTimer.current = setTimeout(closeUnlessInside, 50);
        else if (!panelRef.current?.querySelector(":focus-visible") && !panelRef.current?.matches(":hover")) endPeek();
      };
      closeTimer.current = setTimeout(closeUnlessInside, 200);
    });
    if (panelRef.current) menus.observe(panelRef.current, { subtree: true, attributeFilter: ["aria-expanded"] });
    return () => {
      menus.disconnect();
      cancelClose();
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [peeking, endPeek]);

  return (
    <>
    <aside
      data-slot="sidebar"
      data-state={collapsed ? "collapsed" : "expanded"}
      data-peeking={peeking || undefined}
      className={cn(
        "relative min-w-0 shrink-0 self-stretch transition-[width] duration-(--duration-base) ease-standard motion-reduce:transition-none",
        // size-exception: rail vs full width is the Sidebar's own collapsed state, which a parent can't see.
        collapsed ? "w-(--sidebar-width-collapsed)" : "w-(--sidebar-width)",
        phoneClass,
        className,
      )}
      {...props}
    >
      <div
        ref={panelRef}
        data-slot="sidebar-panel"
        data-rail={isRail || undefined}
        data-item-size={itemSize}
        onMouseEnter={cancelClose}
        onMouseLeave={() => {
          if (!peeking) return;
          cancelClose();
          closeTimer.current = setTimeout(endPeek, 200);
        }}
        className={cn(
          "group/sidebar relative flex h-full flex-col overflow-hidden bg-sidebar text-sidebar-foreground",
          "transition-[width,box-shadow] duration-(--duration-base) ease-standard motion-reduce:transition-none",
          peeking
            ?
            // position-exception: expanded rail peeks over adjacent content
            "absolute inset-y-0 start-0 z-modal w-(--sidebar-width) rounded-e-card border-e border-border bg-popover shadow-popover"
            : "w-full",
        )}
      >
        {children}
        {isRail ? <DelegatedTooltip container={panelRef} attribute={RAIL_LABEL} placement="end" delay={300} /> : null}
      </div>
    </aside>
    <Sheet side="left" size="xs" isOpen={mobileOpen} onOpenChange={setMobileOpen} aria-label={props["aria-label"]}>
      <SidebarContext.Provider value={{ ...value, collapsed: false, peeking: false, isRail: false, isMobile: true }}>
        <div data-slot="sidebar-panel" data-mobile data-item-size={itemSize} className="group/sidebar flex h-full flex-col overflow-hidden bg-sidebar text-sidebar-foreground">
          {children}
        </div>
      </SidebarContext.Provider>
    </Sheet>
    </>
  );
}

/** Top row (header height): logo, workspace switcher, `SidebarToggle`. Centred in the rail. */
export function SidebarHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex h-(--header-height) shrink-0 items-center gap-2 px-3",
        "group-data-rail/sidebar:justify-center group-data-rail/sidebar:px-0",
        className,
      )}
      {...props}
    />
  );
}

/** The theme's brand marker beside the current item, on the outer edge of the sidebar's 8px padding. */
const markerClass =
  // position-exception: marker stands in the sidebar's own padding, beside the item
  "before:absolute before:inset-y-1 before:-start-2 before:w-(--sidebar-marker) before:rounded-pill before:bg-primary before:content-[''] before:forced-on";

/** Scrollable middle: groups 24px apart (12px with a hairline in the rail). */
export function SidebarContent({ className, children, ...props }: HTMLAttributes<HTMLElement>) {
  const trackRef = useRef<HTMLElement>(null);
  const { isRail } = useSidebar();
  const { box, animated } = useSegmentIndicator(trackRef, '[data-slot="sidebar-item"]', [isRail]);
  return (
    <nav
      ref={trackRef}
      data-slot="sidebar-content"
      data-pill={box ? "" : undefined}
      className={cn(
        "group/sidebar-nav relative isolate flex min-h-0 flex-1 flex-col gap-6 overflow-x-hidden overflow-y-auto px-2 pt-2 pb-3 [scrollbar-width:none]",
        "group-data-rail/sidebar:gap-3",
        className,
      )}
      {...props}
    >
      {/* Anchor to the scrolling content so the surface travels with its row. */}
      <SegmentIndicator box={box} animated={animated} slot="sidebar-indicator" className={cn("rounded-control bg-sidebar-accent shadow-sidebar-accent", markerClass)} />
      {children}
    </nav>
  );
}

/** Pinned bottom area (settings, account). */
export function SidebarFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="sidebar-footer" className={cn("shrink-0 px-2 py-2", className)} {...props} />;
}

export interface SidebarGroupProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Small group heading; a hairline in the rail. Write it as it reads: the theme shows it in capitals, or as written with `font: { labels: "sentence" }` in `createTheme`. */
  label?: ReactNode;
  /** Outline level of the heading, to fit the headings around the sidebar. It does not change the look. @default 2 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

/** A titled run of items ("Workspace", "Revenue"). Items are 32px, 2px apart. */
export function SidebarGroup({ label, headingLevel = 2, className, children, ...props }: SidebarGroupProps) {
  const labelId = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <section
      data-slot="sidebar-group"
      aria-labelledby={label ? labelId : undefined}
      // The first group needs no rule above it in the rail.
      // The heading sits close to its items (4px): it names them, so it reads as their label.
      className={cn("flex flex-col gap-1 group-data-rail/sidebar:gap-3 first:[&>[data-slot=sidebar-group-rule]]:hidden", className)}
      {...props}
    >
      {label ? (
        <>
          <Heading
            id={labelId}
            className="m-0 relative z-raised truncate px-2 label-case text-2xs font-semibold text-foreground-tertiary group-data-rail/sidebar:sr-only"
          >
            {label}
          </Heading>
          <div
            aria-hidden
            data-slot="sidebar-group-rule"
            className="hidden h-px bg-sidebar-border group-data-rail/sidebar:block"
          />
        </>
      ) : null}
      <div className="flex flex-col gap-0.5">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------------- */
/* Items                                                                      */
/* ------------------------------------------------------------------------- */

/** What the rail shows beside an icon: one tooltip for all rows, because one each makes a long list slow. */
const RAIL_LABEL = "data-rail-label";

const itemClass = (isActive: boolean | undefined) =>
  cn(
    "group/item relative z-raised flex h-control w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-control px-2 text-start text-body font-medium pointer-coarse:min-h-(--size-step-11)",
    "outline-none transition-[background-color,color] duration-(--duration-fast) ease-standard motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring",
    "group-data-[item-size=lg]/sidebar:h-row group-data-rail/sidebar:justify-center group-data-rail/sidebar:px-0",
    isActive
      ? cn("bg-sidebar-accent text-sidebar-accent-foreground shadow-sidebar-accent group-data-pill/sidebar-nav:bg-transparent group-data-pill/sidebar-nav:shadow-none group-data-pill/sidebar-nav:before:hidden", markerClass)
      : "text-sidebar-foreground hover:bg-background-hover hover:text-foreground aria-disabled:hover:bg-transparent aria-disabled:hover:text-sidebar-foreground",
  );

function ItemContent({
  icon,
  label,
  badge,
  badgeLabel,
  isActive,
  trailing, trailingLabel, count, countTone = "attention", wrapLabel,
}: {
  icon?: ReactNode;
  label: ReactNode;
  badge?: ReactNode;
  badgeLabel?: string;
  count?: number;
  countTone?: SidebarItemProps["countTone"];
  isActive?: boolean;
  trailing?: ReactNode;
  trailingLabel?: string;
  /** Wrap a long label onto more lines instead of ending it with an ellipsis (section headers). */
  wrapLabel?: boolean;
}) {
  const { isRail } = useSidebar();
  const isTotal = countTone === "quiet";
  return (
    <>
      {icon ? (
        <span
          aria-hidden
          className={cn(
            "flex size-(--size-step-4) shrink-0 items-center justify-center [&_svg]:size-(--size-step-4)",
            // A section header is not the current item itself, so its icon keeps the text color.
            isActive ? (wrapLabel ? "text-sidebar-accent-foreground" : "text-sidebar-accent-icon") : "text-foreground-tertiary group-hover/item:text-foreground",
          )}
        >
          {icon}
        </span>
      ) : null}
      <span className={cn("min-w-0 flex-1 group-data-rail/sidebar:sr-only", wrapLabel ? "break-words" : "truncate")}>{label}</span>
      {count != null && !(isTotal && isRail) ? <CountChip count={count} tone={isTotal ? "quiet" : "attention"} overlay={isRail} announce={isTotal}
        // The fill of the current item is see-through: its ring lies on an opaque one, or the icon would show through.
        className={isRail ? (isActive ? "ring-0 [box-shadow:0_0_0_2px_var(--sidebar-accent),0_0_0_2px_var(--sidebar)]" : "ring-sidebar") : undefined} /> : null}
      {badge != null ? (
        <span
          className={cn(
            "shrink-0 group-data-rail/sidebar:hidden",
            typeof badge === "string" || typeof badge === "number"
              ? "max-w-1/2 truncate text-xs text-foreground-tertiary tabular-nums"
              : undefined,
          )}
        >
          {badge}
        </span>
      ) : null}
      {/* Its own text, not the badge's: the rail hides the badge but should still announce it. */}
      {badgeLabel ? <span className="sr-only">{badgeLabel}</span> : null}
      {trailing ? <span data-slot="sidebar-item-trailing" aria-label={trailingLabel} className="shrink-0 group-data-rail/sidebar:hidden">{trailing}</span> : null}
    </>
  );
}

export interface SidebarItemProps {
  /** Leading 16px icon (required for a readable rail). */
  icon?: ReactNode;
  /** The label; with `asChild`, the child element's own children. */
  children?: ReactNode;
  /** Destination (routed through KitProvider's navigate). */
  href?: string;
  /** Action instead of navigation. */
  onPress?: () => void;
  /** Current item; also sets `aria-current`. */
  isActive?: boolean;
  /**
   * What the current row stands for: `page` (default) for a destination, `true` for a view, mailbox or filter
   * switched on the same page. Also selects the row when `isActive` is omitted, so a router can provide it.
   */
  "aria-current"?: "page" | "true";
  /** Trailing count or status, hidden in the rail. */
  badge?: ReactNode;
  /** Accessible text for an icon-only badge, such as "Pinned". */
  badgeLabel?: string;
  /** Trailing visual, not a control. */
  trailing?: ReactNode;
  /** Accessible name of `trailing`. */
  trailingLabel?: string;
  /** Not available now. */
  isDisabled?: boolean;
  /** With `isDisabled`, why the item cannot be used; it stays focusable and shows this in a tooltip. */
  disabledReason?: string;
  /** What needs action, as a solid chip; on the icon in the rail. A screen reader skips it: say it in the label or in `badgeLabel`, such as "8 ready". */
  count?: number;
  /** `quiet` is a plain total: text, on the current row too, and not in the rail. */
  countTone?: "attention" | "quiet";
  /** Rail tooltip when `children` isn't text. */
  tooltip?: string;
  /**
   * Style your own router link as the item:
   * `<SidebarItem asChild icon={…}><Link href="/x">Projects</Link></SidebarItem>`.
   */
  asChild?: boolean;
  className?: string;
}

/**
 * One navigation row: icon + label, 32px, tinted when active. In the rail it
 * shows the icon only, with the label as a right-hand tooltip and still in
 * the accessible name. Navigating closes a peeking sidebar and the mobile sheet.
 *
 * Also works as the button of a `PopoverTrigger` or `MenuTrigger`: it opens that and the sidebar stays.
 */
export function SidebarItem({ icon, children, href, onPress, isActive, "aria-current": ariaCurrent, badge, badgeLabel, trailing, trailingLabel, count, countTone, tooltip, isDisabled = false, disabledReason, asChild, className }: SidebarItemProps) {
  const { isRail, isMobile, setPeeking, setMobileOpen } = useSidebar();
  const child = asChild && isValidElement<{ "aria-current"?: unknown; children?: ReactNode }>(children) ? children : null;
  const current = [ariaCurrent, child?.props["aria-current"]]
    .map((value) => (value === true ? "true" : value))
    .find((value): value is "page" | "true" => value === "page" || value === "true");
  const active = isActive ?? current !== undefined;
  // Set by the trigger around this row. The ref is the element it anchors to, so a trigger further out does not count.
  const popup = useSlottedContext(PopoverContext);
  const isTrigger = !href && !asChild && (popup?.trigger === "DialogTrigger" || popup?.trigger === "MenuTrigger");
  const closeAfterPress = (event?: PressEvent) => {
    if (isTrigger && popup?.triggerRef?.current === event?.target) return;
    setPeeking(false);
    if (isMobile) setMobileOpen(false);
  };
  const text = child ? child.props.children : children;
  const shared = {
    // A disabled row with a reason has a tooltip of its own.
    [RAIL_LABEL]: isRail && !(isDisabled && disabledReason) ? tooltip ?? (typeof text === "string" ? text : undefined) : undefined,
    "data-slot": "sidebar-item",
    "data-active": active || undefined,
    "data-selected": active ? "true" : undefined,
    "aria-current": active ? (current ?? ("page" as const)) : undefined,
    "aria-description": isDisabled ? disabledReason : undefined,
    "aria-disabled": isDisabled || undefined,
  };

  if (isDisabled && disabledReason) {
    const label = child?.props.children ?? children;
    return <Button {...shared} variant="ghost" size="sm" disabled disabledReason={disabledReason} className={cn(itemClass(active), "cursor-not-allowed text-foreground-tertiary", className)}><ItemContent icon={icon} label={label} badge={badge} badgeLabel={badgeLabel} trailing={trailing} trailingLabel={trailingLabel} count={count} countTone={countTone} isActive={active} /></Button>;
  }

  let trigger: ReactElement;
  if (asChild) {
    const child = Children.only(children);
    if (!isValidElement(child)) return null;
    const element = child as ReactElement<{ className?: string; children?: ReactNode; onClick?: (e: unknown) => void }>;
    const label = element.props.children;
    // Focusable is typed for host elements; any ref-forwarding link that
    // renders an <a> (e.g. Next's Link) works at runtime.
    const linkElement = cloneElement(element, {
          ...shared,
          className: cn(itemClass(active), className, element.props.className),
          onClick: (event: unknown) => {
            if (isDisabled) { (event as MouseEvent).preventDefault(); return; }
            element.props.onClick?.(event);
            closeAfterPress();
          },
          children: <ItemContent icon={icon} label={label} badge={badge} badgeLabel={badgeLabel} trailing={trailing} trailingLabel={trailingLabel} count={count} countTone={countTone} isActive={active} />,
        } as Record<string, unknown>) as ComponentProps<typeof Focusable>["children"];
    trigger = <Focusable>{linkElement}</Focusable>;
    return trigger;
  }

  const content = <ItemContent icon={icon} label={children} badge={badge} badgeLabel={badgeLabel} trailing={trailing} trailingLabel={trailingLabel} count={count} countTone={countTone} isActive={active} />;
  trigger = href ? (
    <AriaLink {...shared} href={href} isDisabled={isDisabled} onPress={closeAfterPress} className={cn(itemClass(active), isDisabled && "cursor-not-allowed text-foreground-tertiary", className)}>
      {content}
    </AriaLink>
  ) : (
    <AriaButton
      {...shared}
      isDisabled={isDisabled}
      // React Aria sets this itself for a menu, and only for a menu.
      aria-haspopup={popup?.trigger === "DialogTrigger" ? "dialog" : undefined}
      onPress={(event) => {
        onPress?.();
        closeAfterPress(event);
      }}
      className={cn(itemClass(active), isTrigger && !active && "pressed:bg-background-active pressed:text-foreground", isDisabled && "cursor-not-allowed text-foreground-tertiary", className)}
    >
      {content}
    </AriaButton>
  );
  return trigger;
}

export interface SidebarSectionProps {
  /** Leading icon; the only visible part in the rail. */
  icon?: ReactNode;
  /** Visible name of the section; its accessible name in the rail. */
  label: string;
  /** The current page is inside the section. */
  isActive?: boolean;
  /** Controlled expanded state. */
  expanded?: boolean;
  /** Starts expanded, when uncontrolled. */
  defaultExpanded?: boolean;
  /** Called when the section expands or collapses. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Nested items, shown when expanded. */
  children: ReactNode;
  className?: string;
}

/**
 * A collapsible branch of the navigation (e.g. "Admin" with its pages). In
 * the rail it is a single icon: pressing it peeks the full sidebar with the
 * section open, so nested pages stay one click away.
 */
export function SidebarSection({
  icon,
  label,
  isActive,
  expanded: controlled,
  defaultExpanded = false,
  onExpandedChange,
  children,
  className,
}: SidebarSectionProps) {
  const { isRail, setPeeking } = useSidebar();
  const [uncontrolled, setUncontrolled] = useState(defaultExpanded);
  const expanded = controlled ?? uncontrolled;
  const setExpanded = (next: boolean) => {
    if (controlled === undefined) setUncontrolled(next);
    onExpandedChange?.(next);
  };
  const panelId = useId();
  const headerRef = useRef<HTMLButtonElement>(null);
  const railRef = useRef<HTMLButtonElement>(null);
  const focusHeader = useRef(false);
  const openedFromRail = useRef(false);
  // The rail icon and the full header replace each other as the peek opens
  // and closes; hand focus across so keyboard users never land on <body>.
  useEffect(() => {
    if (!isRail && focusHeader.current) {
      focusHeader.current = false;
      openedFromRail.current = true;
      headerRef.current?.focus();
    } else if (isRail && openedFromRail.current) {
      openedFromRail.current = false;
      if (document.activeElement === document.body) railRef.current?.focus();
    }
  }, [isRail]);

  if (isRail) {
    return (
      <div data-slot="sidebar-section" className={className}>
        <AriaButton
          ref={railRef}
          data-slot="sidebar-item"
          data-active={isActive || undefined}
          aria-label={label}
          {...{ [RAIL_LABEL]: label }}
          onPress={() => {
            focusHeader.current = true;
            setExpanded(true);
            setPeeking(true);
          }}
          className={itemClass(isActive)}
        >
          <ItemContent icon={icon} label={label} isActive={isActive} />
        </AriaButton>
      </div>
    );
  }

  return (
    <div data-slot="sidebar-section" data-expanded={expanded || undefined} className={cn("flex flex-col gap-0.5", className)}>
      <AriaButton
        ref={headerRef}
        aria-expanded={expanded}
        aria-controls={panelId}
        onPress={() => setExpanded(!expanded)}
        // Its label wraps, so the header grows with it.
        className={cn(itemClass(false), "h-auto min-h-control py-1 group-data-[item-size=lg]/sidebar:h-auto group-data-[item-size=lg]/sidebar:min-h-row", isActive && "text-foreground")}
      >
        <ItemContent
          icon={icon}
          label={label}
          isActive={isActive}
          wrapLabel
          trailing={
            <ChevronDown
              aria-hidden
              className={cn(
                "size-(--size-step-3-5) shrink-0 text-foreground-tertiary transition-transform duration-(--duration-fast) motion-reduce:transition-none",
                expanded && "rotate-180",
              )}
            />
          }
        />
      </AriaButton>
      {expanded ? (
        <div
          id={panelId}
          data-slot="sidebar-section-items"
          className={cn(
            "flex flex-col gap-0.5",
            "[&_[data-slot=sidebar-item]]:h-control-compact [&_[data-slot=sidebar-item]]:text-xs [&_[data-slot=sidebar-item]_svg]:size-(--size-step-3-5)",
          )}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

/** Collapse to the icon rail / expand to full width. Lives in `SidebarHeader`. */
export function SidebarToggle({ className }: { className?: string }) {
  const t = useKitMessages();
  const { collapsed, toggleCollapsed, isMobile, setMobileOpen } = useSidebar();
  if (isMobile) {
    return (
      <Button variant="ghost" size="icon-sm" aria-label={t("Close navigation")} onPress={() => setMobileOpen(false)} className={className}>
        <X />
      </Button>
    );
  }
  const label = collapsed ? t("Expand sidebar") : t("Collapse sidebar");
  return (
    <Tooltip content={label} placement="end">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        aria-expanded={!collapsed}
        onPress={toggleCollapsed}
        className={cn("cursor-pointer text-foreground-tertiary", className)}
      >
        {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
      </Button>
    </Tooltip>
  );
}

/** Opens the sidebar's mobile sheet from an app header below the md breakpoint. */
export function SidebarTrigger({ className, label: labelMessageOverride }: { className?: string;
  /** Accessible name of the button. @default "Open navigation" */
  label?: string }) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Open navigation") : labelMessageOverride;
  const { mobileOpen, toggleMobile } = useSidebar();
  const phoneOnly = useViewportClass("md:hidden", "at-md:hidden");
  return (
    <Button variant="ghost" size="icon-sm" aria-label={label} aria-expanded={mobileOpen} onPress={toggleMobile} className={cn(phoneOnly, className)}>
      <Menu />
    </Button>
  );
}

export interface SidebarAccountProps {
  /** The signed-in person. */
  name: string;
  /** Optional second line under the name (company, role, email). */
  description?: ReactNode;
  /** Optional picture; initials show without it. */
  avatarSrc?: string | null;
  /** The `Menu` the row opens, above it (`placement="top start"` by default). */
  menu: ReactElement;
  /** Such as "Account menu for Ada, North Studio": say what the row shows too, or people who speak its text to press it cannot. Defaults to the name and the second line. */
  "aria-label"?: string;
  /** A menu action such as sign-out is running: shows a spinner. */
  isPending?: boolean;
  className?: string;
}

/**
 * The account row at the foot of a sidebar: avatar, name (and an optional second line) and an
 * up/down chevron, one full-width press target that opens the account menu above it. In the
 * rail it is the avatar alone, with the name in a tooltip. Put it last in `SidebarFooter`.
 *
 * Use it for the signed-in person's menu (switch account, language, sign out). Not for
 * navigation: that is `SidebarItem`.
 */
export function SidebarAccount({ name, description, avatarSrc, menu, "aria-label": ariaLabel, isPending = false, className }: SidebarAccountProps) {
  const { isRail } = useSidebar();
  const trigger = (
    <AriaButton
      data-slot="sidebar-account"
      aria-label={ariaLabel}
      aria-busy={isPending || undefined}
      className={cn(
        "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 text-start outline-none",
        "transition-colors duration-(--duration-fast) hover:bg-background-hover pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring",
        "group-data-rail/sidebar:justify-center group-data-rail/sidebar:px-0",
        className,
      )}
    >
      <Avatar size="md" name={name} src={avatarSrc} aria-hidden />
      <span className="flex min-w-0 flex-1 flex-col group-data-rail/sidebar:sr-only">
        {/* Without an aria-label both lines are the name of the button; the space keeps their words apart. */}
        <span className="truncate text-body font-medium text-foreground">{name}</span>{" "}
        {description != null ? <span className="truncate text-xs text-foreground-tertiary">{description}</span> : null}
      </span>
      <span aria-hidden className="flex shrink-0 text-foreground-tertiary group-data-rail/sidebar:hidden">
        {isPending ? <Spinner size="sm" /> : <ChevronsUpDown className="size-(--size-step-4)" />}
      </span>
    </AriaButton>
  );
  const placed = isValidElement<{ placement?: unknown }>(menu) && menu.props.placement === undefined ? cloneElement(menu, { placement: "top start" }) : menu;
  return (
    <MenuTrigger>
      {isRail ? <Tooltip content={name} placement="end">{trigger}</Tooltip> : trigger}
      {placed}
    </MenuTrigger>
  );
}

export interface SidebarActionProps {
  /** The action's name; the tooltip and accessible name in the rail. */
  children: ReactNode;
  /** Leading icon; the only visible part in the rail. */
  icon: ReactElement;
  /** Navigate through the Kit router. */
  href?: string;
  /** Run an in-app action instead of navigating. */
  onPress?: () => void;
  className?: string;
}

/**
 * The one primary action of an app, at the top of the sidebar's content, above the first
 * group: "New shipment", "New invoice". A full-width primary button; in the rail an icon
 * button with the name in a tooltip. Use at most one. Not for navigation to a list: that is a
 * `SidebarItem`.
 */
export function SidebarAction({ children, icon, href, onPress, className }: SidebarActionProps) {
  const { isRail, isMobile, setMobileOpen } = useSidebar();
  const press = () => {
    if (isMobile) setMobileOpen(false);
    onPress?.();
  };
  if (isRail) {
    return (
      <div data-slot="sidebar-action" className={cn("flex justify-center", className)}>
        <Tooltip content={children} placement="end">
          <Button size="icon" href={href} onPress={press} aria-label={typeof children === "string" ? children : undefined}>
            {icon}
          </Button>
        </Tooltip>
      </div>
    );
  }
  return (
    <div data-slot="sidebar-action" className={cn("flex", className)}>
      <Button href={href} onPress={press} className="w-full">
        {icon}
        {children}
      </Button>
    </div>
  );
}
