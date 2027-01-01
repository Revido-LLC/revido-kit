"use client";

import type { ReactNode } from "react";
import { cn } from "./cn";
import { touchTargetBlock } from "./control-styles";

/**
 * Around an `<input>` that draws its own frame: on touch screens 44px high to press, through a strip above and one below
 * it. An input cannot have these itself. @internal
 */
export function FieldTouchArea({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="presentation"
      data-slot="field-touch-area"
      className={cn("relative flex w-full min-w-0", touchTargetBlock, className)}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.querySelector("input")?.focus();
      }}
    >
      {children}
    </div>
  );
}
