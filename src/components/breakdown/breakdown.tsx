"use client";

import { useEffect, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";

// The package builds without Node types. Consumer bundlers replace `process.env.NODE_ENV`, so the
// development warning below disappears from production bundles; without a bundler (no `process`) it is skipped.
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

/** Words screen readers hear for each operator and for the result; pass translations for non-English UIs. */
export type BreakdownOperatorLabels = Partial<Record<BreakdownOperator | "result", string>>;

/** Props for Breakdown. */
export interface BreakdownProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The root: a named group around the description list. */
  ref?: Ref<HTMLDivElement>;
  /** Names the calculation for assistive technology (on the group that wraps the list). */
  "aria-label": string;
  /** Lines rendered by the breakdown; provide them when configuring its content. */
  lines: readonly BreakdownLine[];
  /** The result, under a rule, in semibold; spoken with "equals". */
  result?: Omit<BreakdownLine, "operator" | "level">;
  /** Intermediate results: line ids after which a hairline subtotal rule is drawn. */
  subtotalAfter?: readonly string[];
  /** Row spacing for the breakdown; use compact in dense lists and default or comfortable where space allows. */
  density?: "default" | "compact";
  /** Spoken operator words. @default { plus: "plus", minus: "minus", times: "times", divide: "divided by", result: "equals" } */
  operatorLabels?: BreakdownOperatorLabels;
}

const operatorGlyphs: Record<BreakdownOperator | "result", string> = { plus: "+", minus: "−", times: "×", divide: "÷", result: "=" };
const defaultOperatorLabels: Required<BreakdownOperatorLabels> = { plus: "plus", minus: "minus", times: "times", divide: "divided by", result: "equals" };

interface BreakdownRowProps extends Omit<BreakdownLine, "id"> {
  operatorKey?: BreakdownOperator | "result";
  operatorWord?: string;
  rule?: "subtotal" | "result";
  compact: boolean;
}

function BreakdownRow({ label, value, operatorKey, operatorWord, detail, level = 0, muted, rule, compact }: BreakdownRowProps) {
  const rowHeight = compact ? "min-h-control-compact" : "min-h-row";
  // A div grouping dt/dd inside a dl takes no role (ARIA in HTML allows only none/presentation).
  return <div data-slot="breakdown-line" data-muted={muted || undefined}
    className={cn("col-span-3 grid grid-cols-subgrid",
      rule === "subtotal" && "border-b border-border-subtle",
      rule === "result" && "border-t border-border pt-2 font-semibold text-foreground")}>
    <dt className="col-span-2 grid grid-cols-subgrid">
      <span data-slot="breakdown-operator" aria-hidden="true" className={cn("flex items-center justify-center text-foreground-tertiary", rowHeight)}>{operatorKey ? operatorGlyphs[operatorKey] : null}</span>
      <div data-slot="breakdown-label" className={cn("min-w-0 text-body", level === 1 && "ps-4", muted ? "text-foreground-tertiary" : rule === "result" ? "text-foreground" : "text-foreground-secondary")}>
        <div className={cn("flex items-center", rowHeight)}>{label}</div>
        {detail != null && <div data-slot="breakdown-detail" className="pb-1.5 text-xs break-words text-foreground-tertiary">{detail}</div>}
      </div>
    </dt>
    <dd className={cn("flex items-center justify-end self-start text-end text-body whitespace-nowrap tabular-nums", rowHeight, muted ? "text-foreground-tertiary" : "text-foreground")}>
      {operatorWord && <span className="sr-only">{operatorWord} </span>}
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
export function Breakdown({ lines, result, subtotalAfter, density = "default", operatorLabels, className, ref, ...props }: BreakdownProps) {
  const ids = [...lines.map((line) => line.id), ...(result ? [result.id] : [])];
  const duplicate = findDuplicate(ids);
  if (duplicate !== undefined) throw new Error(`Breakdown: duplicate line id "${duplicate}"`);

  const unknown = (subtotalAfter ?? []).filter((id) => !ids.includes(id));
  const unknownKey = unknown.join("\u0000");
  useEffect(() => {
    if (unknownKey && typeof process !== "undefined" && process.env.NODE_ENV !== "production") {
      console.warn(`Breakdown: subtotalAfter ignores unknown line id(s): ${unknownKey.split("\u0000").join(", ")}`);
    }
  }, [unknownKey]);

  const compact = density === "compact";
  const words = { ...defaultOperatorLabels, ...operatorLabels };
  // A dl has no role that takes a name, so the label sits on a group around it (ARIA in HTML).
  return <div {...props} ref={ref} role="group" data-slot="breakdown" data-density={density} className={cn("min-w-0", className)}>
    <dl className="grid min-w-0 grid-cols-[1.5rem_minmax(0,1fr)_auto] gap-x-2">
      {lines.map(({ id, operator, ...line }) => <BreakdownRow key={id} {...line} operatorKey={operator} operatorWord={operator && words[operator]} compact={compact} rule={subtotalAfter?.includes(id) ? "subtotal" : undefined} />)}
      {result && <BreakdownRow key={result.id} {...result} operatorKey="result" operatorWord={words.result} compact={compact} rule="result" />}
    </dl>
  </div>;
}
