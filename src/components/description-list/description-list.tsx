"use client";

import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";

/** One term and its details. Empty details show the Kit's em dash placeholder. */
export interface DescriptionListItem {
  /** What the details describe, for example "Organisation". Shown quietly above the details. */
  term: string;
  /** The value: text, a Badge, a Link or any inline content. `null`, `undefined`, `false`, `""` and whitespace-only text count as empty; `0` does not. */
  details?: ReactNode;
}

export interface DescriptionListProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  /** The terms and details, in reading order. They fill rows left to right once there is room for two columns. */
  items: readonly DescriptionListItem[];
}

function isEmpty(details: ReactNode): boolean {
  return details == null || details === false || details === true || (typeof details === "string" && details.trim() === "");
}

/**
 * Read-only terms and details for a settings or summary card: a semantic `<dl>` with `<dt>` and `<dd>` pairs.
 * One column when its container is narrow, two columns from the container's `md` width, so it fits a card in a
 * sidebar layout as well as a full page. Long values wrap instead of overflowing. Empty details show an em dash
 * that screen readers announce as "None".
 *
 * Use it inside `CardContent` for connection status, account details and similar facts. Not for editing (use
 * `PropertyGrid` with property controls in a record drawer), not for dashboard numbers (use `StatGroup` or
 * `StatCard`), and not for tabular data (use `DataTable`).
 */
export function DescriptionList({ items, className, ref, ...props }: DescriptionListProps) {
  const t = useKitMessages();
  return (
    <div {...props} ref={ref} data-slot="description-list" className={cn("@container/description-list min-w-0", className)}>
      <dl className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-4 @md/description-list:grid-cols-2">
        {items.map(({ term, details }, index) => {
          const empty = isEmpty(details);
          return (
            <div key={`${index}:${term}`} data-slot="description-list-item" data-empty={empty || undefined} className="flex min-w-0 flex-col gap-0.5">
              <dt className="min-w-0 text-xs leading-4 text-foreground-tertiary">{term}</dt>
              <dd className={cn("min-w-0 break-words text-body", empty ? "text-foreground-tertiary" : "text-foreground")}>
                {empty ? (
                  <>
                    <span aria-hidden>—</span>
                    <span className="sr-only">{t("None")}</span>
                  </>
                ) : (
                  details
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
