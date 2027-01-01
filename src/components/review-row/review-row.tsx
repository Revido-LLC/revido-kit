"use client";
import type { ComponentProps, ReactNode } from "react";
import { Button, type ButtonProps } from "../button/button";
import { cn } from "../../lib/cn";
import { cardSurface } from "../../lib/surface-styles";

export interface ReviewRowProps extends ComponentProps<"div"> {
  /** What is reviewed, with its source. */
  context: ReactNode;
  /** Facts beside it, such as extracted values. */
  summary?: ReactNode;
  /** Review content shown by review row; provide it for the proposed change being inspected. */
  review?: ReactNode;
  /** Marks the current row. */
  selected?: boolean;
  /** Draws the line, corners and shadow of a Card around it, for a row that stands on its own. Leave it off in a list, where the rows share one frame. */
  framed?: boolean;
}
/** Review a prepared action beside its source. Container width, not device width, determines the layout. In a list the rows are divided by a line; `framed` is for one on its own. */
export function ReviewRow({ context, summary, review, selected, framed, className, ...props }: ReviewRowProps) {
  return <div {...props} data-slot="review-row" data-selected={selected || undefined} data-framed={framed || undefined}
    className={cn("@container/review-row min-w-0 shrink-0", framed ? cardSurface : "border-b border-border-subtle bg-background", selected && "bg-primary-subtle/30", className)}>
    <div data-slot="review-row-layout" className="grid min-w-0 grid-cols-1 @3xl/review-row:grid-cols-3">
      <div data-slot="review-row-context" className="min-w-0 p-4 @3xl/review-row:p-5">{context}</div>
      {summary ? <div data-slot="review-row-summary" className="min-w-0 px-4 pb-4 @3xl/review-row:border-s @3xl/review-row:border-border-subtle @3xl/review-row:p-5">{summary}</div> : null}
      {review ? <div data-slot="review-row-review" className="flex min-w-0 flex-col gap-3 px-4 pb-4 @3xl/review-row:border-s @3xl/review-row:border-border-subtle @3xl/review-row:p-5">{review}</div> : null}
    </div>
  </div>;
}

export interface ReviewValuesProps extends ComponentProps<"dl"> {
  /** The labelled values, in order. */
  items: readonly { label: string; value: string; emphasis?: boolean }[];
}
/** Consumer-formatted values. No arithmetic, parsing, currencies or approval logic live here. */
export function ReviewValues({ items, className, ...props }: ReviewValuesProps) {
  return <dl {...props} data-slot="review-values" className={cn("m-0 grid min-w-0 gap-2 text-sm", className)}>
    {items.map((item, index) => <div key={index} className={cn("flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1", item.emphasis ? "border-t border-border pt-2 font-semibold text-foreground" : "text-foreground-secondary")}>
      <dt className="min-w-0 flex-1 wrap-anywhere">{item.label}</dt><dd className="m-0  min-w-0 max-w-full shrink-0 wrap-anywhere text-end tabular-nums">{item.value}</dd>
    </div>)}
  </dl>;
}

/** Multiline prepared content opener. A control-shaped focus/hover surface, separate from the commit action. */
export function ReviewSummaryButton({className,...props}:ButtonProps){
 return <Button {...props} variant="ghost" height="content" data-slot="review-summary-button" className={cn("w-full flex-col items-start gap-3 px-0 py-0",className)}/>;
}
