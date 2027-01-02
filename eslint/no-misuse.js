// `revido-kit/no-misuse`: a Kit part that is there but cannot do its work. A
// field without a name, a list that stays silent when it is empty, a control
// that ignores its own clicks, and a prop that does nothing. Only what the code
// shows for sure is reported: a spread, an unknown component or an `id` that a
// label may point at leaves the element alone.

import { attribute, findVariable, hasSpread, importSource, shown, valueOf } from "./jsx.js";
import { kitComponent } from "./kit-import.js";
import { remedy } from "./remedy.js";
import { DEFAULT_KIT_SOURCES } from "./restyle.js";
import { HELD_STATE, LISTS, NAMED_BOXES, NAMED_FIELDS, NAMED_GROUPS, NAMED_SURFACES, SILENT_ERRORS } from "./usage.js";

const NAMES = ["label", "aria-label", "aria-labelledby", "id"];
/** Nothing to change here, so no handler is missing. */
const AT_REST = ["isReadOnly", "readOnly", "isDisabled", "disabled", "aria-hidden", "inert"];
/** Any of these can make a field invalid: its own rules, or the errors a `Form` has for its `name`. */
const CAN_FAIL = /^(?:isInvalid|isRequired|required|validate|pattern|type|name|step|min\w*|max\w*|isDateUnavailable)$/;
const CHANGES = /^on(?:\w*Change|Commit|Input|Select)$/;
const TYPE_WRAPPER = /^TS(?:As|Satisfies|NonNull)Expression$/;

const has = (opening, names) => names.some((name) => attribute(opening, name));
const isFunction = (node) => node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression";
const plain = (node) => (TYPE_WRAPPER.test(node?.type) ? plain(node.expression) : node);

/** What a function gives back, or undefined when it has more than one way out. */
function returned(node) {
  if (node.body.type !== "BlockStatement") return node.body;
  const last = node.body.body.at(-1);
  return last?.type === "ReturnStatement" && !node.body.body.some((each) => /^(?:If|Switch|Try)/.test(each.type)) ? last.argument : undefined;
}

/** Text that is there to read in the code: a string, or a choice between strings. */
function isPlainText(node) {
  if (node?.type === "ConditionalExpression") return isPlainText(node.consequent) && isPlainText(node.alternate);
  return (node?.type === "Literal" && typeof node.value === "string" && node.value.trim() !== "") || node?.type === "TemplateLiteral";
}

/** A condition that holds only while there is an error, read without running anything: `errors.name`, `hasError && "…"`, `bad ? "…" : undefined`. */
function isConditionalError(node) {
  if (node?.type === "ChainExpression") return isConditionalError(node.expression);
  if (node?.type === "Identifier") return isErrorName(node.name);
  if (node?.type === "MemberExpression") return !node.computed && isErrorName(pathOf(node));
  if (node?.type === "LogicalExpression") return node.operator === "&&" && isStill(node.left) && isPlainText(node.right);
  return node?.type === "ConditionalExpression" && isStill(node.test) && isPlainText(node.consequent) && isNothing(node.alternate);
}
/** `error` and `errors.name`, not a constant and not a function such as `formatError`. */
const isErrorName = (name) => /error|issue|problem/i.test(name) && !/^[A-Z\d_]+$/.test(name) && !/(?:^|\.)(?:format|get|render|to|make|create|show|on|has|is)[A-Z]\w*$/.test(name);
const isNothing = (node) => (node.type === "Identifier" && node.name === "undefined") || (node.type === "Literal" && !node.value);
/** No call in it, so writing it twice changes nothing. */
const isStill = (node) => {
  const inner = node.type === "ChainExpression" || TYPE_WRAPPER.test(node.type) ? [node.expression] : node.type === "MemberExpression" ? [node.object, ...(node.computed ? [node.property] : [])] : node.type === "UnaryExpression" ? [node.argument] : /^(?:Binary|Logical)Expression$/.test(node.type) ? [node.left, node.right] : undefined;
  return inner ? inner.every(isStill) : node.type === "Identifier" || node.type === "Literal";
};
const pathOf = (node) => (node.type === "MemberExpression" ? `${pathOf(node.object)}.${node.property.name ?? ""}` : node.type === "Identifier" ? node.name : "");

/** @type {import("eslint").Rule.RuleModule} */
const noMisuse = {
  meta: {
    type: "problem",
    fixable: "code",
    hasSuggestions: true,
    schema: [{ type: "object", properties: { importSources: { type: "array", items: { type: "string" } } }, additionalProperties: false }],
    messages: {
      name: "No name: `{{component}}` has nothing a screen reader can say. {{hint}}",
      empty: "No empty state: `{{component}}` {{silence}} when there are no rows. Say what belongs here and how to add it: `{{prop}}={{example}}`.",
      dead: "Dead control: `{{component}}` has `{{state}}` but no `{{handler}}`, so it never changes when people use it. Add `{{handler}}`, or use `{{initial}}` when the app does not need the value.",
      both: "No effect: `{{initial}}` does nothing beside `{{state}}`. Keep `{{state}}` with `{{handler}}`, or only `{{initial}}`.",
      error: "No effect: `{{component}}` shows `errorMessage` only while it is invalid. Add `isInvalid={Boolean({{error}})}`, and clear the error when people change the value.",
      reason: "No effect: `disabledReason` shows only on a disabled button. Add `disabled` with the condition.",
      link: "No effect: `{{prop}}` {{need}}.",
      addInvalid: "Add `isInvalid`",
      addReload: "Add `reloadDocument`",
    },
  },
  create(context) {
    const sources = context.options[0]?.importSources ?? DEFAULT_KIT_SOURCES;
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    const kit = (element) => kitComponent(sourceCode, element.openingElement, sources);
    const isNative = ({ openingElement: { name } }) => name.type === "JSXIdentifier" && /^[a-z]/.test(name.name);
    const isLucide = ({ openingElement: { name } }) => name.type === "JSXIdentifier" && importSource(sourceCode, name, name.name)?.source === "lucide-react";
    const write = (opening, text) => (fixer) => fixer.insertTextAfter(opening.attributes.at(-1) ?? opening.typeArguments ?? opening.typeParameters ?? opening.name, ` ${text}`);

    function* ancestors(node) {
      for (let parent = node.parent; parent; parent = parent.parent) yield parent;
    }

    /** Every element under these nodes, or null when one of them can hold something this file does not show. */
    function elementsIn(nodes, isLeaf = () => false) {
      const found = [];
      for (const raw of nodes) {
        const node = plain(raw);
        let inside = [];
        if (!node || node.type === "JSXText" || node.type === "Literal" || node.type === "TemplateLiteral" || node.type === "JSXEmptyExpression") continue;
        else if (node.type === "JSXElement") {
          if (!isNative(node) && !isLucide(node) && !kit(node)) return null;
          found.push(node);
          inside = isLeaf(node) ? [] : node.children;
        } else if (node.type === "JSXFragment") inside = node.children;
        else if (node.type === "JSXExpressionContainer") inside = [node.expression];
        else if (node.type === "LogicalExpression" && node.operator === "&&") inside = [node.right];
        else if (node.type === "ConditionalExpression") inside = [node.consequent, node.alternate];
        else if (node.type === "CallExpression" && node.callee.property?.name === "map" && isFunction(node.arguments[0])) {
          const body = returned(node.arguments[0]);
          if (!body) return null;
          inside = [body];
        } else return null;
        const deeper = elementsIn(inside, isLeaf);
        if (!deeper) return null;
        found.push(...deeper);
      }
      return found;
    }

    /**
     * A label around it, or a wrapper of the app that may hand its own label on. A title is only that for what stands right
     * inside: the title of a drawer does not name the fields in it.
     */
    function isNamedFromOutside(node) {
      for (const parent of ancestors(node)) {
        if (parent.type !== "JSXElement") continue;
        const component = kit(parent);
        if (component === "Label" || parent.openingElement.name.name === "label") return true;
        if (!component && !isNative(parent) && (has(parent.openingElement, ["label", "name"]) || (parent === node.parent && (hasSpread(parent.openingElement) || has(parent.openingElement, ["title"]))))) return true;
      }
      return false;
    }

    /** A wrapper with a label names the field in it, never a button. */
    const isInLabel = (node) => [...ancestors(node)].some((parent) => parent.type === "JSXElement" && (kit(parent) === "Label" || parent.openingElement.name.name === "label"));

    /** Only pictures inside, none with a name. */
    function hasOnlyIcons(node) {
      const children = shown(node.children);
      return children.length > 0 && children.every((child) => child.type === "JSXElement" && (kit(child) === "Icon" || isLucide(child)) && !hasSpread(child.openingElement) && !has(child.openingElement, ["label", "aria-label", "aria-labelledby"]) && !shown(child.children).length);
    }

    function checkButtonName(node) {
      const opening = node.openingElement;
      if (has(opening, ["aria-label", "aria-labelledby", "title", "asChild", "id"]) || !hasOnlyIcons(node) || isInLabel(node)) return;
      const around = node.parent?.type === "JSXElement" && kit(node.parent) === "Tooltip" ? attribute(node.parent.openingElement, "content") : undefined;
      const text = valueOf(around);
      const label = isPlainText(text) ? `aria-label=${sourceCode.getText(around.value)}` : undefined;
      context.report({
        node: opening,
        messageId: "name",
        data: { component: "Button", hint: label ? `A tooltip only describes it. Add \`${label}\`.` : "An icon has no words: add an `aria-label` with what the button does." },
        ...(label ? { fix: write(opening, label) } : {}),
      });
    }

    function checkName(node, component) {
      const opening = node.openingElement;
      if (has(opening, [...NAMES, "slot"]) || isNamedFromOutside(node)) return;
      let hint = "Add `label`, or `aria-label` when the words are already beside it.";
      if (NAMED_BOXES.includes(component)) {
        if (shown(node.children).length || attribute(opening, "children") || has(opening, AT_REST.slice(-2))) return;
        hint = "Put the words inside it, or add an `aria-label`.";
      } else if (NAMED_GROUPS.includes(component)) {
        // A `Label` among the choices names none of them: the group takes its name only from its own props.
        if (!elementsIn(node.children, (each) => /^(?:Radio|Checkbox)/.test(kit(each) ?? ""))) return;
        // The `legend` of a fieldset around it says what the choice is about.
        for (const parent of ancestors(node)) if (parent.type === "JSXElement" && /^(?:fieldset|FieldSet)$/.test(parent.openingElement.name.name ?? "")) return;
        hint = "Add `label`, or `aria-label` when the words are already above it. A `Label` inside does not name the group.";
      } else if (shown(node.children).some((child) => child.type !== "JSXElement" || !/Item$|Section$/.test(kit(child) ?? "")) && !["Select", "ComboBox", "MultiComboBox"].includes(component)) return;
      else if (attribute(opening, "placeholder")) hint = "A placeholder is gone as soon as people type. Add `label`, or `aria-label` with the same words.";
      context.report({ node: opening, messageId: "name", data: { component, hint } });
    }

    function checkSurfaceName(node, component) {
      const opening = node.openingElement;
      if (has(opening, ["aria-label", "children"])) return;
      // A trigger names what it opens after its button.
      for (const parent of ancestors(node)) if (parent.type === "JSXElement" && !isNative(parent) && (!kit(parent) || /Trigger$/.test(kit(parent)))) return;
      const inside = elementsIn(node.children);
      if (!inside?.length || inside.some((each) => /Title$|^RecordHeader$/.test(kit(each) ?? "") || hasSpread(each.openingElement))) return;
      context.report({ node: opening, messageId: "name", data: { component, hint: `Put a \`${NAMED_SURFACES[component]}\` in it, or add an \`aria-label\`.` } });
    }

    /** Rows that are written out here are never empty. */
    function isFixedList(node, rows) {
      let value = plain(rows);
      if (value?.type === "Identifier") {
        const definition = findVariable(sourceCode, node, value.name)?.defs[0];
        if (definition?.type === "Variable" && definition.parent.kind === "const" && definition.node.id.type === "Identifier") value = plain(definition.node.init);
      }
      // A list from another file can be a fixed one.
      if (value?.type === "Identifier" && importSource(sourceCode, value, value.name)) return true;
      return value?.type === "ArrayExpression" && value.elements.some((each) => each && each.type !== "SpreadElement");
    }

    /** The screen shows something else without rows: an EmptyState beside the list, a look at the number of rows, or a condition around it. */
    function handlesEmpty(node) {
      let outer = null;
      for (const parent of ancestors(node)) {
        if (isFunction(parent) || parent.type === "FunctionDeclaration") outer = parent;
        const test = parent.type === "ConditionalExpression" ? parent.test : parent.type === "LogicalExpression" ? parent.left : undefined;
        if (test && !/load|pending|fetching|busy/i.test(sourceCode.getText(test))) return true;
      }
      return /<(?:\w*Empty|No[A-Z])|\.(?:length|size)\b/.test(outer ? sourceCode.getText(outer) : "");
    }

    function checkEmpty(node, component) {
      const { empty, rows } = LISTS[component];
      const opening = node.openingElement;
      if (attribute(opening, empty)) return;
      // Rows written as children are there; only rows from a list can be none.
      const looped = component === "ListView" && shown(node.children).length === 1 ? node.children.find((child) => child.expression?.callee?.property?.name === "map")?.expression.callee.object : undefined;
      const list = valueOf(attribute(opening, rows)) ?? looped;
      if (!list || isFixedList(node, list) || handlesEmpty(node)) return;
      const state = '<EmptyState density="compact" icon="inbox" title="No invoices yet" description="Create one to get paid." />';
      context.report({
        node: opening,
        messageId: "empty",
        data: { component, prop: empty, silence: component === "ListView" ? "shows nothing" : `says only "${component === "DataGrid" ? "No records" : "No rows"}"`, example: component === "ListView" ? `{() => ${state}}` : `{${state}}` },
      });
    }

    /** A wrapper hands on both props, and its user gives one of them. */
    const isPassedOn = (value) => (value?.type === "MemberExpression" ? isPassedOn(value.object) : value?.type === "Identifier" && findVariable(sourceCode, value, value.name)?.defs[0]?.type === "Parameter");

    /** Tabs or options that are links: a choice opens a page, and no handler is missing. Options from `items` have no `href`. */
    function areLinks(node) {
      const inside = elementsIn(node.children);
      return !inside || inside.some((each) => /^(?:Tab|SelectItem)$/.test(kit(each) ?? "") && (hasSpread(each.openingElement) || attribute(each.openingElement, "href")));
    }

    function checkState(node, component) {
      const opening = node.openingElement;
      for (const [state, { handler, initial }] of Object.entries(HELD_STATE[component])) {
        const held = attribute(opening, state);
        if (!held) continue;
        if (attribute(opening, initial) && !isPassedOn(valueOf(held))) context.report({ node: opening, messageId: "both", data: { state, initial, handler } });
        if (opening.attributes.some((attr) => CHANGES.test(attr.name.name)) || has(opening, AT_REST)) continue;
        // `value={undefined}` holds nothing, and a hidden or a button input is not typed in.
        if (valueOf(held)?.name === "undefined" || (component === "Input" && /^(?:hidden|submit|reset|button|radio|checkbox)$/.test(valueOf(attribute(opening, "type"))?.value))) continue;
        if (/^(?:Tabs|Select|ComboBox)$/.test(component) && areLinks(node)) continue;
        if (state === "isOpen") {
          // A trigger around it holds the state; a surface that cannot be dismissed is closed by what is in it.
          if ([...ancestors(node)].some((parent) => parent.type === "JSXElement" && /Trigger$/.test(kit(parent) ?? ""))) continue;
          if (has(opening, ["onRequestClose", "isDismissable", "isKeyboardDismissDisabled"])) continue;
        }
        context.report({ node: opening, messageId: "dead", data: { component, state, handler, initial } });
      }
    }

    function checkError(node, component) {
      const opening = node.openingElement;
      const message = attribute(opening, "errorMessage");
      if (!message || opening.attributes.some((attr) => CAN_FAIL.test(attr.name.name))) return;
      const value = valueOf(message);
      if (!value || isNothing(value)) return;
      const isSure = isConditionalError(value);
      const condition = value.type === "ConditionalExpression" ? value.test : value.type === "LogicalExpression" ? value.left : value;
      const error = isSure ? sourceCode.getText(condition) : "…";
      context.report({ node: message, messageId: "error", data: { component, error }, 
        // Always a choice: an invalid field holds back its form until the app clears the error.
        ...(isSure ? { suggest: [{ messageId: "addInvalid", fix: write(opening, `isInvalid={Boolean(${error})}`) }] } : {}),
      });
    }

    function checkButtonProps(opening) {
      if (attribute(opening, "asChild")) return;
      const reason = attribute(opening, "disabledReason");
      if (reason && !attribute(opening, "disabled")) context.report({ node: reason, messageId: "reason" });
      const reload = attribute(opening, "reloadDocument");
      // `_self` is what a link does anyway, and `download={false}` asks for nothing.
      const extra = ["target", "download"].map((name) => attribute(opening, name)).find((attr) => attr && !["_self", false].includes(valueOf(attr)?.value)) ?? reload;
      if (!extra) return;
      if (!attribute(opening, "href")) context.report({ node: extra, messageId: "link", data: { prop: extra.name.name, need: "works only on a button with an `href`. Add the `href`" } });
      else if (!reload) context.report({ node: extra, messageId: "link", data: { prop: extra.name.name, need: "works only with `reloadDocument`, which makes the button a plain link. Add `reloadDocument`" }, ...remedy(context, "addReload", {}, (extra.name.name === "download" || valueOf(extra)?.value === "_blank") && write(opening, "reloadDocument")) });
    }

    return {
      JSXElement(node) {
        const opening = node.openingElement;
        const component = kit(node);
        if (!component || hasSpread(opening)) return;
        if (component === "Button") {
          checkButtonName(node);
          checkButtonProps(opening);
        }
        if (NAMED_FIELDS.includes(component) || NAMED_GROUPS.includes(component) || NAMED_BOXES.includes(component)) checkName(node, component);
        if (Object.hasOwn(NAMED_SURFACES, component)) checkSurfaceName(node, component);
        if (Object.hasOwn(LISTS, component)) checkEmpty(node, component);
        if (Object.hasOwn(HELD_STATE, component)) checkState(node, component);
        if (SILENT_ERRORS.includes(component)) checkError(node, component);
      },
    };
  },
};

export default noMisuse;
