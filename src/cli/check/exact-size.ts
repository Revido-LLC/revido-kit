/**
 * `w-[320px]` is `w-80`: pixels that are a step of the size scale, written as that step. Only `revido upgrade` runs
 * this. The check reports every size in brackets, and this one repairs those with nothing to decide.
 */
import type { AST, Rule } from "eslint";

const UTILITIES = "w|h|size|min-w|min-h|max-w|max-h|p[trblxyse]?|gap(?:-[xy])?|top|right|bottom|left|start|end|inset(?:-[xy])?";
const EXACT = new RegExp(String.raw`(?<=^|[\s"'\`])((?:[^\s"'\`]+:)?!?-?(?:${UTILITIES})-)\[(\d+)px\](?=!?(?:$|[\s"'\`]))`, "g");
const CLASS_HELPERS = new Set(["cn", "clsx", "cx", "cva", "tv", "twMerge", "twJoin", "classNames"]);

/** The classes of a text with every exact size as its step: 4px is 1, and half steps exist. */
export const withSteps = (text: string): string => text.replace(EXACT, (all, utility: string, pixels: string) => (Number(pixels) % 2 === 0 ? `${utility}${Number(pixels) / 4}` : all));

type Parent = { type: string; name?: { name?: unknown }; callee?: { name?: unknown }; parent?: Parent } | undefined;

/** In a `className`, or in a call that joins classes. */
function isClassText(node: Parent): boolean {
  for (let parent = node?.parent; parent; parent = parent.parent) {
    if (parent.type === "JSXAttribute") return /class(?:Names?)?$/i.test(String(parent.name?.name));
    if (parent.type === "CallExpression" && CLASS_HELPERS.has(String(parent.callee?.name))) return true;
  }
  return false;
}

export const exactSize: Rule.RuleModule = {
  meta: { type: "suggestion", fixable: "code", schema: [], messages: { step: "Written as a step of the size scale." } },
  create(context) {
    /** The app keeps this size on purpose. */
    const isExcused = (line: number) => [line - 1, line].some((each) => /eslint-disable.*no-restricted-classes/.test(context.sourceCode.lines[each - 1] ?? ""));
    const check = (node: Rule.Node) => {
      const text = context.sourceCode.getText(node);
      const next = withSteps(text);
      if (next !== text && isClassText(node as unknown as Parent) && !isExcused(node.loc!.start.line)) context.report({ loc: node.loc as AST.SourceLocation, messageId: "step", fix: (fixer) => fixer.replaceText(node, next) });
    };
    return { Literal: check, TemplateElement: check } as Rule.RuleListener;
  },
};
