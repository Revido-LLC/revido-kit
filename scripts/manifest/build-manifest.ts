import ts from "typescript";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ComponentTypeInfo, RegistryComponent, RegistryExample } from "../build-docs";
import type { Candidate, JSONSchema7, KitManifest, ManifestComponent, ManifestAction } from "../../src/manifest/types";
import { literalValue } from "./props-schema";
import { compactSchema } from "./compact-schema";
import { ariaValueMatches, blockedPropReason } from "../../src/manifest/prop-policy";
import { checkpointSchema } from "./checkpoint-schemas";
import type { ActionDeclaration } from "./action-declarations";
import { validateRichDoc } from "../../src/editor/codec/schema";
import { specFromCandidate } from "../../src/compose/validate-spec";

const slug = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").toLowerCase();

/** A static preview can back a complete copyable controller example, without executing either. */
function literalPreviews(source: string): Map<string, string> {
  const result = new Map<string, string>();
  let text: string;
  try { text = readFileSync(resolve(import.meta.dirname, "../../", source), "utf8"); }
  catch { return result; }
  const file = ts.createSourceFile(source, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const unwrap = (node: ts.Expression): ts.Expression => ts.isParenthesizedExpression(node) ? unwrap(node.expression) : node;
  const noop = (node: ts.Expression) => {
    const value = unwrap(node);
    return (ts.isArrowFunction(value) || ts.isFunctionExpression(value)) && value.parameters.every((parameter) => ts.isIdentifier(parameter.name) && !parameter.initializer) && ts.isBlock(value.body) && value.body.statements.length === 0;
  };
  const walk = (node: ts.Node) => {
    if (ts.isCallExpression(node) && node.expression.getText(file) === "defineExamples") {
      const examples = node.arguments[1];
      if (!examples || !ts.isArrayLiteralExpression(examples)) return;
      for (const example of examples.elements) {
        if (!ts.isObjectLiteralExpression(example)) continue;
        const property = (name: string) => example.properties.find((prop): prop is ts.PropertyAssignment => ts.isPropertyAssignment(prop) && prop.name.getText(file) === name)?.initializer;
        const name = property("name");
        const render = property("render");
        if (!name || !ts.isStringLiteral(name) || !render || !ts.isArrowFunction(render) || ts.isBlock(render.body)) continue;
        const root = unwrap(render.body);
        if (!ts.isJsxElement(root) && !ts.isJsxSelfClosingElement(root)) continue;
        const edits: { start: number; end: number }[] = [];
        const scan = (child: ts.Node) => {
          // Only explicit empty preview handlers can be omitted. App callbacks remain unsupported.
          if (ts.isJsxAttribute(child) && /^on/i.test(child.name.getText(file)) && child.initializer && ts.isJsxExpression(child.initializer) && child.initializer.expression && noop(child.initializer.expression)) edits.push({ start: child.getFullStart(), end: child.end });
          ts.forEachChild(child, scan);
        };
        scan(root);
        let code = root.getText(file);
        const offset = root.getStart(file);
        for (const edit of edits.sort((a, b) => b.start - a.start)) code = code.slice(0, edit.start - offset) + code.slice(edit.end - offset);
        result.set(name.text, code);
      }
    } else ts.forEachChild(node, walk);
  };
  walk(file);
  return result;
}

/**
 * A literal prop value; `{ label: "Save", onPress: save }` counts without its handlers, which a spec cannot hold. In a
 * sample a handler may also be written out, and the object may stand in a list.
 */
function literalProp(node: ts.Expression, isSample = false): ReturnType<typeof literalValue> {
  if (isSample && ts.isArrayLiteralExpression(node)) {
    const entries = node.elements.map((entry) => literalProp(entry, true));
    return entries.every((entry) => entry.ok) ? { ok: true, value: entries.map((entry) => entry.value) } : { ok: false };
  }
  if (!ts.isObjectLiteralExpression(node)) return literalValue(node);
  const value: Record<string, unknown> = {};
  for (const property of node.properties) {
    if (!ts.isPropertyAssignment(property) || !(ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))) return literalValue(node);
    if (/^on[A-Z]/.test(property.name.text) && (ts.isIdentifier(property.initializer) || (isSample && ts.isArrowFunction(property.initializer)))) continue;
    const literal = literalValue(property.initializer);
    if (!literal.ok) return literal;
    value[property.name.text] = literal.value;
  }
  return { ok: true, value };
}

/** What `const [value, setValue] = useState(literal)` starts with, by name. Undefined when the code declares anything else. */
function literalState(file: ts.SourceFile): Map<string, unknown> | undefined {
  const state = new Map<string, unknown>();
  for (const statement of file.statements) {
    if (ts.isFunctionDeclaration(statement)) return undefined;
    if (!ts.isVariableStatement(statement)) continue;
    for (const { name, initializer } of statement.declarationList.declarations) {
      const [first] = ts.isArrayBindingPattern(name) ? name.elements : [];
      const start = initializer && ts.isCallExpression(initializer) && initializer.expression.getText(file) === "useState" ? initializer.arguments[0] : undefined;
      const literal = start && literalValue(start);
      if (!first || !ts.isBindingElement(first) || !ts.isIdentifier(first.name) || !literal?.ok) return undefined;
      state.set(first.name.text, literal.value);
    }
  }
  return state;
}

type ElementTree = Candidate["element"];
/** The elements directly inside one: its children and the content of its slots. */
const inside = (element: ElementTree): ElementTree[] => [...(element.children ?? []), ...Object.values(element.slots ?? {}).flat()];
const contains = (element: ElementTree, name: string): boolean => element.type === name || inside(element).some((child) => contains(child, name));

/**
 * Parse copyable examples; never run demo hooks, callbacks or app imports. A `sample` is written for this, so its
 * state counts as the value it starts with, and its handlers are left out: a spec binds both itself.
 */
export function candidatesFromExample(componentSlug: string, example: Pick<RegistryExample, "name" | "description" | "code">, name: string, defaults: Record<string, unknown>, known: Set<string>, isSample = false): Candidate[] {
  const id = `${componentSlug}/${slug(example.name).replace(/[^a-z0-9-]+/g, "-")}`;
  const base = { id, description: example.description ?? example.name };
  const fallback = (reason: string): Candidate => ({ ...base, element: { type: name, props: Object.fromEntries(Object.entries(defaults).filter(([key]) => !blockedPropReason(key))) }, unsupported: reason });
  const file = ts.createSourceFile("example.tsx", example.code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const roots: (ts.JsxElement | ts.JsxSelfClosingElement)[] = [];
  const state = isSample ? literalState(file) : undefined;
  let dynamic = false;
  const collect = (node: ts.Node) => {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) { roots.push(node); return; }
    if (ts.isImportDeclaration(node)) return;
    if (ts.isVariableStatement(node) || ts.isFunctionDeclaration(node)) dynamic ||= !state;
    ts.forEachChild(node, collect);
  };
  collect(file);
  if (dynamic) return [fallback("Example requires local variables, functions or state.")];
  if (!roots.length) return [fallback("Example has no roots; it needs a Kit element tree.")];
  let reason = "";
  const parse = (node: ts.JsxElement | ts.JsxSelfClosingElement): Candidate["element"] => {
    const opening = ts.isJsxElement(node) ? node.openingElement : node;
    const type = opening.tagName.getText(file);
    if (!known.has(type)) reason ||= `Element ${type} is outside the Kit catalog.`;
    const props: Record<string, unknown> = Object.create(null);
    const slots: Record<string, ElementTree> = Object.create(null);
    for (const attr of opening.attributes.properties) {
      if (ts.isJsxSpreadAttribute(attr)) { reason ||= "Spread props require application code."; continue; }
      const key = attr.name.getText(file);
      // Controlled examples show where the new value goes; a spec binds the value itself, so the setter is not part of it.
      if (/^on(Open)?Change$/.test(key) && attr.initializer && ts.isJsxExpression(attr.initializer) && attr.initializer.expression && ts.isIdentifier(attr.initializer.expression)) continue;
      if (isSample && /^on[A-Z]/.test(key)) continue;
      if (blockedPropReason(key)) { reason ||= `Prop ${key} is not settable; use component events/actions.`; continue; }
      if (!attr.initializer) props[key] = true;
      else if (ts.isStringLiteral(attr.initializer)) props[key] = attr.initializer.text;
      else if (ts.isJsxExpression(attr.initializer) && attr.initializer.expression) {
        const value = attr.initializer.expression;
        if (ts.isJsxElement(value) || ts.isJsxSelfClosingElement(value)) { slots[key] = parse(value); continue; }
        const literal = ts.isIdentifier(value) && state?.has(value.text) ? { ok: true as const, value: state.get(value.text) } : literalProp(value, isSample);
        if (literal.ok) props[key] = literal.value;
        else reason ||= `Prop ${key} is not a literal or binding.`;
      }
    }
    const children: Candidate["element"][] = [];
    const literals: unknown[] = [];
    if (ts.isJsxElement(node)) {
      for (const child of node.children) {
        if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) children.push(parse(child));
        else if (ts.isJsxText(child)) {
          const lines = child.text.replace(/\t/g, " ").split(/\r\n|\n|\r/);
          let last = -1;
          lines.forEach((line, i) => { if (/[^ ]/.test(line)) last = i; });
          const value = lines.map((line, i) => {
            if (i > 0) line = line.replace(/^ +/, "");
            if (i < lines.length - 1) line = line.replace(/ +$/, "");
            return line ? line + (i < last ? " " : "") : "";
          }).join("");
          if (/&(?:#\d+|#x[\da-f]+|[a-z]+);/i.test(value)) reason ||= "JSX entities require text decoding before composition.";
          if (value) literals.push(value);
        } else if (ts.isJsxExpression(child) && child.expression) {
          const literal = literalValue(child.expression);
          if (literal.ok) literals.push(literal.value);
          else reason ||= "Child expression requires application code.";
        } else if (ts.isJsxFragment(child)) reason ||= "Fragment children need an explicit Kit layout.";
      }
    }
    if (literals.length) props.children = literals.length === 1 ? literals[0] : literals;
    if (literals.length && children.length) reason ||= "Mixed text and element children need explicit slots.";
    return { type, props, ...(children.length ? { children } : {}), ...(Object.keys(slots).length ? { slots } : {}) };
  };
  const labels = new Map<string, number>();
  return roots.map((root) => {
    reason = "";
    const element = parse(root);
    const labelValue = [...["variant", "size", "tone", "id", "name", "aria-label", "label", "title"].map((key) => element.props[key]), defaults.variant, element.props.children].find((value) => typeof value === "string" && value.trim());
    const label = slug(typeof labelValue === "string" ? labelValue : element.type).replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || "root";
    const count = (labels.get(label) ?? 0) + 1;
    labels.set(label, count);
    const candidate = reason ? fallback(reason) : { ...base, element };
    return { ...candidate, id: roots.length === 1 ? id : `${id}#${label}${count > 1 ? `-${count}` : ""}` };
  });
}

/** Single-example callers keep their existing id and contract. */
export function candidateFromExample(...args: Parameters<typeof candidatesFromExample>): Candidate {
  return candidatesFromExample(...args)[0]!;
}

/** Step 1 checks literal candidates; full public validateSpec arrives in Step 3. */
function literalMatches(schema: JSONSchema7, value: unknown, root = schema): boolean {
  if (schema.definitions) root = schema;
  if (schema.$ref) {
    const definition = schema.$ref.startsWith("#/definitions/") ? root.definitions?.[schema.$ref.slice("#/definitions/".length)] : undefined;
    return !!definition && literalMatches(definition, value, root);
  }
  if (schema["x-kit-codec"] === "richDoc" && !validateRichDoc(value).ok) return false;
  const matches = (child: JSONSchema7, next: unknown) => literalMatches(child, next, root);
  if (schema["x-kit-unsupported"] || schema["x-kit"] === "event") return false;
  if (schema["x-kit"] === "node") return Array.isArray(value) ? value.every((entry) => literalMatches(schema, entry)) : value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean";
  if (schema.const !== undefined) return schema.const === value;
  if (schema.enum) return schema.enum.includes(value);
  if (schema.oneOf && schema.oneOf.filter((entry) => matches(entry, value)).length !== 1) return false;
  if (schema.anyOf && !schema.anyOf.some((entry) => matches(entry, value))) return false;
  if (schema.allOf && !schema.allOf.every((entry) => matches(entry, value))) return false;
  if ((schema.oneOf || schema.anyOf || schema.allOf) && !schema.type) return true;
  if (schema.type === "null") return value === null;
  if (schema.type === "array") return Array.isArray(value) && value.length >= (schema.minItems ?? 0) && value.length <= (schema.maxItems ?? Infinity) && value.every((entry) => schema.items && matches(schema.items, entry));
  if (schema.type === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const object = value as Record<string, unknown>;
    return (schema.required ?? []).every((key) => Object.hasOwn(object, key)) && Object.entries(object).every(([key, entry]) => {
      const prop = schema.properties && Object.hasOwn(schema.properties, key) ? schema.properties[key] : undefined;
      const pattern = Object.entries(schema.patternProperties ?? {}).find(([pattern]) => new RegExp(pattern).test(key))?.[1];
      return prop ? matches(prop, entry) : pattern ? matches(pattern, entry) : schema["x-kit-aria"] && key.startsWith("aria-") ? ariaValueMatches(key, entry) : typeof schema.additionalProperties === "object" ? matches(schema.additionalProperties, entry) : schema.additionalProperties === true;
    });
  }
  if (schema.type === "string") return typeof value === "string" && value.length >= (schema.minLength ?? 0) && value.length <= (schema.maxLength ?? Infinity) && (!schema.pattern || new RegExp(schema.pattern).test(value));
  if (schema.type === "number" || schema.type === "integer") return typeof value === "number" && Number.isFinite(value) && (schema.type !== "integer" || Number.isInteger(value)) && value >= (schema.minimum ?? -Infinity) && value <= (schema.maximum ?? Infinity);
  return typeof value === schema.type;
}

export function buildManifest(components: RegistryComponent[], types: Map<string, ComponentTypeInfo>, kitVersion: string, declarations: ActionDeclaration[] = [], samples: ReadonlyMap<string, string> = new Map()): KitManifest {
  const ownPages = new Set(components.map((entry) => entry.component));
  const known = new Set(components.flatMap((entry) => [entry.component, ...entry.subcomponents.filter((name) => /^[A-Z]/.test(name))]));
  const typeOnly = new Set(components.filter((entry) => entry.isTypeOnly).map((entry) => entry.component));
  const contracts = new Map([...known].map((name) => [name, checkpointSchema(name, types.get(name)?.manifestProps)]));
  const schemas = new Map([...contracts].map(([name, info]) => [name, info.schema]));
  const actionNames = new Set<string>();
  const actions = new Map<string, ManifestAction[]>();
  for (const declaration of declarations) {
    if (!known.has(declaration.component)) throw new Error(`Unknown action component: ${declaration.component}.`);
    for (const [name, action] of Object.entries(declaration.actions)) {
      if (actionNames.has(name)) throw new Error(`Duplicate action: ${name}.`);
      if (!action.args || typeof action.args !== "object" || (!action.args.type && !action.args.$ref && !action.args.anyOf && !action.args.oneOf)) throw new Error(`Action ${name} requires an args schema.`);
      if (!/^[a-z][a-zA-Z0-9]*\.[a-z][a-zA-Z0-9]*$/.test(name) || !["data", "view"].includes(action.kind) || !["low", "medium", "high", "destructive"].includes(action.risk) || typeof action.reversible !== "boolean" || !action.describe?.trim()) throw new Error(`Invalid action declaration: ${name}.`);
      actionNames.add(name);
      actions.set(declaration.component, [...(actions.get(declaration.component) ?? []), { name, ...action, args: compactSchema(action.args) }]);
    }
  }
  const checkTree = (element: Candidate["element"]): boolean => {
    const schema = schemas.get(element.type);
    if (!schema || typeOnly.has(element.type)) return false;
    const slots = Object.keys(element.slots ?? {});
    // Only a prop that takes content is a slot; the schema alone would accept an empty one in its place.
    if (slots.some((name) => !contracts.get(element.type)?.slots.includes(name))) return false;
    const props = { ...element.props, ...Object.fromEntries(slots.map((name) => [name, null])), ...(element.children?.length ? { children: schema.properties?.children?.type === "array" ? element.children.map(() => null) : null } : {}) };
    return literalMatches(schema, props) && inside(element).every(checkTree);
  };
  const entries: ManifestComponent[] = [];
  for (const entry of components) {
    const previews = literalPreviews(entry.source);
    for (const name of [entry.component, ...entry.subcomponents.filter((name) => /^[A-Z]/.test(name) && !ownPages.has(name))]) {
      const info = contracts.get(name);
      const props = info?.schema ?? { type: "object" as const, properties: {}, additionalProperties: false };
      const defaults = Object.fromEntries(Object.entries(entry.controls).filter(([key]) => key in (props.properties ?? {})).map(([key, control]) => [key, control.default]));
      const examples = entry.examples.flatMap((example) => candidatesFromExample(slug(name), example, name, defaults, known)).map((candidate) => {
        if (!candidate.unsupported && !checkTree(candidate.element)) candidate.unsupported = "Element props require an app binding or do not satisfy the exported props schema.";
        // A parent's example is evidence for the part only when that tree actually contains it.
        if (!candidate.unsupported && !contains(candidate.element, name)) candidate.unsupported = `Parent example does not contain ${name}.`;
        return candidate;
      });
      const originalReasons = examples.flatMap((candidate) => candidate.unsupported ? [candidate.unsupported] : []);
      for (const example of entry.examples) {
        const code = previews.get(example.name);
        if (!code) continue;
        const candidate = candidateFromExample(slug(name), { ...example, code }, name, defaults, known);
        if (!candidate.unsupported && checkTree(candidate.element) && contains(candidate.element, name) && !examples.some((existing) => existing.id === candidate.id && !existing.unsupported)) {
          const index = examples.findIndex((existing) => existing.id === candidate.id);
          if (index >= 0) examples[index] = candidate;
          else examples.push(candidate);
        }
      }
      const sample = samples.get(name);
      if (sample) {
        const [candidate] = candidatesFromExample(slug(name), { name: "Sample", description: `A short, complete ${name}.`, code: sample }, name, defaults, known, true);
        if (candidate && !candidate.unsupported && checkTree(candidate.element) && contains(candidate.element, name)) examples.unshift(candidate);
      }
      if (name === entry.component && entry.isTypeOnly) for (const candidate of examples) candidate.unsupported = "Public data model has no runtime component to compose.";
      // Reasons say why nothing could be composed, and the sample can.
      const isSampleOffered = examples[0]?.id === `${slug(name)}/sample`;
      const readinessReasons = isSampleOffered ? [] : [...new Set([...originalReasons, ...examples.flatMap((candidate) => candidate.unsupported ? [candidate.unsupported] : [])])];
      const valid = examples.filter((candidate) => !candidate.unsupported);
      // Dynamic demos stay in the docs. The agent catalog offers valid trees, or one diagnostic for a gap.
      const candidates = valid.length ? valid : examples.slice(0, 1);
      // RichDoc already has one canonical props contract; repeating it as derived state triples its size.
      const stateKeys = ["value", "selectedKey", "selectedKeys", "isOpen", "open", "isExpanded", "isSelected"].filter((key) => props.properties?.[key] && props.properties[key]!["x-kit-codec"] !== "richDoc");
      entries.push({
        name, slug: slug(name), status: entry.status === "stable" ? "stable" : "beta", category: entry.category,
        import: entry.importPath ?? "@revido/kit", description: name === entry.component ? entry.description : types.get(name)?.docs?.split(/\n\s*\n|(?<=\.)\s/)[0] ?? `${name} is a part of ${entry.component}.`,
        whenToUse: name === entry.component ? entry.whenToUse : [`Use ${name} in ${entry.component}.`],
        whenNotToUse: name === entry.component ? entry.whenNotToUse : [`Use ${entry.component} for the full pattern.`],
        props: compactSchema(props),
        ...(info?.aria ? { aria: info.aria } : {}), ...(info?.inherits ? { inherits: info.inherits } : {}),
        slots: info?.slots ?? [], events: info?.events ?? [], actions: actions.get(name) ?? [],
        ...(stateKeys.length ? { state: compactSchema({ type: "object", properties: Object.fromEntries(stateKeys.map((key) => [key, props.properties![key]!])), additionalProperties: false }) } : {}),
        candidates, readiness: actions.has(name) ? "agent-actionable" : candidates.some((candidate) => !candidate.unsupported) ? "composable" : "documented",
        ...(readinessReasons.length ? { readinessReasons } : {}), unsupported: info?.unsupported ?? [],
      });
    }
  }
  // A component can also be demonstrated in another Kit page (e.g. an Option's property picker).
  const pool = components.flatMap((entry) => entry.examples.flatMap((example) => candidatesFromExample(entry.slug, example, entry.component, {}, known)).filter((candidate) => !candidate.unsupported && checkTree(candidate.element)));
  for (const component of entries) {
    if (component.candidates.some((candidate) => !candidate.unsupported) || components.some((entry) => entry.component === component.name && entry.isTypeOnly)) continue;
    const candidate = pool.find((candidate) => contains(candidate.element, component.name));
    if (candidate) {
      component.candidates = [{ ...candidate, id: `${component.slug}/${candidate.id}` }];
      component.readiness = component.actions.length ? "agent-actionable" : "composable";
    }
  }
  for (const component of entries.filter((item) => item.actions.length)) {
    const source = components.find((entry) => entry.component === component.name || entry.subcomponents.includes(component.name));
    const missing = [
      ...(!source?.keyboard.length ? ["keyboard guidance"] : []),
      ...(source?.examples.some((example) => !example.description?.trim()) ? ["described examples"] : []),
      ...(types.get(component.name)?.props.some((prop) => prop.source === "kit" && !prop.description?.trim()) ? ["Kit prop descriptions"] : []),
      ...((component.props.required ?? []).some((key) => component.props.properties?.[key]?.["x-kit-unsupported"]) ? ["supported required props"] : []),
      ...(!component.candidates.some((candidate) => !candidate.unsupported) ? ["a valid literal candidate"] : []),
    ];
    if (missing.length) throw new Error(`${component.name} cannot be agent-actionable without ${missing.join(", ")}.`);
  }
  return { kitVersion, schemaVersion: 1, components: entries.sort((a, b) => a.name.localeCompare(b.name)) };
}

/** Export catalog vocabulary and flat candidate specs without adapter dependencies. */
export function renderCatalogs(manifest: KitManifest) {
  const candidates = manifest.components.flatMap((component) => component.candidates.filter((candidate) => !candidate.unsupported).map((candidate) => {
    return { id: candidate.id, description: candidate.description, spec: specFromCandidate(manifest, candidate) };
  }));
  return {
    jsonRender: {
      kitVersion: manifest.kitVersion, schemaVersion: manifest.schemaVersion,
      components: Object.fromEntries(manifest.components.map((component) => [component.name, { props: component.props, slots: component.slots.map((slot) => slot === "children" ? "default" : slot), description: component.description, events: component.events.map((event) => event.name) }])),
      actions: Object.fromEntries(manifest.components.flatMap((component) => component.actions.map((action) => [action.name, { ...action, component: component.name }]))), candidates,
    },
    a2ui: {
      catalogId: `urn:revido-kit:${manifest.kitVersion}:manifest:${manifest.schemaVersion}`,
      components: Object.fromEntries(manifest.components.map((component) => [component.name, { ...component.props, description: component.description }])),
      functions: manifest.components.flatMap((component) => component.actions.map((action) => ({ ...action, component: component.name }))), theme: {},
    },
  };
}
