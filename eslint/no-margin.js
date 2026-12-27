// `revido-kit/no-margin`: space comes from the parent (`gap-*`) and from the
// container that owns an inset (`p-*`), never from a margin on the child. A
// margin that has no other way carries its reason in a comment on the same line
// or the line above: `spacing-exception: <reason>`.

import { classStrings, classTokens } from "./class-strings.js";
import { findMargins, marginHint } from "./restyle.js";

const CLASS_ATTRIBUTE = /class(?:Names?)?$/i;
const CLASS_HELPERS = new Set(["cn", "clsx", "cx", "cva", "tv", "twMerge", "twJoin", "classNames"]);
const REASON = /spacing-exception:\s*\S/;

/** The object behind `{ … } as CSSProperties` and `satisfies`. */
const plain = (node) => (/^TS(?:As|Satisfies|NonNull)Expression$/.test(node?.type) ? plain(node.expression) : node);

/** @type {import("eslint").Rule.RuleModule} */
const noMargin = {
  meta: {
    type: "suggestion",
    schema: [],
    messages: {
      margin: "Margin as spacing: {{classes}}. {{hint}} If nothing else works, write `spacing-exception: <reason>` in a comment on the line above.",
    },
  },
  create(context) {
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    const checked = new Set();
    let excused = null;

    /** The lines a reason speaks for: its own and the next one. */
    function isExcused(nodes) {
      excused ??= new Set(sourceCode.getAllComments().filter((comment) => REASON.test(comment.value)).flatMap((comment) => [comment.loc.end.line, comment.loc.end.line + 1]));
      return nodes.some((node) => excused.has(node.loc.start.line));
    }

    function check(root, owners) {
      for (const node of classStrings(root)) {
        if (checked.has(node)) continue;
        checked.add(node);
        const classes = findMargins(classTokens(node));
        if (classes.length === 0 || isExcused([node, ...owners])) continue;
        context.report({ node, messageId: "margin", data: { classes: classes.join(", "), hint: marginHint(classes) } });
      }
    }

    return {
      JSXAttribute(node) {
        const name = node.name.type === "JSXIdentifier" ? node.name.name : "";
        if (CLASS_ATTRIBUTE.test(name)) return check(node.value, [node, node.parent]);
        const styles = name === "style" ? plain(node.value?.expression) : undefined;
        if (styles?.type !== "ObjectExpression") return;
        for (const property of styles.properties) {
          const key = property.type === "Property" && !property.computed ? String(property.key.name ?? property.key.value) : "";
          if (!key.startsWith("margin") || /^0(?:px|rem|em)?$/.test(String(property.value.value)) || isExcused([property, node, node.parent])) continue;
          context.report({ node: property, messageId: "margin", data: { classes: key, hint: marginHint([]) } });
        }
      },
      // Class strings kept outside JSX, such as `const look = cn("…")` or cva(). Inside JSX the attribute came first.
      CallExpression(node) {
        if (node.callee.type === "Identifier" && CLASS_HELPERS.has(node.callee.name)) for (const argument of node.arguments) check(argument, []);
      },
    };
  },
};

export default noMargin;
