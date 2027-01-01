import type { ReactNode } from "react";

/**
 * The examples contract. Every Kit component ships a co-located
 * `<name>.examples.tsx` exporting `meta` and `examples`. The /design hub, the
 * generated docs (.md, llms.txt) and the coverage test are built from it.
 */

/**
 * - `stable`: a product screen uses it (apps/web imports it, through a shim or
 *   @revido/kit/next, or another in-use Kit component composes it).
 * - `beta`: complete and tested, not adopted by any screen yet — the API may
 *   still change from first real use.
 * - `deprecated`: being removed; set `replacement`.
 *
 * Not a judgement call: apps/web/scripts/design-status.test.ts fails when the
 * status doesn't match real usage.
 */
export type ComponentStatus = "stable" | "beta" | "deprecated";

export type ComponentCategory =
  | "actions"
  | "forms"
  | "data-display"
  | "feedback"
  | "overlays"
  | "navigation"
  | "layout";

/** A live control in the hub's props panel. */
export type Control =
  | { type: "select"; options: readonly string[]; default: string; description?: string }
  | { type: "boolean"; default: boolean; description?: string }
  | { type: "text"; default: string; description?: string }
  | { type: "number"; default: number; min?: number; max?: number; step?: number; description?: string };

export type Controls = Record<string, Control>;

/**
 * How a live preview behaves when it mounts. The hub, thumbnails and example
 * blocks read it instead of keeping their own lists.
 */
export interface PreviewPolicy {
  /** The preview opens, focuses or scrolls the moment it renders; unprompted previews must wait for a click. */
  actsOnMount?: boolean;
}

export type ControlValues<C extends Controls> = {
  [K in keyof C]: C[K] extends { type: "boolean" } ? boolean : C[K] extends { type: "number" } ? number : string;
};

export interface ExamplesMeta<C extends Controls = Controls> {
  /** Exported component name, e.g. "Button". */
  component: string;
  category: ComponentCategory;
  status: ComponentStatus;
  /** One sentence: what it is. */
  description: string;
  /** Compact canvas thumbnail: one idea, about five items, fits a 320px card. Full matrices belong in examples. */
  preview?: () => ReactNode;
  /** How the live preview behaves on mount (whether it acts without a click). */
  previewPolicy?: PreviewPolicy;
  whenToUse: string[];
  whenNotToUse: string[];
  /** Keyboard interactions, e.g. ["Enter / Space — activate"]. */
  keyboard?: string[];
  /** Kit tokens the component consumes (shown in the hub). */
  tokens?: string[];
  /** Other Kit components to consider. */
  related?: string[];
  /**
   * Exported parts documented by this file (e.g. Select → ["SelectItem", "SelectSection"]).
   * They count as covered by the coverage test; `related` does not.
   */
  subcomponents?: string[];
  /** Named live examples for child component detail pages. Keys use the exported component name. */
  subcomponentPreviews?: Readonly<Record<string, string>>;
  /**
   * One short, complete use of the component and of each part that needs it, by exported name. It stands on its own, with
   * plain data instead of names the reader has to supply, so people paste it and agents compose from it. Write JSX with
   * literal props; a prop that takes content may hold a Kit element. `useState` with a literal start and event handlers
   * are fine. Write other code only where a required prop takes a function.
   */
  samples?: Readonly<Record<string, string>>;
  /** Parent composition when a public child has no dedicated preview. */
  composedWith?: string;
  /** For status "deprecated": what to use instead. */
  replacement?: string;
  /** Live controls for the playground; `playground` receives their values. */
  controls?: C;
  /**
   * `setValues` lets the preview write back to the controls, so a component
   * that changes its own state (a sidebar's collapse toggle) keeps the panel
   * in sync instead of being remounted from it.
   */
  playground?: (values: ControlValues<C>, setValues: (patch: Partial<ControlValues<C>>) => void) => ReactNode;
  /**
   * Snippet for the current control values, when the generic one can't say it
   * (controls that aren't props, e.g. an `icon` position). Optional — by
   * default the hub writes JSX from the controls that are real props.
   */
  playgroundCode?: (values: ControlValues<C>) => string;
}

export interface Example {
  name: string;
  description?: string;
  /** Rendered live in the hub (real component, real tokens). */
  render: () => ReactNode;
  /** Usage fragment and manifest input. Keep it minimal and idiomatic. */
  code: string;
  /** Adjacent complete TSX module rendered by this example and copied verbatim into docs. */
  recipeFile?: string;
}

/** Identity helper that keeps control types inferred. */
export function defineExamples<C extends Controls>(meta: ExamplesMeta<C>, examples: Example[]) {
  if (meta.preview !== undefined && typeof meta.preview !== "function") {
    throw new TypeError(`${meta.component} preview must be a render function`);
  }
  for (const [component, name] of Object.entries(meta.subcomponentPreviews ?? {})) {
    if (!meta.subcomponents?.includes(component) || examples.filter(example => example.name === name).length !== 1) {
      throw new TypeError(`${meta.component} must provide exactly one ${name} example for ${component}`);
    }
  }
  for (const name of Object.keys(meta.samples ?? {})) {
    if (name !== meta.component && !meta.subcomponents?.includes(name)) throw new TypeError(`${meta.component} has a sample for ${name}, which it does not document`);
  }
  return { meta, examples };
}

/** Give child exports their own identity and only their designated live example. */
export function subcomponentExamples<C extends Controls>(meta: ExamplesMeta<C>, examples: readonly Example[], component: string) {
  const name = meta.subcomponentPreviews?.[component];
  const example = examples.find(item => item.name === name);
  const { controls: _controls, playground: _playground, playgroundCode: _code, ...parent } = meta;
  return {
    meta: {
      ...parent,
      component,
      preview: example?.render,
      composedWith: example ? undefined : meta.component,
    },
    examples: example ? [example] : [],
  };
}
