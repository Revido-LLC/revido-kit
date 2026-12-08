"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { mergeProps } from "react-aria/mergeProps";
import { mergeRefs } from "react-aria/mergeRefs";
import { cn } from "./cn";

/**
 * Renders its only child with the slot's props merged in (event handlers are
 * chained, classNames merged). Powers `asChild`, so a Kit component can style
 * a `<Link>` or `<a>` without a wrapper element.
 */
export interface SlotProps extends HTMLAttributes<HTMLElement> {
  /** Single element receiving merged props; use it to avoid adding a wrapper around an interactive child. */
  children?: ReactNode;
  /** Forwarded ref, merged with the child's own, so a trigger's ref (Tooltip, Radix, focus management) reaches the element. */
  ref?: Ref<HTMLElement>;
}

export function Slot({
  children,
  ref,
  ...props
}: SlotProps) {
  const child = Children.only(children);
  if (!isValidElement(child)) return null;
  const element = child as ReactElement<Record<string, unknown> & { ref?: Ref<HTMLElement> }>;
  const childProps = element.props;
  const merged = mergeProps(props, childProps) as Record<string, unknown>;
  merged.className = cn(props.className, childProps.className as string | undefined);
  return cloneElement(element, { ...merged, ref: mergeRefs(ref, childProps.ref as Ref<HTMLElement> | undefined) });
}
