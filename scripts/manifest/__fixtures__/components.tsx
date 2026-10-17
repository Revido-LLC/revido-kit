import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

interface InheritedButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Kit intent. */
  variant?: "primary" | "danger";
  loading?: boolean;
  onPress?: () => void;
}

export function InheritedButton(_props: InheritedButtonProps) { return null; }

export function ConstrainedProps<T extends { value: string; label?: string }>(_props: T) { return null; }

export function PrimitiveGeneric<T extends "one" | "two">(_props: { value: T }) { return null; }

interface SharedAction { label: string; onPress: () => void }
export function RepeatedAction(_props: { primary: SharedAction; leading: SharedAction }) { return null; }

export function Selection<T extends { mode?: "one"; value: string; onChange: (value: string) => void } | { mode: "many"; value: string[]; onChange: (value: string[]) => void }>(_props: T) { return null; }

interface FixtureProps {
  /** Visual intent. */
  tone?: "primary" | "danger";
  count: number;
  enabled?: boolean;
  children?: ReactNode;
  content?: ReactNode | { message: string };
  options?: { id: string; leading: { kind: "color"; color: string } | { kind: "avatar"; name: string } }[];
  onChange?: (value: { id: string; selected: boolean }) => void;
  render?: (value: string) => ReactNode;
  mystery?: unknown;
  autocomplete?: "off" | "on" | (string & {});
}

export function Fixture({ tone = "primary", count = 2 }: FixtureProps) {
  return <span>{tone}{count}</span>;
}

export function Generic<T>({ value }: { value: T }) {
  return <span>{String(value)}</span>;
}

export function GenericProps<T extends object>(_props: T) { return null; }

export function EscapeHatches(_props: {
  dangerouslySetInnerHTML: { __html: string }; ref?: string; key?: string; nonce?: string; is?: string;
  suppressHydrationWarning?: boolean; suppressContentEditableWarning?: boolean; onClick?: () => void;
}) { return null; }

export function Union(props: ({ href: string } | { disabled?: boolean }) & { variant?: "primary" | "danger" }) {
  return <span>{props.variant}</span>;
}

/** Tabs exposes inherited selection events without accepting callbacks as data. */
export function InheritedAriaTabs(props: import("react-aria-components").TabsProps) { return <div>{String(props.selectedKey)}</div>; }
/** Trigger anatomy can require a tuple of node slots. */
export function TupleChildren(props: { children: [ReactNode, ReactNode] }) { return <div>{props.children}</div>; }

/** Interned before NestedOrder is declared, so the checker sees "second" first and a Pick over it lists keys in type-id order. */
export type SeededKey = "second";
interface NestedSource { first: string; second: string; third: number }
/** Nested object whose Pick keys are spelled out of source order. */
export function NestedOrder(_props: { item: Pick<NestedSource, "third" | "second" | "first">; onPick?: (value: Pick<NestedSource, "third" | "second" | "first">) => void }) { return null; }

interface BranchSource { "aria-first": string; "aria-second": string; "aria-third": string; branchFirst: string; branchSecond: string; branchThird: string }
/** Union branches whose Pick keys (and required aria props) are spelled out of declaration order. */
export function BranchOrder(_props: ({ mode: "picked" } & Pick<BranchSource, "aria-third" | "aria-second" | "aria-first" | "branchThird" | "branchSecond" | "branchFirst">) | { mode: "plain" }) { return null; }
/** Two props share one interned union type but spell its members in opposite orders. */
export function SharedUnion(_props: { forward?: "cacheX" | "cacheY"; backward?: "cacheY" | "cacheX" }) { return null; }

const fixtureVariants = cva("", { variants: { tone: { warm: "", cold: "", neutral: "" } } });
/** Variant literals come from the cva config, which spells them as object keys. */
export function CvaVariants(_props: VariantProps<typeof fixtureVariants>) { return null; }
/** A mixed union whose non-literal members the checker orders by type id. */
export function MixedOrder(_props: { value?: number[] | { label: string } | string; size?: 3 | 1 | 2 }) { return null; }
/** Like SharedUnion, but the shared union sits inside an array type, which is itself interned and cacheable. */
export function SharedArrayUnion(_props: { forward?: ("arrX" | "arrY")[]; backward?: ("arrY" | "arrX")[] }) { return null; }
/** Declared before ClassLike, so declaration position alone would list it first. */
interface FnLike<P> { (props: P): unknown }
interface ClassLike<P> { new (props: P): unknown; displayName?: string }
/** A generic alias whose members only appear instantiated (`ClassLike<{ a?: string }>`) in the union. */
type IconLike<P> = ClassLike<P> | FnLike<P>;
export function GenericAliasOrder(_props: { icon?: IconLike<{ a?: string }> }) { return null; }
export function ThrowsNotes(_props: {
  /** IANA zone. @throws RangeError for an unknown zone. @throws TypeError for a number. */
  zone?: string;
  /** Rejects bad input. @throws */
  strict?: boolean;
  /** Parses a range. @throws RangeError when start is after end @throws TypeError for a string */
  range?: [number, number];
}) { return null; }
