"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";

export interface CursorPaginationProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** There is an earlier page; turns the previous button on. */
  hasPrevious: boolean;
  /** There is a later page; turns the next button on. */
  hasNext: boolean;
  /** Called for the previous page. */
  onPrevious: () => void;
  /** Called for the next page. */
  onNext: () => void;
  /** Disable navigation while the next result window is loading. */
  isPending?: boolean;
  /** App-owned window summary; no total or page count is inferred. */
  summary?: ReactNode;
  /** Accessible name of the previous button. @default "Previous results" */
  previousLabel?: string;
  /** Accessible name of the next button. @default "Next results" */
  nextLabel?: string;
}

/**
 * Previous/next navigation for opaque cursor windows without a known total.
 * The app owns cursors, history and the summary. Use Pagination for counted
 * pages; this footer intentionally shows no page numbers or size picker.
 */
export function CursorPagination({ hasPrevious, hasNext, onPrevious, onNext, isPending = false, summary, previousLabel: previousLabelMessageOverride, nextLabel: nextLabelMessageOverride, className, ...props }: CursorPaginationProps) {
  const t = useKitMessages();
  const previousLabel = previousLabelMessageOverride === undefined ? t("Previous results") : previousLabelMessageOverride;
  const nextLabel = nextLabelMessageOverride === undefined ? t("Next results") : nextLabelMessageOverride;
  return <div {...props} data-slot="cursor-pagination" className={cn("min-w-0", className)}>
    <nav aria-label={t("Pagination")} className="flex items-center justify-between gap-2 text-xs tabular-nums">
      <span className="min-w-0 truncate text-foreground-tertiary" title={typeof summary === "string" ? summary : undefined}>{summary}</span>
      <div className="flex shrink-0 items-center gap-1">
        <Button variant="ghost" size="icon-sm" aria-label={previousLabel} disabled={isPending || !hasPrevious} onPress={onPrevious}><ChevronLeft aria-hidden className="rtl:rotate-180" /></Button>
        <Button variant="ghost" size="icon-sm" aria-label={nextLabel} disabled={isPending || !hasNext} onPress={onNext}><ChevronRight aria-hidden className="rtl:rotate-180" /></Button>
      </div>
    </nav>
  </div>;
}
