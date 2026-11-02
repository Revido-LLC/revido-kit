"use client";

import type { Ref } from "react";
import { Label as AriaLabel, type LabelProps as AriaLabelProps } from "react-aria-components";
import { cn } from "../../lib/cn";

export interface LabelProps extends AriaLabelProps {
  ref?: Ref<HTMLLabelElement>;
  /**
   * Marks the field as required: appends a destructive `*`. Visual only — set
   * `isRequired` on the control (TextField, Select, …) for `aria-required` and
   * validation; TextField forwards its own `isRequired` here.
   */
  isRequired?: boolean;
  /** Radix compatibility: prefer `isRequired`. */
  required?: boolean;
}

const labelStyles = cn(
  "flex items-center gap-2 text-xs leading-none font-medium text-foreground-secondary select-none",
  // Required marker: a destructive `*`; -ml-1.5 cancels most of the flex gap so it hugs the text.
  "data-[required]:after:-ml-1.5 data-[required]:after:text-destructive data-[required]:after:content-['*']",
  "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50",
  "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
);

/**
 * Field label (12px, medium, secondary text). Inside a React Aria field
 * (TextField, Select, …) it is wired automatically; on its own it is a plain
 * `<label>` — pass `htmlFor`, as with the old shadcn Label.
 *
 * An explicit `htmlFor` always wins: the label renders as a native `<label>`
 * and ignores any surrounding React Aria label slot, so a `<Label htmlFor>`
 * next to a `RadioGroupItem` stays linked to that item, not to the group.
 *
 * Pass `isRequired` to show the required `*` marker.
 *
 * Not for headings or section titles; use text styles for those.
 */
export function Label({ className, isRequired, required, ...props }: LabelProps) {
  const requiredAttr = (isRequired ?? required) ? { "data-required": "true" } : undefined;
  if (props.htmlFor) {
    const { elementType: _elementType, ...native } = props;
    return <label data-slot="label" className={cn(labelStyles, className)} {...requiredAttr} {...native} />;
  }
  return <AriaLabel data-slot="label" className={cn(labelStyles, className)} {...requiredAttr} {...props} />;
}
