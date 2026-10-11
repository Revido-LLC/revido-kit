"use client";

import { Check, ChevronRight } from "lucide-react";
import { Children, isValidElement, useCallback, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  Header,
  Keyboard,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  MenuTrigger as AriaMenuTrigger,
  Popover as AriaPopover,
  PopoverContext,
  Separator,
  SubmenuTrigger as AriaSubmenuTrigger,
  Text,
  type MenuItemProps as AriaMenuItemProps,
  type MenuProps as AriaMenuProps,
  type MenuSectionProps as AriaMenuSectionProps,
  type MenuTriggerProps as AriaMenuTriggerProps,
  type PopoverProps,
  type SubmenuTriggerProps as AriaSubmenuTriggerProps,
  useSlottedContext,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { kitLayerStyle, popoverSurface } from "../../lib/overlay";

const menuListClass = "max-h-[inherit] min-w-45 overflow-auto p-1 outline-none";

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
  /** Classes for the popover surface. */
  className?: string;
}

/**
 * A list of actions or options in a popover: row actions, "more" buttons,
 * display options. Items support a leading icon, a trailing shortcut,
 * danger tone, sections, separators, submenus and single/multiple
 * selection (`selectionMode`).
 *
 * Use inside `MenuTrigger` (or `SubmenuTrigger`); for right-click menus use
 * `ContextMenu`. Not for choosing a form value (use Select/ComboBox) or for
 * navigation lists (use links).
 */
export function Menu<T extends object>({ placement, offset, className, triggerRef, isOpen, onOpenChange, ...props }: MenuProps<T>) {
  // A SubmenuTrigger supplies its own placement ("end top") through the
  // popover context; explicit props would override it and stack the submenu
  // on top of its parent. Only root menus get the Kit defaults.
  const isSubmenu = useSlottedContext(PopoverContext)?.trigger === "SubmenuTrigger";
  return (
    <AriaPopover
      triggerRef={triggerRef}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement={placement ?? (isSubmenu ? undefined : "bottom start")}
      offset={offset ?? (isSubmenu ? undefined : 6)}
      data-slot="menu-popover"
      className={cn(popoverSurface, className)}
      style={kitLayerStyle}
    >
      <AriaMenu data-slot="menu" className={menuListClass} {...props} />
    </AriaPopover>
  );
}

/* ------------------------------------------------------------------------- */
/* Items                                                                      */
/* ------------------------------------------------------------------------- */

export interface MenuItemProps<T extends object = object> extends Omit<AriaMenuItemProps<T>, "children" | "className"> {
  children?: ReactNode;
  /** Leading icon (16px lucide icon). */
  icon?: ReactNode;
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
 * or dot (single) when the menu has a `selectionMode`.
 */
export function MenuItem<T extends object>({
  children,
  icon,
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
        "group flex min-h-control-compact cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1",
        "text-body text-foreground outline-none",
        "hover:bg-background-hover focus:bg-background-hover open:bg-background-hover",
        "disabled:cursor-not-allowed disabled:text-foreground-quaternary",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        tone === "danger" && "text-destructive hover:bg-destructive-subtle focus:bg-destructive-subtle",
        className,
      )}
      {...props}
    >
      {({ selectionMode, isSelected, hasSubmenu }) => (
        <>
          {selectionMode !== "none" ? (
            <span aria-hidden className="flex size-4 shrink-0 items-center justify-center">
              {isSelected ? (
                selectionMode === "multiple" ? (
                  <Check />
                ) : (
                  <span className="size-1.5 rounded-pill bg-current" />
                )
              ) : null}
            </span>
          ) : null}
          <span className="flex min-w-0 flex-1 flex-col">
            <Text slot="label" data-slot="menu-item-label" className="flex min-w-0 flex-row items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
              {icon ? (
                <span
                  aria-hidden
                  className={cn(
                    "flex shrink-0 items-center gap-2 [&_svg]:size-4",
                    tone === "danger" ? "text-destructive" : "text-foreground-tertiary",
                  )}
                >
                  {icon}
                </span>
              ) : null}
              {/* Text nodes need their own flex item to ellipsize beside icons.
                  Rich children stay accessible; they are not all decorative icons. */}
              {Children.toArray(children).map((child, index) => (
                <span key={index} className={cn("min-w-0 truncate", isValidElement(child) ? "flex items-center" : "flex-1")}>
                  {child}
                </span>
              ))}
            </Text>
            {description ? (
              <Text slot="description" className="truncate text-xs text-foreground-tertiary">
                {description}
              </Text>
            ) : null}
          </span>
          {shortcut ? (
            <Keyboard className="ml-auto pl-3 font-sans text-xs text-foreground-tertiary">{shortcut}</Keyboard>
          ) : null}
          {hasSubmenu ? <ChevronRight aria-hidden className="ml-auto text-foreground-tertiary" /> : null}
        </>
      )}
    </AriaMenuItem>
  );
}

export interface MenuSectionProps<T extends object = object>
  extends Omit<AriaMenuSectionProps<T>, "children" | "items"> {
  /** Static `MenuItem`s (for dynamic lists, map them yourself). */
  children?: ReactNode;
  /** Small uppercase heading for the group. */
  title?: ReactNode;
}

/** Groups related items under an optional heading. Selection can be set per section. */
export function MenuSection<T extends object>({ title, children, className, ...props }: MenuSectionProps<T>) {
  return (
    <AriaMenuSection data-slot="menu-section" className={cn("not-first:mt-1", className)} {...props}>
      {title ? (
        <Header className="px-2 pt-1.5 pb-1 text-2xs font-medium tracking-wide text-foreground-tertiary uppercase">
          {title}
        </Header>
      ) : null}
      {children}
    </AriaMenuSection>
  );
}

/** A hairline between groups of items. */
export function MenuSeparator({ className }: { className?: string }) {
  return <Separator data-slot="menu-separator" className={cn("-mx-1 my-1 h-px border-none bg-border-subtle", className)} />;
}

/* ------------------------------------------------------------------------- */
/* Context menu                                                               */
/* ------------------------------------------------------------------------- */

interface Point {
  x: number;
  y: number;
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
    if (event.clientX === 0 && event.clientY === 0) {
      // Keyboard-invoked (Shift+F10 / menu key): anchor to the element instead.
      const rect = event.currentTarget.getBoundingClientRect();
      setPosition({ x: rect.left, y: rect.bottom });
      return;
    }
    setPosition({ x: event.clientX, y: event.clientY });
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
  "aria-label": ariaLabel = "Context menu",
  ...props
}: ContextMenuProps<T>) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  if (!position) return null;
  return (
    <>
      {createPortal(
        <span
          ref={anchorRef}
          aria-hidden
          data-slot="context-menu-anchor"
          className="pointer-events-none fixed size-0"
          style={{ left: position.x, top: position.y }}
        />,
        document.body,
      )}
      <AriaPopover
        triggerRef={anchorRef}
        isOpen
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        placement="bottom start"
        offset={2}
        data-slot="context-menu"
        className={cn(popoverSurface, className)}
        style={kitLayerStyle}
      >
        <AriaMenu aria-label={ariaLabel} autoFocus="first" onClose={onClose} className={menuListClass} {...props} />
      </AriaPopover>
    </>
  );
}
