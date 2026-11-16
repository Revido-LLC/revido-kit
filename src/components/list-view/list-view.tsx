"use client";

import type { HTMLAttributes, ReactNode, Ref } from "react";
import {
  GridList,
  GridListItem,
  type GridListItemProps,
  type GridListProps,
  type Selection,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { OptionItemContent } from "../option/option-item-content";
import type { OptionLeading } from "../option/option";

export interface ListViewProps<T extends object>
  extends Omit<GridListProps<T>, "className" | "layout" | "children"> {
  className?: string;
  /** Content rendered inside the list view; provide it when composing its body or slots. */
  children: GridListProps<T>["children"];
  /** Dense 36px rows (default) matching DESIGN.md list density. */
  density?: "default" | "compact";
}

/**
 * Work-item list built on React Aria GridList: keyboard navigation,
 * single/multi selection, and optional drag. Pair each row with `ListRow`
 * (title + trailing property slots).
 *
 * Use for issues, tasks and leads. Data-heavy admin tables should use
 * `DataTable`. Boards use the app kanban patterns.
 */
export function ListView<T extends object>({
  className,
  density = "default",
  selectionMode = "single",
  ...props
}: ListViewProps<T>) {
  return (
    <GridList
      data-slot="list-view"
      data-density={density}
      selectionMode={selectionMode}
      className={cn(
        "flex flex-col outline-none",
        density === "compact" ? "gap-0" : "gap-px",
        className,
      )}
      {...props}
    />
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
  /** Semantic leading visual (status, priority, avatar, icon). */
  leading?: OptionLeading;
  /** Content rendered inside the list row; provide it when composing its body or slots. */
  children?: ReactNode;
}

/**
 * One row in a `ListView`: at least 36px tall (taller with a subtitle), title + optional subtitle, trailing
 * property slots. Interactive controls inside `trailing` / `leading` should
 * stop propagation so they don't activate the row.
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
  return (
    <GridListItem
      data-slot="list-row"
      textValue={typeof title === "string" ? title : undefined}
      data-lines={subtitle != null ? 2 : 1}
      className={cn(
        // min-h, not h: a subtitle adds a second line, and two lines in a
        // fixed 36px row overflow into the next one.
        "group flex min-h-row min-w-0 items-center gap-3 rounded-control px-3 outline-none",
        subtitle != null ? "py-2" : "py-1",
        "transition-colors duration-(--duration-fast) ease-standard",
        "hover:bg-background-hover focus-visible:ring-3 focus-visible:ring-ring/35",
        "selected:bg-background-selected selected:hover:bg-background-selected",
        "disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {({ selectionMode, isSelected }) => <>
        <OptionItemContent label={title} description={subtitle} leading={leading} selectionMode={selectionMode} isSelected={isSelected} labelClassName="font-medium" />
        {children}
      {trailing ? (
        <div
          className="flex shrink-0 items-center gap-1.5"
          // Keep property pickers from activating the row.
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
        >
          {trailing}
        </div>
      ) : null}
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
}

/**
 * Visual group heading above a block of `ListRow`s. Not a RAC section —
 * nest rows as siblings under `ListView` and place this between them, or
 * wrap static groups outside selection.
 */
export function ListRowGroup({ label, count, className, ref, ...props }: ListRowGroupProps) {
  return (
    <div
      ref={ref}
      data-slot="list-row-group"
      className={cn(
        "flex h-(--size-step-8) items-center gap-2 px-2 text-2xs font-medium tracking-wide text-foreground-tertiary uppercase",
        className,
      )}
      {...props}
    >
      <span>{label}</span>
      {count != null ? <span className="tabular-nums text-foreground-quaternary">{count}</span> : null}
    </div>
  );
}

export type { Selection };
