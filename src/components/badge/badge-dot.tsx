import { chipDot, chipTone, type ChipTone } from "../../lib/chip-styles";
import { cn } from "../../lib/cn";

/** The color dot of a chip. Decorative: the text beside it carries the meaning. */
export function BadgeDot({ tone }: { tone: ChipTone }) {
  return <span aria-hidden data-slot="badge-dot" className={cn(chipDot, chipTone[tone].dot)} />;
}
