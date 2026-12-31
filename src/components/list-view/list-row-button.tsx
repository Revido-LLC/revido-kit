"use client";
import type { ComponentProps, ReactNode } from "react";
import { Button, type ButtonProps } from "../button/button";
import { cn } from "../../lib/cn";
import { insetRows, type ListInset } from "../../lib/surface-styles";
export interface ListRowButtonProps extends Omit<ButtonProps, "children" | "title" | "height"> {
 /** Replaces the `data-slot` marker, for Kit slot styling only. */
 "data-slot"?: string;
 /** First line of the row. */
 title: ReactNode;
 /** Line below the title. */
 description?: ReactNode;
 /** Date, owner or status at the end of the first line. */
 meta?: ReactNode;
 /** Icon, avatar or other visual before the text. */
 leading?: ReactNode;
 /** Metadata or status after the text. */
 trailing?: ReactNode;
 /** Extra line below the description. */
 supporting?: ReactNode;
 /** `comfortable` uses larger text. @default "compact" */
 density?: "compact" | "comfortable";
 /** Marks the current row. */
 selected?: boolean;
 /** Makes the title bold for something not seen yet. */
 unread?: boolean;
}
/** An accessible list row opener with consistent wrapping and optional metadata. Separate actions belong beside it. */
export function ListRowButton({title,description,meta,leading,trailing,supporting,density="compact",selected,unread,className,"data-slot": slot="list-row-button",...props}:ListRowButtonProps){
 return <Button {...props} variant="ghost" height="content" data-slot={slot} data-selected={selected || undefined} aria-current={selected ? "true" : undefined}
 className={cn("w-full items-start gap-3 px-3 py-2.5",selected && "bg-background-selected hover:bg-background-selected",className)}>
 {leading ? <span className="shrink-0">{leading}</span> : null}<span className="flex min-w-0 flex-1 flex-col gap-1"><span className="flex min-w-0 items-baseline justify-between gap-3"><span className={cn("min-w-0 truncate",density === "comfortable" ? "text-base" : "text-body",unread ? "font-semibold" : "font-medium")}>{title}</span>{meta ? <span className="shrink-0 text-xs text-foreground-secondary">{meta}</span> : null}</span>{description ? <span className={cn("block truncate text-foreground-secondary",density === "comfortable" ? "text-sm" : "text-xs")}>{description}</span> : null}{supporting ? <span className={cn("min-w-0 text-foreground-secondary",density === "comfortable" ? "text-sm" : "text-xs")}>{supporting}</span> : null}</span>{trailing ? <span className="shrink-0 self-center text-foreground-secondary">{trailing}</span> : null}</Button>;
}

export interface ListRowsProps extends ComponentProps<"div"> {
  /** The `ListRowButton`s or `RecordRow`s, in the order they are shown. */
  children: ReactNode;
  /**
   * Where the space around the rows goes. `inside` (default): for a `Card` without padding, a pane or a drawer. `outside`: in a
   * padded `Card` or `CardContent`; the text of the rows stays on the edge of the title and the fill reaches 12px past it.
   */
  inset?: ListInset;
}

/**
 * The column around `ListRowButton`s and `RecordRow`s in a `Card`, a pane or a drawer. It owns the space beside and between the
 * rows, so the fill of a selected row never touches the line around the list, and the text starts on the edge of the
 * `CardHeader`. Give it `role="group"` and a label when no heading names the list. For `ListRow`s, use `ListView` with `inset`.
 */
export function ListRows({ inset = "inside", className, ...props }: ListRowsProps) {
  return <div data-slot="list-rows" data-inset={inset} className={cn("flex min-w-0 flex-col", insetRows[inset], className)} {...props} />;
}
