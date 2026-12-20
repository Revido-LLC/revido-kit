import { cn } from "../../lib/cn";
import { interactiveChip } from "../../lib/surface-styles";

/** Quiet inline tag surface shared by composer and read-only record chips. */
export const recordChipClassName = cn(
  interactiveChip,
  "h-(--size-step-6) max-w-full gap-1 rounded-control border-border-subtle bg-muted px-1.5 align-baseline text-xs font-medium leading-none text-foreground no-underline",
);
