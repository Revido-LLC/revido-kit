"use client";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "../button/button";
import { cn } from "../../lib/cn";
export interface ListRowButtonProps extends Omit<ButtonProps, "children" | "title"> {
 /** Stable slot marker on list row button; set it only when integrating with Kit-owned slot styling. */
 "data-slot"?: string;
 /** Visible title of the list row button; provide it when the item needs a named heading. */
 title: ReactNode;
 /** Supporting description below the list row button title; provide it when the title needs context. */
 description?: ReactNode;
 /** Metadata shown by list row button; provide it when the row needs a date, owner or status. */
 meta?: ReactNode;
 /** Content placed before the main label in list row button; use it for an icon, avatar or other identifier. */
 leading?: ReactNode;
 /** Content placed after the main label in list row button; use it for metadata or a secondary control. */
 trailing?: ReactNode;
 /** Supporting text in list row button; provide it when the primary label needs a second line. */
 supporting?: ReactNode;
 /** Row spacing for the list row button; use compact in dense lists and default or comfortable where space allows. */
 density?: "compact" | "comfortable";
 /** Whether list row button represents the current selection; set it from selection state. */
 selected?: boolean;
 /** Mark list row button as unread; set it when the item has not been seen. */
 unread?: boolean;
}
/** An accessible list row opener with consistent wrapping and optional metadata. Separate actions belong beside it. */
export function ListRowButton({title,description,meta,leading,trailing,supporting,density="compact",selected,unread,className,"data-slot": slot="list-row-button",...props}:ListRowButtonProps){
 return <Button {...props} variant="ghost" data-slot={slot} data-selected={selected || undefined} aria-current={selected ? "true" : undefined}
 className={cn("h-auto w-full min-w-0 items-start justify-start gap-3 rounded-control px-3 py-2.5 text-start font-normal whitespace-normal",selected && "bg-background-selected hover:bg-background-selected",className)}>
 {leading ? <span className="shrink-0">{leading}</span> : null}<span className="flex min-w-0 flex-1 flex-col gap-1"><span className="flex min-w-0 items-baseline justify-between gap-3"><span className={cn("min-w-0 truncate",density === "comfortable" ? "text-base" : "text-body",unread ? "font-semibold" : "font-medium")}>{title}</span>{meta ? <span className="shrink-0 text-xs text-foreground-secondary">{meta}</span> : null}</span>{description ? <span className={cn("block truncate text-foreground-secondary",density === "comfortable" ? "text-sm" : "text-xs")}>{description}</span> : null}{supporting ? <span className={cn("min-w-0 text-foreground-secondary",density === "comfortable" ? "text-sm" : "text-xs")}>{supporting}</span> : null}</span>{trailing ? <span className="shrink-0 self-center text-foreground-secondary">{trailing}</span> : null}</Button>;
}
