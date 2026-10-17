"use client";

import { useEffect, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";

// The package builds without Node types. Consumer bundlers replace `process.env.NODE_ENV`, so the
// development warning below disappears from production bundles.
declare const process: { env: { NODE_ENV?: string } };

/** Arithmetic operator shown before a line's value and spoken as a word. */
export type BreakdownOperator = "plus" | "minus" | "times" | "divide";

/** One labelled step of a calculation. */
export interface BreakdownLine {
  /** Stable key; must be unique across lines and the result. */
  id: string;
  label: ReactNode;
  /** Usually an <Amount />; right-aligned with tabular numerals. */
  value: ReactNode;
  /** Shown before the value as + − × ÷ and spoken as a word. Omit for a starting value. */
  operator?: BreakdownOperator;
  /** Quiet second line: formula, source or explanation; may contain links. */
  detail?: ReactNode;
  /** One level of nesting for sub-steps (e.g. days off under working days). @default 0 */
  level?: 0 | 1;
  /** Muted line that does not change the result (context such as "Cap room: 60"). */
  muted?: boolean;
}

/** Props for Breakdown. */
export interface BreakdownProps extends Omit<HTMLAttributes<HTMLDListElement>, "children"> {
  ref?: Ref<HTMLDListElement>;
  /** Names the calculation for assistive technology. */
  "aria-label": string;
  lines: readonly BreakdownLine[];
  /** The result, under a rule, in semibold; spoken with "equals". */
  result?: Omit<BreakdownLine, "operator" | "level">;
  /** Intermediate results: line ids after which a hairline subtotal rule is drawn. */
  subtotalAfter?: readonly string[];
  density?: "default" | "compact";
}

const operatorGlyphs: Record<BreakdownOperator | "result", { glyph: string; word: string }> = {
  plus: { glyph: "+", word: "plus" },
  minus: { glyph: "−", word: "minus" },
  times: { glyph: "×", word: "times" },
  divide: { glyph: "÷", word: "divided by" },
  result: { glyph: "=", word: "equals" },
};

interface BreakdownRowProps extends Omit<BreakdownLine, "id"> {
  operatorKey?: BreakdownOperator | "result";
  rule?: "subtotal" | "result";
  compact: boolean;
}

function BreakdownRow({ label, value, operatorKey, detail, level = 0, muted, rule, compact }: BreakdownRowProps) {
  const rowHeight = compact ? "min-h-control-compact" : "min-h-row";
  const operator = operatorKey ? operatorGlyphs[operatorKey] : undefined;
  return <div role="group" data-muted={muted || undefined}
    className={cn("col-span-3 grid grid-cols-subgrid",
      rule === "subtotal" && "border-b border-border-subtle",
      rule === "result" && "border-t border-border pt-2 font-semibold text-foreground")}>
    <dt className="col-span-2 grid grid-cols-subgrid">
      <span data-slot="breakdown-operator" aria-hidden="true" className={cn("flex items-center justify-center text-foreground-tertiary", rowHeight)}>{operator?.glyph}</span>
      <div data-slot="breakdown-label" className={cn("min-w-0 text-body", level === 1 && "pl-4", muted ? "text-foreground-tertiary" : rule === "result" ? "text-foreground" : "text-foreground-secondary")}>
        <div className={cn("flex items-center", rowHeight)}>{label}</div>
        {detail != null && <div data-slot="breakdown-detail" className="-mt-1 pb-1.5 text-xs break-words text-foreground-tertiary">{detail}</div>}
      </div>
    </dt>
    <dd className={cn("m-0 flex items-center justify-end self-start text-right text-body whitespace-nowrap tabular-nums", rowHeight, muted ? "text-foreground-tertiary" : "text-foreground")}>
      {operator && <span className="sr-only">{operator.word} </span>}
      {value}
    </dd>
  </div>;
}

function findDuplicate(ids: readonly string[]): string | undefined {
  const seen = new Set<string>();
  return ids.find((id) => (seen.has(id) ? true : (seen.add(id), false)));
}

/**
 * How a number is produced: labelled calculation lines with optional + − × ÷
 * operators, quiet source details, subtotal rules and a result under a rule.
 * Operators are spoken as words ("minus 110", "equals −18").
 * Use DataTable with a footer for many comparable rows, PropertyGrid for record
 * properties and StatGroup for unrelated metrics.
 */
export function Breakdown({ lines, result, subtotalAfter, density = "default", className, ref, ...props }: BreakdownProps) {
  const ids = [...lines.map((line) => line.id), ...(result ? [result.id] : [])];
  const duplicate = findDuplicate(ids);
  if (duplicate !== undefined) throw new Error(`Breakdown: duplicate line id "${duplicate}"`);

  const unknown = (subtotalAfter ?? []).filter((id) => !ids.includes(id));
  const unknownKey = unknown.join("\u0000");
  useEffect(() => {
    if (unknownKey && process.env.NODE_ENV !== "production") {
      console.warn(`Breakdown: subtotalAfter ignores unknown line id(s): ${unknownKey.split("\u0000").join(", ")}`);
    }
  }, [unknownKey]);

  const compact = density === "compact";
  return <dl {...props} ref={ref} data-slot="breakdown" data-density={density}
    className={cn("m-0 grid min-w-0 grid-cols-[1.5rem_minmax(0,1fr)_auto] gap-x-2", className)}>
    {lines.map(({ id, operator, ...line }) => <BreakdownRow key={id} {...line} operatorKey={operator} compact={compact} rule={subtotalAfter?.includes(id) ? "subtotal" : undefined} />)}
    {result && <BreakdownRow key={result.id} {...result} operatorKey="result" compact={compact} rule="result" />}
  </dl>;
}
