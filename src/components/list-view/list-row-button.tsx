"use client";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "../button/button";
import { cn } from "../../lib/cn";
export interface ListRowButtonProps extends Omit<ButtonProps, "children" | "title"> {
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
 /** Row spacing for the list row button; use compact in dense lists and default or comfortable where space allows. */
 density?: "compact" | "comfortable";
 /** Marks the current row. */
 selected?: boolean;
 /** Makes the title bold for something not seen yet. */
 unread?: boolean;
}
/** An accessible list row opener with consistent wrapping and optional metadata. Separate actions belong beside it. */
export function ListRowButton({title,description,meta,leading,trailing,supporting,density="compact",selected,unread,className,"data-slot": slot="list-row-button",...props}:ListRowButtonProps){
 return <Button {...props} variant="ghost" data-slot={slot} data-selected={selected || undefined} aria-current={selected ? "true" : undefined}
 className={cn("h-auto w-full min-w-0 items-start justify-start gap-3 rounded-control px-3 py-2.5 text-start font-normal whitespace-normal",selected && "bg-background-selected hover:bg-background-selected",className)}>
 {leading ? <span className="shrink-0">{leading}</span> : null}<span className="flex min-w-0 flex-1 flex-col gap-1"><span className="flex min-w-0 items-baseline justify-between gap-3"><span className={cn("min-w-0 truncate",density === "comfortable" ? "text-base" : "text-body",unread ? "font-semibold" : "font-medium")}>{title}</span>{meta ? <span className="shrink-0 text-xs text-foreground-secondary">{meta}</span> : null}</span>{description ? <span className={cn("block truncate text-foreground-secondary",density === "comfortable" ? "text-sm" : "text-xs")}>{description}</span> : null}{supporting ? <span className={cn("min-w-0 text-foreground-secondary",density === "comfortable" ? "text-sm" : "text-xs")}>{supporting}</span> : null}</span>{trailing ? <span className="shrink-0 self-center text-foreground-secondary">{trailing}</span> : null}</Button>;
}
