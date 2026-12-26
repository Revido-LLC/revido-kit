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

/** Column count of a DescriptionList. `"auto"` is one column, then two from the container's `md` width. */
export type DescriptionListColumns = 1 | 2 | 3 | "auto";

const COLUMNS: Record<DescriptionListColumns, string> = {
  auto: "grid-cols-1 @md/description-list:grid-cols-2",
  1: "grid-cols-1",
  2: "grid-cols-1 @xs/description-list:grid-cols-2",
  3: "grid-cols-1 @xs/description-list:grid-cols-2 @xl/description-list:grid-cols-3",
};

export interface DescriptionListProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  /** The terms and details, in reading order. They fill rows left to right once there is room for two columns. */
  items: readonly DescriptionListItem[];
  /**
   * How many columns to use, decided by the list's own container width. `"auto"` (default): one column, two from `md` (28rem).
   * `1`: always one. `2`: two from `xs` (20rem), for a half-width column of a drawer. `3`: two from `xs`, three from `xl` (36rem).
   */
  columns?: DescriptionListColumns;
  /** `stacked`: each term above its value. `inline`: terms in one column, values aligned in the next; `columns` does not apply. @default "stacked" */
  layout?: "stacked" | "inline";
}

function isEmpty(details: ReactNode): boolean {
  return details == null || details === false || details === true || (typeof details === "string" && details.trim() === "");
}

/**
 * Read-only terms and details for a settings or summary card: a semantic `<dl>` with `<dt>` and `<dd>` pairs.
 * One column when its container is narrow, two columns from the container's `md` width, so it fits a card in a
 * sidebar layout as well as a full page. Pass `columns` to ask for two columns in a narrower container or three in a wide one. Long values wrap instead of overflowing. Empty details show an em dash
 * that screen readers announce as "None".
 *
 * Use it inside `CardContent` for connection status, account details and similar facts. Not for editing (use
 * `PropertyGrid` with property controls in a record drawer), not for dashboard numbers (use `StatGroup` or
 * `StatCard`), and not for tabular data (use `DataTable`).
 */
export function DescriptionList({ items, columns = "auto", layout = "stacked", className, ref, ...props }: DescriptionListProps) {
  const t = useKitMessages();
  const inline = layout === "inline";
  return (
    <div {...props} ref={ref} data-slot="description-list" className={cn("@container/description-list min-w-0", className)}>
      <dl className={cn("m-0 grid min-w-0", inline ? "grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1" : ["gap-x-6 gap-y-4", COLUMNS[columns]])}>
        {items.map(({ term, details }, index) => {
          const empty = isEmpty(details);
          return (
            <div key={`${index}:${term}`} data-slot="description-list-item" data-empty={empty || undefined} className={inline ? "col-span-2 grid min-w-0 grid-cols-subgrid items-baseline" : "flex min-w-0 flex-col gap-0.5"}>
              <dt className="min-w-0 text-xs leading-4 text-foreground-tertiary">{term}</dt>
              <dd className={cn("m-0 min-w-0 break-words text-body", empty ? "text-foreground-tertiary" : "text-foreground")}>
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
