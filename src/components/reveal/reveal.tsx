import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface RevealProps extends HTMLAttributes<HTMLElement> {
  /** HTML element to render. */
  as?: ElementType;
  /** The content that enters. */
  children?: ReactNode;
  /** CSS entrance delay; use with `animate-enter-stagger` on a parent for a sequence. */
  delay?: string;
}

/** A CSS-only entrance. Server-rendered content becomes visible without hydration. */
export function Reveal({ as: Component = "div", className, delay, style, children, ...props }: RevealProps) {
  return <Component data-slot="reveal" className={cn("animate-enter", className)} style={{ ...style, ...(delay ? { "--enter-delay": delay } as CSSProperties : {}) }} {...props}>{children}</Component>;
}
