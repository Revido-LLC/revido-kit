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
/** One prop whose type takes more expansion steps (140 distinct literals) than PROP_EXPANSION_LIMIT allows. */
export function ExpansionLimit(_props: { wide?: { k0: "v0"; k1: "v1"; k2: "v2"; k3: "v3"; k4: "v4"; k5: "v5"; k6: "v6"; k7: "v7"; k8: "v8"; k9: "v9"; k10: "v10"; k11: "v11"; k12: "v12"; k13: "v13"; k14: "v14"; k15: "v15"; k16: "v16"; k17: "v17"; k18: "v18"; k19: "v19"; k20: "v20"; k21: "v21"; k22: "v22"; k23: "v23"; k24: "v24"; k25: "v25"; k26: "v26"; k27: "v27"; k28: "v28"; k29: "v29"; k30: "v30"; k31: "v31"; k32: "v32"; k33: "v33"; k34: "v34"; k35: "v35"; k36: "v36"; k37: "v37"; k38: "v38"; k39: "v39"; k40: "v40"; k41: "v41"; k42: "v42"; k43: "v43"; k44: "v44"; k45: "v45"; k46: "v46"; k47: "v47"; k48: "v48"; k49: "v49"; k50: "v50"; k51: "v51"; k52: "v52"; k53: "v53"; k54: "v54"; k55: "v55"; k56: "v56"; k57: "v57"; k58: "v58"; k59: "v59"; k60: "v60"; k61: "v61"; k62: "v62"; k63: "v63"; k64: "v64"; k65: "v65"; k66: "v66"; k67: "v67"; k68: "v68"; k69: "v69"; k70: "v70"; k71: "v71"; k72: "v72"; k73: "v73"; k74: "v74"; k75: "v75"; k76: "v76"; k77: "v77"; k78: "v78"; k79: "v79"; k80: "v80"; k81: "v81"; k82: "v82"; k83: "v83"; k84: "v84"; k85: "v85"; k86: "v86"; k87: "v87"; k88: "v88"; k89: "v89"; k90: "v90"; k91: "v91"; k92: "v92"; k93: "v93"; k94: "v94"; k95: "v95"; k96: "v96"; k97: "v97"; k98: "v98"; k99: "v99"; k100: "v100"; k101: "v101"; k102: "v102"; k103: "v103"; k104: "v104"; k105: "v105"; k106: "v106"; k107: "v107"; k108: "v108"; k109: "v109"; k110: "v110"; k111: "v111"; k112: "v112"; k113: "v113"; k114: "v114"; k115: "v115"; k116: "v116"; k117: "v117"; k118: "v118"; k119: "v119"; k120: "v120"; k121: "v121"; k122: "v122"; k123: "v123"; k124: "v124"; k125: "v125"; k126: "v126"; k127: "v127"; k128: "v128"; k129: "v129"; k130: "v130"; k131: "v131"; k132: "v132"; k133: "v133"; k134: "v134"; k135: "v135"; k136: "v136"; k137: "v137"; k138: "v138"; k139: "v139" } }) { return null; }
