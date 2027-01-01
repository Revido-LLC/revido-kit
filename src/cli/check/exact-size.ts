/**
 * `w-[320px]` is `w-80`: pixels that are a step of the size scale, written as that step. Only `revido upgrade` does
 * this, at the places where the lint rule reports a size in brackets, so the app's config and comments count.
 */
import { applyReplacements, type TextReplacement } from "../../lib/ast-patch";

const UTILITIES = "w|h|size|min-w|min-h|max-w|max-h|p[trblxyse]?|gap(?:-[xy])?|top|right|bottom|left|start|end|inset(?:-[xy])?";
const EXACT = new RegExp(String.raw`((?:[^\s"'\`]+:)?!?-?(?:${UTILITIES})-)\[(\d+)px\](?=!?(?:$|[\s"'\`]))`, "y");

/** The text with the exact sizes at these offsets as steps (4px is 1, and half steps exist), and how many there were. */
export function withSteps(text: string, offsets: readonly number[]): { text: string; count: number } {
  const replacements: TextReplacement[] = [];
  for (const start of new Set(offsets)) {
    EXACT.lastIndex = start;
    const [all, utility, pixels] = EXACT.exec(text) ?? [];
    if (all && Number(pixels) % 2 === 0) replacements.push({ start, end: start + all.length, text: `${utility}${Number(pixels) / 4}` });
  }
  return { text: applyReplacements(text, replacements), count: replacements.length };
}
