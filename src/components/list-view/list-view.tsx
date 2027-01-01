"use client";

import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import {
  Button as AriaButton,
  DropIndicator,
  GridList,
  GridListItem,
  useDragAndDrop,
  type DropTarget,
  type GridListItemProps,
  type GridListProps,
  type Key,
  type Selection,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { insetRows, interactiveRow, rowPadding, type ListInset } from "../../lib/surface-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { toReorderArgs, type ListReorderPosition } from "./reorder";
import { OptionItemContent } from "../option/option-item-content";
import type { LeadingVisual } from "../option/option";

// The package builds without Node types. Consumer bundlers replace `process.env.NODE_ENV`; without a bundler the warning is skipped.
declare const process: { env: { NODE_ENV?: string } };

export interface ListViewProps<T extends object>
  extends Omit<GridListProps<T>, "className" | "layout" | "children"> {
  className?: string;
  /** The `ListRow`s, or a function that renders one per item. */
  children: GridListProps<T>["children"];
  /**
   * Keeps at least one row selected: pressing the selected row, or Escape, no longer clears the selection. For a list
   * beside the record it opens, where one row is always the open one.
   * @default false
   */
  disallowEmptySelection?: boolean;
  /** Dense 36px rows (default) matching DESIGN.md list density. */
  density?: "default" | "compact";
  /**
   * Rows run edge to edge with a hairline between them (on the edge of the `CardHeader`, 12px tall padding), for a
   * list that fills a `Card` under its `CardHeader`, such as "Recent shipments". The list has a
   * rule above its first row. Leave it off for a list that stands on the page.
   */
  divided?: boolean;
  /**
   * Lines the text of the rows up with the title above the list, while the fill of a hovered or selected row is wider.
   * `inside`: the list fills a `Card` without padding, a pane or a drawer, and its rows stay off the line around it.
   * `outside`: the list stands in a padded `Card` or `CardContent`, and the fill reaches 12px past its edge.
   * Ignored when `divided`.
   */
  inset?: ListInset;
  /**
   * Turns on reordering: every row drags from anywhere on it (long press on touch) and shows a drag handle and move up / move down buttons. Called with the
   * moved keys, the row they were dropped on, and which side. The app reorders its items (see
   * `reorderListItems`). A passed `dragAndDropHooks` is ignored when this is set. Give every row an `id`;
   * a grouped list is one `ListView` per `ListRowGroup`, each reordering on its own.
   */
  onReorder?: (keys: Key[], target: Key, position: ListReorderPosition) => void;
  /** Keeps the handles and move buttons visible but disabled, e.g. while a save is running or for view-only users. */
  isReorderDisabled?: boolean;
  /** Why reordering is locked; shown on the disabled move buttons (tooltip + screen-reader text). */
  reorderDisabledReason?: string;
}

interface ListReorder {
  onReorder: (keys: Key[], target: Key, position: ListReorderPosition) => void;
  isDisabled: boolean;
  disabledReason?: string;
  /** Row keys in display order, read from `items` or from the static rows. */
  keys: Key[];
}

/** Row keys in display order: `items` (RAC reads `key`, then `id`) or the `id` of each static row. */
function rowKeys(items: Iterable<object> | undefined, children: ReactNode | ((item: never) => ReactNode)): Key[] {
  if (items) return [...items].map((item) => (item as { key?: Key; id?: Key }).key ?? (item as { id: Key }).id);
  if (typeof children === "function") return [];
  return staticRowKeys(children);
}

/** `id` of each static row, looking through fragments (a `ListRowGroup` heading has none and is skipped). */
function staticRowKeys(children: ReactNode): Key[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ id?: Key; children?: ReactNode }>(child)) return [];
    if (child.props.id != null) return [child.props.id];
    return staticRowKeys(child.props.children);
  });
}

let warnedMissingRowId = false;

/** Elements that keep their own pointer behavior: pressing one never starts a row drag. */
const OWN_POINTER_BEHAVIOR =
  'a[href], button, input, select, textarea, label, summary, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="menuitem"], [role="combobox"], [role="textbox"], [role="slider"]';

/**
 * The whole row is the drag source (React Aria makes the row `draggable`; touch starts with the browser's
 * long press, so scrolling still works). The only addition: a press that starts on a link, button, input or
 * other control inside the row never turns into a drag. The drag handle itself is exempt.
 */
function useRowDragFromBody(row: HTMLElement | null, enabled: boolean) {
  useEffect(() => {
    if (!enabled || !row) return;
    let startedOnControl = false;
    const onPointerDown = (event: PointerEvent) => {
      const control = event.target instanceof Element ? event.target.closest(OWN_POINTER_BEHAVIOR) : null;
      startedOnControl = control != null && control !== row && row.contains(control) && !control.closest('[data-slot="list-row-drag-handle"]');
    };
    const onDragStart = (event: DragEvent) => {
      if (!startedOnControl) return;
      event.preventDefault();
      event.stopPropagation();
    };
    row.addEventListener("pointerdown", onPointerDown, true);
    row.addEventListener("dragstart", onDragStart, true);
    return () => {
      row.removeEventListener("pointerdown", onPointerDown, true);
      row.removeEventListener("dragstart", onDragStart, true);
    };
  }, [row, enabled]);
}

const ListReorderContext = createContext<ListReorder | null>(null);

/** Drop line between rows while dragging; internal (not part of the public API). */
export function ListDropIndicator({ target }: { target: DropTarget }) {
  return (
    <DropIndicator
      target={target}
      data-slot="list-drop-indicator"
      className="h-(--size-step-1) rounded-pill bg-transparent outline-none drop-target:bg-primary drop-target:forced-on"
    />
  );
}

/**
 * Work-item list built on React Aria GridList: keyboard navigation,
 * single/multi selection, and optional reordering. Pair each row with `ListRow`
 * (title + trailing property slots). Pass `onReorder` for a sortable list: every
 * row can be dragged anywhere (long press on touch) and also has a drag handle and move up / move down
 * buttons (the keyboard and screen-reader way), with a drop line while dragging.
 *
 * Use for issues, tasks and leads. Data-heavy admin tables should use
 * `DataTable`. Boards use the app kanban patterns.
 */
export function ListView<T extends object>({
  className,
  density = "default",
  divided = false,
  inset,
  selectionMode = "single",
  onReorder,
  isReorderDisabled = false,
  reorderDisabledReason,
  dragAndDropHooks,
  ...props
}: ListViewProps<T>) {
  const reorder = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ "text/plain": String(key) })),
    onReorder: (event) => onReorder?.(...toReorderArgs(event)),
    renderDropIndicator: (target) => <ListDropIndicator target={target} />,
  });
  const list = (
    <GridList
      data-slot="list-view"
      data-density={density}
      data-divided={divided || undefined}
      data-inset={divided ? undefined : inset}
      data-reorderable={onReorder ? "" : undefined}
      // Tab (not only the arrows) walks from a row to its drag handle and move buttons.
      keyboardNavigationBehavior={onReorder ? "tab" : undefined}
      dragAndDropHooks={onReorder ? (isReorderDisabled ? undefined : reorder.dragAndDropHooks) : dragAndDropHooks}
      selectionMode={selectionMode}
      className={cn(
        "group/list-view flex flex-col outline-none",
        divided ? "gap-0 divide-y divide-border-subtle border-t border-border-subtle" : inset ? insetRows[inset] : density === "compact" ? "gap-0" : "gap-px has-[>[data-slot=conversation-row]]:gap-0.5",
        className,
      )}
      {...props}
    />
  );
  return onReorder ? (
    <ListReorderContext.Provider value={{ onReorder, isDisabled: isReorderDisabled, disabledReason: reorderDisabledReason, keys: rowKeys(props.items, props.children) }}>{list}</ListReorderContext.Provider>
  ) : (
    list
  );
}

export interface ListRowProps extends Omit<GridListItemProps, "className" | "children"> {
  className?: string;
  /** Primary label (title). */
  title: ReactNode;
  /** Secondary meta under the title (id, client, due…). */
  subtitle?: ReactNode;
  /** Trailing property pickers / badges (status, assignee, priority). */
  trailing?: ReactNode;
  /** Visual before the text: `{ kind: "avatar", name }` and the like in the Kit's size, or an element such as `<Avatar size="md" />`, as in `Chip`. Decorative: the title names the row. */
  leading?: LeadingVisual;
  /** The row's content. */
  children?: ReactNode;
}

/** Move up / move down buttons: the keyboard and screen-reader way to reorder. Internal. */
function ListRowMoveButtons({ rowKey, label, reorder }: { rowKey: Key; label?: string; reorder: ListReorder }) {
  const t = useKitMessages();
  const wrapper = useRef<HTMLDivElement>(null);
  const pressed = useRef<"up" | "down" | null>(null);
  const index = reorder.keys.indexOf(rowKey);
  const before = index > 0 ? reorder.keys[index - 1] : null;
  const after = index >= 0 && index < reorder.keys.length - 1 ? reorder.keys[index + 1] : null;
  const hasBefore = before != null;
  const hasAfter = after != null;

  // A move can leave the pressed button disabled (the row reached an end): hand focus to its partner.
  useEffect(() => {
    const was = pressed.current;
    if (!was) return;
    pressed.current = null;
    const pressedGone = was === "up" ? !hasBefore : !hasAfter;
    if (pressedGone) wrapper.current?.querySelector<HTMLElement>(`[data-move="${was === "up" ? "down" : "up"}"]:not(:disabled)`)?.focus();
  }, [hasBefore, hasAfter]);

  const reason = reorder.isDisabled ? (reorder.disabledReason ?? t("Reordering is unavailable right now")) : undefined;
  const upLabel = label ? t("Move {label} up", { label }) : t("Move up");
  const downLabel = label ? t("Move {label} down", { label }) : t("Move down");
  return (
    <div
      ref={wrapper}
      data-slot="list-row-reorder"
      className="flex shrink-0 items-center gap-0.5"
      // Keep the move buttons from activating the row.
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      <Button
        variant="ghost"
        size="icon-xs"
        data-move="up"
        aria-label={upLabel}
        disabled={reorder.isDisabled || !hasBefore}
        disabledReason={reason}
        onPress={() => {
          pressed.current = "up";
          reorder.onReorder([rowKey], before!, "before");
        }}
      >
        <ChevronUp />
      </Button>
      <Button
        variant="ghost"
        size="icon-xs"
        data-move="down"
        aria-label={downLabel}
        disabled={reorder.isDisabled || !hasAfter}
        disabledReason={reason}
        onPress={() => {
          pressed.current = "down";
          reorder.onReorder([rowKey], after!, "after");
        }}
      >
        <ChevronDown />
      </Button>
    </div>
  );
}

/**
 * One row in a `ListView`: at least 36px tall (taller with a subtitle), title + optional subtitle, trailing
 * property slots. Interactive controls inside `trailing` / `leading` should
 * stop propagation so they don't activate the row. In a `ListView` with `onReorder` the row also shows a
 * drag handle and move up / move down buttons (give the row an `id`). The whole row is the drag source,
 * on mouse and on touch (long press); controls inside the row never start a drag.
 */
export function ListRow({
  title,
  subtitle,
  trailing,
  leading,
  className,
  children,
  ...props
}: ListRowProps) {
  const t = useKitMessages();
  const reorder = useContext(ListReorderContext);
  const label = typeof title === "string" ? title : undefined;
  const [rowElement, setRowElement] = useState<HTMLDivElement | null>(null);
  useRowDragFromBody(rowElement, reorder != null && !reorder.isDisabled);
  const missingId = reorder != null && props.id == null;
  useEffect(() => {
    if (missingId && !warnedMissingRowId && typeof process !== "undefined" && process.env.NODE_ENV !== "production") {
      warnedMissingRowId = true;
      console.warn("[kit] ListRow inside a ListView with onReorder needs an `id`; without it the row has no move up / move down buttons.");
    }
  }, [missingId]);
  return (
    <GridListItem
      ref={setRowElement}
      data-slot="list-row"
      textValue={typeof title === "string" ? title : undefined}
      data-lines={subtitle != null ? 2 : 1}
      className={cn(
        // min-h, not h: a subtitle adds a second line, and two lines in a
        // fixed 36px row overflow into the next one. The shared row padding
        // keeps every list on the same vertical rhythm as the card header.
        "group flex min-h-row min-w-0 items-center gap-3 rounded-control outline-none",
        rowPadding.default,
        interactiveRow,
        // In a divided list the row spans the card edge to edge; the list owns
        // the hairlines through divide-y.
        "group-data-divided/list-view:rounded-none",
        "group-data-divided/list-view:focus-visible:ring-inset",
        "group-data-divided/list-view:px-(--card-inset,var(--size-step-4)) group-data-inset/list-view:px-3",
        "selected:hover:bg-background-selected",
        // Grab cursor only while the row can really be dragged (`allows-dragging` is absent when locked).
        "allows-dragging:cursor-grab dragging:cursor-grabbing dragging:opacity-50 drop-target:bg-background-hover",
        className,
      )}
      {...props}
    >
      {({ selectionMode, isSelected }) => <>
        {reorder ? (
          <AriaButton
            slot="drag"
            data-slot="list-row-drag-handle"
            isDisabled={reorder.isDisabled}
            // React Aria names the handle, but not while nothing can be dragged.
            aria-label={reorder.isDisabled ? label ? t("Drag {label}", { label }) : t("Drag") : undefined}
            className="flex size-(--size-step-6) shrink-0 items-center justify-center enabled:cursor-grab rounded-sm text-foreground-tertiary outline-none transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover hover:text-foreground active:bg-background-active pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed data-disabled:cursor-not-allowed disabled:opacity-50"
          >
            <GripVertical aria-hidden className="size-(--size-step-4)" />
          </AriaButton>
        ) : null}
        <OptionItemContent label={title} description={subtitle} leading={leading} selectionMode={selectionMode} isSelected={isSelected} labelClassName="font-medium tracking-tight" />
        {children}
      {trailing ? (
        <div
          className="flex shrink-0 items-center gap-1.5 self-center text-foreground-secondary tabular-nums"
          // Keep property pickers from activating the row.
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
        >
          {trailing}
        </div>
      ) : null}
        {reorder && props.id != null ? <ListRowMoveButtons rowKey={props.id} label={label} reorder={reorder} /> : null}
      </>}
    </GridListItem>
  );
}

export interface ListRowGroupProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Group heading (e.g. status name). */
  label: ReactNode;
  /** Optional count badge text. */
  count?: number | string;
  /**
   * Set when the group's `ListView` is `divided`: the heading takes the same inset as the rows
   * (and the `CardHeader`) instead of the 8px of a free-standing list.
   * @default false
   */
  divided?: boolean;
}

/**
 * Visual group heading above a block of `ListRow`s. Pass `divided` when the list below is a
 * `divided` `ListView` in a `Card`, so the heading lines up with the rows. Not a RAC section —
 * place it above a `ListView`, one `ListView` per group (each group reorders on its own with `onReorder`).
 */
export function ListRowGroup({ label, count, divided = false, className, ref, ...props }: ListRowGroupProps) {
  return (
    <div
      ref={ref}
      data-slot="list-row-group"
      data-divided={divided || undefined}
      className={cn(
        "flex h-(--size-step-8) items-center gap-2 label-case text-2xs font-medium text-foreground-tertiary",
        divided ? "px-(--card-inset,var(--size-step-4))" : "px-2",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 truncate">{label}</span>
      {count != null ? <span className="shrink-0 tabular-nums text-foreground-tertiary">{count}</span> : null}
    </div>
  );
}

export type { Selection };
