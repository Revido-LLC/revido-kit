"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { useCallback, useContext, useMemo, useRef, useState, type MouseEvent, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import {
  Header,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  MenuTrigger as AriaMenuTrigger,
  OverlayTriggerStateContext,
  PopoverContext,
  Separator,
  SubmenuTrigger as AriaSubmenuTrigger,
  type MenuItemProps as AriaMenuItemProps,
  type MenuProps as AriaMenuProps,
  type MenuSectionProps as AriaMenuSectionProps,
  type MenuTriggerProps as AriaMenuTriggerProps,
  type PopoverProps,
  type SubmenuTriggerProps as AriaSubmenuTriggerProps,
  useLocale,
  useSlottedContext,
} from "react-aria-components";
import { mergeRefs } from "react-aria/mergeRefs";
import { cn } from "../../lib/cn";
import { OptionItemContent } from "../option/option-item-content";
import type { OptionLeading } from "../option/option";
import { useRememberOpeners } from "../../lib/openers";
import { directionOf } from "../../lib/local-direction";
import { mirrorSubmenuKeys } from "./submenu-keys";
import { LayerPopover } from "../../lib/layer-popover";
import { popoverSurface, popoverWidths } from "../../lib/overlay";
import { useReopenFocus } from "../../lib/use-reopen-focus";

const menuListClass = "max-h-[inherit] min-w-(--menu-min-width) overflow-auto py-1 outline-none";

/* ------------------------------------------------------------------------- */
/* Trigger                                                                    */
/* ------------------------------------------------------------------------- */

export type MenuTriggerProps = AriaMenuTriggerProps;

/**
 * Opens the `Menu` placed after its trigger (a Kit `Button`) on press, Enter,
 * Space or ArrowDown. Use `isOpen`/`onOpenChange` to control it.
 */
export function MenuTrigger(props: MenuTriggerProps) {
  return <AriaMenuTrigger {...props} />;
}

export type SubmenuTriggerProps = AriaSubmenuTriggerProps;

/**
 * Nests a `Menu`: the first child is the `MenuItem` that opens it (a chevron is
 * added automatically), the second the nested `Menu`.
 */
export function SubmenuTrigger(props: SubmenuTriggerProps) {
  return <AriaSubmenuTrigger delay={150} {...props} />;
}

/* ------------------------------------------------------------------------- */
/* Menu                                                                       */
/* ------------------------------------------------------------------------- */

export interface MenuProps<T extends object = object> extends Omit<AriaMenuProps<T>, "className"> {
  /** Width from Kit layout tokens; auto follows content. */
  size?: keyof typeof popoverWidths;
  /** Anchor for a custom trigger, such as the overflow segment in a TabList. */
  triggerRef?: PopoverProps["triggerRef"];
  /** Controlled visibility when using a custom trigger instead of MenuTrigger. */
  isOpen?: boolean;
  /** Visibility changes for a custom trigger (Escape, outside press, dismissal). */
  onOpenChange?: PopoverProps["onOpenChange"];
  /** Popover placement relative to the trigger. Default `bottom start`. */
  placement?: PopoverProps["placement"];
  /** Distance from the trigger in px. Default 6. */
  offset?: number;
  /**
   * Draws the menu open in the page where you write it, for docs, previews and tests. It covers nothing and does not take
   * the focus. Use it without a trigger. `isOpen={false}` hides it, and choosing an item calls `onOpenChange`.
   */
  inline?: boolean;
  /** Classes for the popover surface. */
  className?: string;
}

/**
 * A list of actions or options in a popover: row actions, "more" buttons,
 * display options. Items support a leading icon, a trailing shortcut,
 * danger tone, sections, separators, submenus and single/multiple
 * selection (`selectionMode`).
 *
 * Use inside `MenuTrigger` (or `SubmenuTrigger`). It brings its own popover; inside a
 * `Popover` of yours it is only the list, and that popover owns size and placement. For right-click menus use
 * `ContextMenu`. Not for choosing a form value (use Select/ComboBox) or for
 * navigation lists (use links).
 */
export function Menu<T extends object>({ placement, offset, size = "auto", className, triggerRef, isOpen, onOpenChange, inline = false, ...props }: MenuProps<T>) {
  // A SubmenuTrigger supplies its own placement ("end top") through the
  // popover context; explicit props would override it and stack the submenu
  // on top of its parent. Only root menus get the Kit defaults.
  const trigger = useSlottedContext(PopoverContext);
  const isSubmenu = trigger?.trigger === "SubmenuTrigger";
  // React Aria takes the trigger away from what a popover holds. So an open surface without one is already around
  // this menu, and a second popover would have nothing to open from.
  const surface = useContext(OverlayTriggerStateContext);
  if (inline) {
    if (isOpen === false) return null;
    return (
      <div data-slot="menu-popover" className={cn(popoverSurface, popoverWidths[size], className)}>
        <MenuList data-slot="menu" {...props} onClose={() => { props.onClose?.(); onOpenChange?.(false); }} />
      </div>
    );
  }
  if (surface && !trigger && !triggerRef && isOpen === undefined) {
    return <MenuList data-slot="menu" {...props} onClose={() => { props.onClose?.(); surface.close(); }} />;
  }
  return (
    <LayerPopover
      triggerRef={triggerRef}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement={placement ?? (isSubmenu ? undefined : "bottom start")}
      offset={offset ?? (isSubmenu ? undefined : 6)}
      data-slot="menu-popover"
      className={cn(popoverSurface, popoverWidths[size], className)}
    >
      <MenuList data-slot="menu" isSubmenu={isSubmenu} {...props} />
    </LayerPopover>
  );
}

/* ------------------------------------------------------------------------- */
/* Items                                                                      */
/* ------------------------------------------------------------------------- */

export interface MenuItemProps<T extends object = object> extends Omit<AriaMenuItemProps<T>, "children" | "className"> {
  ref?: Ref<HTMLDivElement>;
  /** Text of the item. */
  children?: ReactNode;
  /** Semantic leading visual, also used in selected controls. */
  leading?: OptionLeading;
  /** Explains why this item cannot be selected. */
  disabledReason?: string;
  /** Trailing shortcut hint, e.g. "⌘D". Display only — bind the key elsewhere. */
  shortcut?: string;
  /** Secondary line under the label. */
  description?: ReactNode;
  /** `danger` tints the item red (delete, remove, archive for good). */
  tone?: "default" | "danger";
  className?: string;
}

/**
 * One action or option in a `Menu`. Plain-string children set `textValue` for
 * type-ahead; pass `textValue` yourself for rich content. Shows a check (multiple)
 * or trailing check (single) when the menu has a `selectionMode`.
 */
export function MenuItem<T extends object>({
  children,
  leading,
  disabledReason,
  shortcut,
  description,
  tone = "default",
  className,
  textValue,
  ...props
}: MenuItemProps<T>) {
  return (
    <AriaMenuItem
      data-slot="menu-item"
      data-tone={tone}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      className={cn(
        "group flex min-h-control-compact pointer-coarse:min-h-(--size-step-11) cursor-pointer select-none items-center gap-2 rounded-sm px-3 py-1",
        "text-body text-foreground outline-none",
        "transition-[background-color,color] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
        "hover:bg-background-hover pressed:bg-background-active focus:bg-background-hover open:bg-background-hover",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--size-step-4)",
        tone === "danger" && "text-destructive",
        className,
      )}
      {...props}
    >
      {({ selectionMode, isSelected, hasSubmenu, isDisabled }) => (
        <OptionItemContent label={children} leading={leading} description={description} shortcut={shortcut} tone={tone} selectionMode={selectionMode} isSelected={isSelected} hasSubmenu={hasSubmenu} disabledReason={isDisabled ? disabledReason : undefined} textSlots />
      )}
    </AriaMenuItem>
  );
}

export interface MenuSectionProps<T extends object = object>
  extends Omit<AriaMenuSectionProps<T>, "children" | "items"> {
  /** Static `MenuItem`s (for dynamic lists, map them yourself). */
  children?: ReactNode;
  /** Small heading for the group. */
  title?: ReactNode;
}

/** Groups related items under an optional heading. Selection can be set per section. */
export function MenuSection<T extends object>({ title, children, className, ...props }: MenuSectionProps<T>) {
  return (
    <AriaMenuSection data-slot="menu-section" className={cn("px-1 not-first:pt-1 [&_[data-slot=menu-item]]:px-2", className)} {...props}>
      {title ? (
        <Header className="px-2 pt-1.5 pb-1 label-case text-2xs font-medium text-foreground-tertiary">
          {title}
        </Header>
      ) : null}
      {children}
    </AriaMenuSection>
  );
}

/** A hairline between groups of items. */
export function MenuSeparator({ className }: { className?: string }) {
  return <Separator data-slot="menu-separator" className={cn("h-[calc(0.5rem+1px)] border-none", className)} style={{ backgroundImage: "linear-gradient(var(--border-subtle), var(--border-subtle))", backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "100% 1px" }} />;
}

/* ------------------------------------------------------------------------- */
/* Context menu                                                               */
/* ------------------------------------------------------------------------- */

interface Point {
  x: number;
  y: number;
  /** Reading direction of what was right-clicked; the menu follows it. Without it the menu follows the page. */
  dir?: "ltr" | "rtl";
}

export interface UseContextMenuResult {
  /** Spread on the element that should open the menu on right-click. */
  triggerProps: { onContextMenu: (event: MouseEvent<HTMLElement>) => void };
  /** Spread on `<ContextMenu>`. */
  menuProps: { position: Point | null; onClose: () => void };
  isOpen: boolean;
  /** Open programmatically at a viewport point. */
  openAt: (point: Point) => void;
  close: () => void;
}

/**
 * State for a `ContextMenu`: opens on right-click (or the keyboard context-menu
 * key, positioned at the element) at the pointer position.
 */
export function useContextMenu(): UseContextMenuResult {
  const [position, setPosition] = useState<Point | null>(null);
  const close = useCallback(() => setPosition(null), []);
  const onContextMenu = useCallback((event: MouseEvent<HTMLElement>) => {
    event.preventDefault();
    const dir = directionOf(event.currentTarget);
    if (event.clientX === 0 && event.clientY === 0) {
      // Keyboard-invoked (Shift+F10 / menu key): anchor to the element instead.
      const rect = event.currentTarget.getBoundingClientRect();
      setPosition({ x: rect.left, y: rect.bottom, dir });
      return;
    }
    setPosition({ x: event.clientX, y: event.clientY, dir });
  }, []);
  return {
    triggerProps: { onContextMenu },
    menuProps: { position, onClose: close },
    isOpen: position !== null,
    openAt: setPosition,
    close,
  };
}

export interface ContextMenuProps<T extends object = object> extends Omit<AriaMenuProps<T>, "className" | "onClose"> {
  /** Where to open (from `useContextMenu().menuProps`); `null` = closed. */
  position: Point | null;
  /** Called when the menu closes. */
  onClose: () => void;
  className?: string;
}

/**
 * A `Menu` opened at the pointer by right-click. Pair with `useContextMenu()`:
 * spread `triggerProps` on the target and `menuProps` here.
 *
 * Always mirror its actions in a visible "more" `Menu` — context menus are
 * undiscoverable and absent on touch.
 */
export function ContextMenu<T extends object>({
  position,
  onClose,
  className,
  "aria-label": ariaLabelMessageOverride,
  ...props
}: ContextMenuProps<T>) {
  const t = useKitMessages();
  const ariaLabel = ariaLabelMessageOverride === undefined ? t("Context menu") : ariaLabelMessageOverride;
  const anchorRef = useRef<HTMLSpanElement>(null);
  if (!position) return null;
  return (
    <>
      {createPortal(
        <span
          ref={anchorRef}
          aria-hidden
          dir={position.dir}
          data-slot="context-menu-anchor"
          className="pointer-events-none fixed size-0"
          style={{
            // direction-exception: pointer x is a physical viewport coordinate
            left: position.x,
            top: position.y,
          }}
        />,
        document.body,
      )}
      <LayerPopover
        triggerRef={anchorRef}
        isOpen
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        placement="bottom start"
        offset={2}
        data-slot="context-menu"
        className={cn(popoverSurface, className)}
      >
        <MenuList aria-label={ariaLabel} autoFocus="first" onClose={onClose} {...props} />
      </LayerPopover>
    </>
  );
}

/** The list itself. A sheet or dialog opened from one of its items gives focus back to what opened this menu. */
function MenuList<T extends object>({ ref, isSubmenu, ...props }: AriaMenuProps<T> & { ref?: Ref<HTMLDivElement>; isSubmenu?: boolean }) {
  const remember = useRememberOpeners();
  const reopened = useReopenFocus<HTMLDivElement>(!isSubmenu);
  const { direction } = useLocale();
  const refs = useMemo(() => mergeRefs<HTMLDivElement>(remember, reopened, (list) => list ? mirrorSubmenuKeys(list, direction) : undefined, ref), [remember, reopened, direction, ref]);
  return <AriaMenu ref={refs} className={menuListClass} {...props} />;
}
