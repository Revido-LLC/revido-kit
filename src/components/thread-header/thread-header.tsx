"use client";

import { ArrowLeft } from "lucide-react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { threadHeaderStyle as look } from "../../lib/thread-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";

export interface ThreadHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  ref?: Ref<HTMLDivElement>;
  /** Person, company or record. One line; it truncates. */
  title: ReactNode;
  /** One quiet line, such as an address and a channel. */
  description?: ReactNode;
  /** An avatar, shown at 36px. */
  leading?: ReactNode;
  /** Small badges after the title. One that does not fit beside the whole title is hidden. */
  labels?: ReactNode;
  /** Controls at the end: an owner picker and one more-menu. Without room for them they take a second row. */
  actions?: ReactNode;
  /** Shows a back button at the start, for screens where the list is hidden. */
  onBack?: () => void;
  /** Name of the back button. @default "Back" */
  backLabel?: string;
  /** Hide the back button from this width, where the list stands beside the thread. */
  backUntil?: "md" | "lg";
  /** Heading level of the title. @default 2 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

/**
 * The top of a conversation or record pane: who it is, one line about it, and what you can do with it.
 * It names a pane, not the page: a `PageHeader` puts its title and actions in the app's `PageBar`.
 */
export function ThreadHeader({ title, description, leading, labels, actions, onBack, backLabel, backUntil, headingLevel = 2, className, ref, ...props }: ThreadHeaderProps) {
  const t = useKitMessages();
  const Heading = `h${headingLevel}` as const;
  const fullText = (value: ReactNode) => (typeof value === "string" ? value : undefined);
  return (
    <div {...props} ref={ref} data-slot="thread-header" className={cn("@container/thread-header min-w-0 shrink-0", look.root, className)}>
      <div className={cn("flex min-w-0 flex-wrap items-center", look.bar)}>
        {onBack ? (
          <Button variant="ghost" size="icon-sm" aria-label={backLabel ?? t("Back")} onPress={onBack} className={backUntil === "md" ? "md:hidden" : backUntil === "lg" ? "lg:hidden" : undefined}>
            <ArrowLeft aria-hidden className="rtl:rotate-180" />
          </Button>
        ) : null}
        {leading != null ? <div data-slot="thread-header-leading" className={cn("flex shrink-0 items-center @max-[18rem]/thread-header:hidden", look.avatar)}>{leading}</div> : null}
        {/* Actions that would leave the name less than 96px go to a second row, at its end. */}
        <div className="flex min-w-0 grow-[9999] basis-(--size-step-24) flex-col">
          {/* The name comes first: a label with no room beside it wraps to a next line, which this one-line box cuts off. */}
          <div data-slot="thread-header-name" className={cn("flex min-w-0 flex-wrap content-start items-center gap-2 overflow-clip", look.line)}>
            <Heading dir="auto" title={fullText(title)} className={cn("m-0 min-w-0 truncate", look.title)}>{title}</Heading>
            {labels != null ? <div data-slot="thread-header-labels" className="contents">{labels}</div> : null}
          </div>
          {description != null ? <div className="flex min-w-0"><p dir="auto" title={fullText(description)} className={cn("m-0 min-w-0 truncate", look.description)}>{description}</p></div> : null}
        </div>
        {actions != null ? <div data-slot="thread-header-actions" className="flex min-w-0 grow flex-wrap items-center justify-end gap-1 whitespace-nowrap @max-[18rem]/thread-header:w-full">{actions}</div> : null}
      </div>
    </div>
  );
}
