"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type HTMLAttributes, type Ref } from "react";
import { cn } from "../../lib/cn";
import { interactiveMotion } from "../../lib/surface-styles";
import { Button } from "../button/button";
import { Select } from "../select/select";
import { Tooltip } from "../tooltip/tooltip";

export interface PaginationProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Total items across every page. */
  total: number;
  /** Current page, starting at one (controlled). */
  page?: number;
  /** Initial page when uncontrolled. @default 1 */
  defaultPage?: number;
  /** Handle page Change from the pagination; provide it when the application needs to respond to that interaction. */
  onPageChange?: (page: number) => void;
  /** Rows per page. Omit for an internally managed size of ten. */
  pageSize?: number;
  /** Called before onPageChange(1) when the size changes. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Atomic page/size update for URL state. Use instead of separate callbacks. */
  onPaginationChange?: (pagination: { page: number; pageSize: number }) => void;
  /** Shows a Kit Select when supplied. */
  pageSizeOptions?: number[];
  /** Plural noun used in the range summary. @default "rows" */
  itemLabel?: string;
  /** Replaces the range with the selection count when greater than zero. */
  selectedCount?: number;
  /** Handle clear Selection from the pagination; provide it when the application needs to respond to that interaction. */
  onClearSelection?: () => void;
  /** Always use ‹ page / count ›; otherwise compact at narrow container widths. */
  compact?: boolean;
}

function pageWindow(page: number, count: number): Array<number | "ellipsis"> {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "ellipsis", count];
  if (page >= count - 3) return [1, "ellipsis", count - 4, count - 3, count - 2, count - 1, count];
  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", count];
}

/**
 * A shared footer for paginated tables and lists: range or selection at the
 * left, compact page controls at the right. Hides when there is only one
 * page, no selection and no size picker. Container queries collapse numbers to page / count.
 *
 * Use for finite result sets, rather than infinite scrolling. Pages are
 * one-based; controlled owners should update page and pageSize together.
 * Buttons and the size Select support Tab, Enter / Space and arrow keys.
 */
export function Pagination({
  total,
  page,
  defaultPage = 1,
  onPageChange,
  pageSize,
  onPageSizeChange,
  onPaginationChange,
  pageSizeOptions,
  itemLabel: itemLabelMessageOverride,
  selectedCount = 0,
  onClearSelection,
  compact = false,
  className,
  ref,
  ...props
}: PaginationProps) {
  const t = useKitMessages();
  const itemLabel = itemLabelMessageOverride === undefined ? t("rows") : itemLabelMessageOverride;
  const [internalPage, setInternalPage] = useState(defaultPage);
  const [internalPageSize, setInternalPageSize] = useState(10);
  const size = Math.max(1, pageSize ?? internalPageSize);
  const count = Math.max(1, Math.ceil(Math.max(0, total) / size));
  const current = Math.min(Math.max(1, page ?? internalPage), count);
  const start = total > 0 ? (current - 1) * size + 1 : 0;
  const end = Math.min(current * size, total);

  function changePage(next: number) {
    if (next < 1 || next > count || next === current) return;
    if (page === undefined) setInternalPage(next);
    onPaginationChange?.({ page: next, pageSize: size });
    onPageChange?.(next);
  }

  const hasSizePicker = !compact && pageSizeOptions?.some((option) => option > 0);
  if (count === 1 && selectedCount === 0 && !hasSizePicker) return null;

  return (
    <div {...props} ref={ref} data-slot="pagination" className={cn("@container/pagination min-w-0", className)}>
      <nav aria-label={t("Pagination")} data-compact={compact || undefined} className="flex flex-nowrap items-center justify-between gap-2 text-xs tabular-nums">
        <div data-slot="pagination-summary" className="flex min-w-0 items-center gap-1 text-foreground-tertiary">
          {selectedCount > 0 ? (
            <>
              <span className="truncate" title={t("{count} selected", { count: selectedCount })}>{t("{count} selected", { count: selectedCount })}</span>
              {onClearSelection ? (
                <>
                  <span aria-hidden>·</span>
                  <Button variant="ghost" size="sm" aria-label={t("Clear selection")} className={cn("px-1 text-foreground-secondary", interactiveMotion)} onPress={onClearSelection}>{t("Clear")}</Button>
                </>
              ) : null}
            </>
          ) : (
            <span className="truncate whitespace-nowrap" title={t("{start}–{end} of {total} {itemLabel}", { start, end, total, itemLabel })}>{t("{start}–{end} of {total} {itemLabel}", { start, end, total, itemLabel })}</span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {!compact && pageSizeOptions && pageSizeOptions.length > 0 ? (
            <Select
              aria-label={t("Rows per page")}
              size="compact"
              className="w-auto @max-xl/pagination:hidden"
              triggerClassName={cn("w-auto gap-1 border-transparent bg-transparent text-xs tabular-nums", interactiveMotion)}
              selectedKey={size}
              items={[...new Set([size, ...pageSizeOptions.filter((option) => option > 0)])].map((option) => ({ id: option, label: t("Rows {count}", { count: option }) }))}
              onSelectionChange={(key) => {
                const next = Number(key);
                if (key === null || next <= 0 || next === size) return;
                if (pageSize === undefined) setInternalPageSize(next);
                if (page === undefined) setInternalPage(1);
                onPaginationChange?.({ page: 1, pageSize: next });
                onPageSizeChange?.(next);
                onPageChange?.(1);
              }}
            />
          ) : null}
          <Tooltip content={t("Previous page")}>
            <Button variant="ghost" size="icon-sm" aria-label={t("Previous page")} disabled={current === 1} aria-disabled={current === 1 || undefined} onPress={() => changePage(current - 1)}>
              <ChevronLeft aria-hidden className="rtl:rotate-180" />
            </Button>
          </Tooltip>
          {!compact ? (
            <div data-slot="pagination-pages" className="flex items-center gap-0.5 @max-xl/pagination:hidden">
              {pageWindow(current, count).map((entry, index) => entry === "ellipsis" ? (
                <span key={`ellipsis-${index}`} data-slot="pagination-ellipsis" aria-hidden className="flex size-control-compact items-center justify-center text-foreground-tertiary">…</span>
              ) : (
                <Button
                  key={entry}
                  variant="ghost"
                  size="sm"
                  aria-label={t("Page {page}", { page: entry })}
                  aria-current={entry === current ? "page" : undefined}
                  className={cn("min-w-control-compact px-2", interactiveMotion, entry === current && "bg-background-active text-foreground shadow-card aria-[current=page]:hover:bg-background-active aria-[current=page]:pressed:bg-background-active")}
                  onPress={() => changePage(entry)}
                >{entry}</Button>
              ))}
            </div>
          ) : null}
          <span data-slot="pagination-compact" aria-label={t("Page {page} of {count}", { page: current, count })} className={cn("whitespace-nowrap px-1 text-foreground-secondary", !compact && "@xl/pagination:hidden")}>{current} / {count}</span>
          <Tooltip content={t("Next page")}>
            <Button variant="ghost" size="icon-sm" aria-label={t("Next page")} disabled={current === count} aria-disabled={current === count || undefined} onPress={() => changePage(current + 1)}>
              <ChevronRight aria-hidden className="rtl:rotate-180" />
            </Button>
          </Tooltip>
        </div>
      </nav>
    </div>
  );
}
