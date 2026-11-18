import ts from "typescript";
import type { JSONSchema7, ManifestComponent } from "../../src/manifest/types";
import { blockedPropReason } from "../../src/manifest/prop-policy";
import { classNameDescription } from "../class-name-doc";
import { literalKey, memberComparator, sortPropsBySource, sourceDeclarations, typeComparator, type MemberComparator } from "./source-order";

export interface PropsSchemaResult {
  schema: JSONSchema7;
  unsupported: ManifestComponent["unsupported"];
  slots: string[];
  events: ManifestComponent["events"];
  aria?: true;
  inherits?: ManifestComponent["inherits"];
}

/** Read literals without executing examples, defaults, or application code. */
export function literalValue(node: ts.Expression): { ok: true; value: unknown } | { ok: false } {
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return literalValue(node.expression);
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return { ok: true, value: node.text };
  if (ts.isNumericLiteral(node)) return Number.isFinite(Number(node.text)) ? { ok: true, value: Number(node.text) } : { ok: false };
  if (node.kind === ts.SyntaxKind.TrueKeyword) return { ok: true, value: true };
  if (node.kind === ts.SyntaxKind.FalseKeyword) return { ok: true, value: false };
  if (node.kind === ts.SyntaxKind.NullKeyword) return { ok: true, value: null };
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)) return Number.isFinite(Number(node.operand.text)) ? { ok: true, value: -Number(node.operand.text) } : { ok: false };
  if (ts.isArrayLiteralExpression(node)) {
    const values = node.elements.map((entry) => literalValue(entry as ts.Expression));
    return values.every((entry) => entry.ok) ? { ok: true, value: values.map((entry) => entry.ok ? entry.value : undefined) } : { ok: false };
  }
  if (ts.isObjectLiteralExpression(node)) {
    const values: Record<string, unknown> = {};
    for (const prop of node.properties) {
      if (!ts.isPropertyAssignment(prop) || ts.isComputedPropertyName(prop.name)) return { ok: false };
      const value = literalValue(prop.initializer);
      if (!value.ok) return value;
      const name = ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) ? prop.name.text : prop.name.getText();
      if (name === "__proto__") return { ok: false };
      values[name] = value.value;
    }
    return { ok: true, value: values };
  }
  return { ok: false };
}

/**
 * A prop's `@throws` notes, joined: what it rejects instead of silently falling back. A note that ends a
 * sentence is followed by a space, a bare clause by "; " (never ".;"). A bare tag reads "yes", like the
 * docs' other tags. Shared by the docs props table and the manifest.
 */
export function throwsText(symbol: ts.Symbol, checker: ts.TypeChecker): string | undefined {
  const notes = symbol.getJsDocTags(checker).filter((tag) => tag.name === "throws").map((tag) => ts.displayPartsToString(tag.text).trim() || "yes");
  return notes.length ? notes.reduce((joined, note) => `${joined}${/[.!?]$/.test(joined) ? " " : "; "}${note}`) : undefined;
}

/**
 * Type-expansion steps one prop may take before it is reported unsupported. It bounds the cost of a
 * deep or self-similar type; a prop past it gets an "x-kit-unsupported" schema (or its authored
 * contract in `checkpoint-schemas.ts`). A guard test in `build-docs.test.ts` keeps every real prop
 * well under it, so growth fails a test before a prop silently loses its schema.
 */
export const PROP_EXPANSION_LIMIT = 128;
const EXPANSION_LIMIT_REASON = `Type expansion exceeds the per-prop extraction limit (${PROP_EXPANSION_LIMIT}); supply a narrower app schema.`;

/**
 * Optional propNames uses the docs pipeline's existing public-prop selection. Optional onExpansion
 * hears each expansion step as (top-level prop, steps so far); only the limit guard test uses it.
 */
export function propsToJsonSchema(program: ts.Program, componentExport: ts.Symbol, propNames?: Set<string>, onExpansion?: (prop: string, steps: number) => void): PropsSchemaResult {
  const checker = program.getTypeChecker();
  const symbol = componentExport.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(componentExport) : componentExport;
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  const result: PropsSchemaResult = { schema: { type: "object", properties: {}, additionalProperties: false }, unsupported: [], slots: [], events: [] };
  if (!declaration) return result;
  const type = symbol.flags & ts.SymbolFlags.Value ? checker.getTypeOfSymbolAtLocation(symbol, declaration) : checker.getDeclaredTypeOfSymbol(symbol);
  const signature = type.getCallSignatures()[0];
  const parameter = signature?.getParameters()[0];
  let props = parameter ? checker.getTypeOfSymbolAtLocation(parameter, declaration) : !(symbol.flags & ts.SymbolFlags.Value) ? type : undefined;
  if (!props) return result;
  // A concrete constraint is the public contract (e.g. PropertySelect's single/multiple union).
  if (props.flags & ts.TypeFlags.TypeParameter) {
    const constraint = checker.getBaseConstraintOfType(props);
    if (constraint && checker.getPropertiesOfType(constraint).length) props = constraint;
  }
  if (props.flags & (ts.TypeFlags.TypeParameter | ts.TypeFlags.Any | ts.TypeFlags.Unknown)) {
    const reason = props.flags & ts.TypeFlags.TypeParameter ? "Unresolved generic props require an app binding." : "Unknown/any props have no JSON value contract.";
    result.schema = { "x-kit-unsupported": reason };
    result.unsupported.push({ prop: "$props", reason });
    return result;
  }

  const fail = (path: string, reason: string): JSONSchema7 => {
    if (!result.unsupported.some((entry) => entry.prop === path && entry.reason === reason)) result.unsupported.push({ prop: path, reason });
    return { "x-kit-unsupported": reason };
  };
  // Agents compose from the manifest alone, so a prop's thrown errors belong in its description.
  const doc = (prop: ts.Symbol) => {
    const throws = throwsText(prop, checker);
    return [ts.displayPartsToString(prop.getDocumentationComment(checker)).trim(), throws ? `Throws: ${throws}` : ""].join(" ").trim();
  };
  const propType = (prop: ts.Symbol) => checker.getTypeOfSymbolAtLocation(prop, prop.valueDeclaration ?? prop.declarations?.[0] ?? declaration);
  const withoutUndefined = (value: ts.Type) => value.isUnion() ? value.types.filter((part) => !(part.flags & ts.TypeFlags.Undefined)) : [value];
  const isNode = (value: ts.Type) => value.aliasSymbol?.name === "ReactNode" || value.aliasSymbol?.name === "ReactElement" || value.symbol?.name === "ReactElement";

  const openPrimitive = (value: ts.Type): "string" | "number" | undefined => {
    if (!value.isIntersection()) return undefined;
    const primitive = value.types.find((part) => part.flags & (ts.TypeFlags.String | ts.TypeFlags.Number));
    if (!primitive || value.types.some((part) => part !== primitive && checker.getPropertiesOfType(part).length)) return undefined;
    return primitive.flags & ts.TypeFlags.String ? "string" : "number";
  };
  let reactNode: ts.Type | undefined;
  const nodeType = () => {
    if (reactNode) return reactNode;
    const file = program.getSourceFiles().find((file) => file.fileName.endsWith("/@types/react/index.d.ts"));
    const find = (node: ts.Node) => {
      if (ts.isTypeAliasDeclaration(node) && node.name.text === "ReactNode") reactNode = checker.getTypeAtLocation(node);
      else if (!reactNode) ts.forEachChild(node, find);
    };
    if (file) find(file);
    return reactNode;
  };
  let visited = 0;
  // Union order follows the declaration of the prop being converted, never the checker's type ids.
  let compareMembers: MemberComparator = memberComparator(checker, undefined);
  const underProp = <T,>(prop: ts.Symbol, run: () => T): T => {
    const saved = compareMembers;
    compareMembers = memberComparator(checker, sourceDeclarations(prop));
    try { return run(); } finally { compareMembers = saved; }
  };
  const byLiteral = (a: string | number, b: string | number) => compareMembers(literalKey(a), literalKey(b));
  const cache = new Map<ts.Type, JSONSchema7>();
  // Counts unions whose schema lists members in order. A conversion that emitted one anywhere inside (the
  // union itself, an array of one, an object with one) took that order from the declaring prop, so the
  // interned type is not cached: another prop may spell the same union in another order.
  let unionsSorted = 0;
  const convert = (value: ts.Type, path: string, ancestors: ts.Type[] = []): JSONSchema7 => {
    const cached = cache.get(value);
    if (cached && !ancestors.includes(value)) return structuredClone(cached);
    const diagnosticCount = result.unsupported.length;
    const sortedBefore = unionsSorted;
    const schema = convertType(value, path, ancestors);
    // Cache only complete shapes: unsupported paths must retain their own diagnostic locations.
    if (unionsSorted === sortedBefore && result.unsupported.length === diagnosticCount && !JSON.stringify(schema).includes('"x-kit-unsupported"')) cache.set(value, structuredClone(schema));
    return schema;
  };
  const convertType = (value: ts.Type, path: string, ancestors: ts.Type[]): JSONSchema7 => {
    // Count first: arguments of an optional call are skipped when there is no listener.
    visited += 1;
    onExpansion?.(path.split(/[.[]/)[0]!, visited);
    if (visited > PROP_EXPANSION_LIMIT) throw new Error(EXPANSION_LIMIT_REASON);
    if (isNode(value) || value.symbol?.name === "ReactPortal") return { "x-kit": "node" };
    if (["Ref", "RefObject", "RefCallback"].includes(value.aliasSymbol?.name ?? value.symbol?.name ?? "")) return fail(path, "React refs point to mounted objects; wire them in the app.");
    if (["Set", "Map", "ReadonlySet", "ReadonlyMap", "Iterable", "IterableIterator", "Iterator", "IteratorObject"].includes(value.symbol?.name ?? "")) return fail(path, `${value.symbol!.name} is a runtime collection; supply a JSON array or object binding.`);
    if (value.symbol?.name === "CSSProperties") return fail(path, "CSSProperties requires app styling; use the component's props; keep className for placement.");
    if (value.flags & ts.TypeFlags.TypeParameter) {
      const constraint = checker.getBaseConstraintOfType(value);
      if (constraint && (constraint.isUnion() ? constraint.types : [constraint]).every((part) => part.flags & (ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BooleanLike | ts.TypeFlags.Null))) return convert(constraint, path, ancestors);
      return fail(path, `Unresolved generic ${checker.typeToString(value)} requires an app binding.`);
    }
    if (value.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) return fail(path, `${checker.typeToString(value)} has no JSON value contract.`);
    if (ancestors.includes(value)) return fail(path, "Recursive type requires a bounded app schema.");
    if (ancestors.length >= 8) return fail(path, "Type nesting exceeds the schema extraction limit (8).");
    const next = [...ancestors, value];
    if (value.flags & ts.TypeFlags.StringLiteral) return { type: "string", const: (value as ts.StringLiteralType).value };
    if (value.flags & ts.TypeFlags.NumberLiteral) return { type: "number", const: (value as ts.NumberLiteralType).value };
    if (value.flags & ts.TypeFlags.BooleanLiteral) return { type: "boolean", const: checker.typeToString(value) === "true" };
    const openType = openPrimitive(value);
    if (openType) return { type: openType };
    if (value.isIntersection() && value.types.some((part) => part.flags & (ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BooleanLike))) return fail(path, "Intersection combining primitive and object shapes is not a JSON value contract.");
    if (value.flags & ts.TypeFlags.String) return { type: "string" };
    if (value.flags & ts.TypeFlags.Number) return { type: "number" };
    if (value.flags & ts.TypeFlags.Boolean) return { type: "boolean" };
    if (value.flags & ts.TypeFlags.Null) return { type: "null" };
    if (value.isUnion()) {
      const parts = withoutUndefined(value).sort(typeComparator(checker, compareMembers));
      if (parts.length === 1) return convert(parts[0]!, path, ancestors);
      for (const primitive of ["string", "number"] as const) {
        const broad = parts.find((part) => openPrimitive(part) === primitive);
        const flag = primitive === "string" ? ts.TypeFlags.StringLike : ts.TypeFlags.NumberLike;
        if (broad && parts.every((part) => part === broad || !!(part.flags & flag))) return { type: primitive };
      }
      if (parts.some((part) => ["RefObject", "RefCallback"].includes(part.symbol?.name ?? ""))) return fail(path, "React refs point to mounted objects; wire them in the app.");
      if (parts.every((part) => part.flags & ts.TypeFlags.BooleanLiteral)) return { type: "boolean" };
      // Every schema below lists the members in the declaring prop's order.
      unionsSorted++;
      if (parts.some(isNode)) {
        const node = nodeType();
        const others = parts.filter((part) => node ? !checker.isTypeAssignableTo(part, node) : !isNode(part) && !(part.flags & (ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BooleanLike | ts.TypeFlags.Null | ts.TypeFlags.Undefined)));
        return others.length ? { anyOf: [{ "x-kit": "node" }, ...others.map((part) => convert(part, path, next))] } : { "x-kit": "node" };
      }
      if (parts.every((part) => part.flags & ts.TypeFlags.StringLiteral)) return { type: "string", enum: parts.map((part) => (part as ts.StringLiteralType).value).sort(byLiteral) };
      if (parts.every((part) => part.flags & ts.TypeFlags.NumberLiteral)) return { type: "number", enum: parts.map((part) => (part as ts.NumberLiteralType).value).sort(byLiteral) };
      const strings = parts.filter((part) => part.flags & ts.TypeFlags.StringLiteral);
      const schemas = strings.length > 1
        ? [{ type: "string" as const, enum: strings.map((part) => (part as ts.StringLiteralType).value).sort(byLiteral) }, ...parts.filter((part) => !(part.flags & ts.TypeFlags.StringLiteral)).map((part) => convert(part, path, next))]
        : parts.map((part) => convert(part, path, next));
      const keys = Object.keys(schemas[0]?.properties ?? {});
      const discriminated = keys.some((key) => schemas.every((entry) => entry.properties?.[key]?.const !== undefined) && new Set(schemas.map((entry) => entry.properties?.[key]?.const)).size === schemas.length);
      return discriminated ? { oneOf: schemas } : { anyOf: schemas };
    }
    if (value.symbol?.name?.endsWith("Event") && value.symbol.declarations?.some((entry) => entry.getSourceFile().fileName.includes("/node_modules/"))) return fail(path, `${checker.typeToString(value)} contains browser objects; bind the event in the app.`);
    if (value.getCallSignatures().length) return fail(path, "Function/render prop requires application code; it is not a literal or binding.");
    if (checker.isArrayType(value) || checker.isTupleType(value) || value.symbol?.name === "ReadonlyArray") {
      const args = checker.getTypeArguments(value as ts.TypeReference);
      if (checker.isTupleType(value)) {
        const nodeItems = args.map((item) => convert(item, `${path}[]`, next));
        if (nodeItems.every((item) => item["x-kit"] === "node")) return { type: "array", items: { "x-kit": "node" }, minItems: args.length, maxItems: args.length };
        return fail(path, "Tuple requires positional schemas (only fixed ReactNode tuples are composable).");
      }
      return { type: "array", items: convert(args[0]!, `${path}[]`, next) };
    }
    if (value.flags & ts.TypeFlags.Object || value.isIntersection()) {
      const declarations = value.symbol?.declarations ?? [];
      if (declarations.some((entry) => ts.isClassDeclaration(entry) || (entry.getSourceFile().fileName.includes("/typescript/lib/") && ts.isInterfaceDeclaration(entry)))) return fail(path, `${checker.typeToString(value)} is a runtime object, not a JSON object.`);
      if (checker.getPropertiesOfType(value).some((prop) => prop.name.startsWith("__@"))) return fail(path, "Symbol-keyed members cannot be expressed as JSON.");
      const properties: Record<string, JSONSchema7> = {};
      const required: string[] = [];
      // Declaration order, not checker order: type ids shift when unrelated components change.
      for (const prop of sortPropsBySource(checker.getPropertiesOfType(value))) {
        const blocked = blockedPropReason(prop.name);
        if (blocked) { fail(`${path}.${prop.name}`, blocked); continue; }
        properties[prop.name] = underProp(prop, () => convert(propType(prop), `${path}.${prop.name}`, next));
        const description = doc(prop);
        if (description) properties[prop.name]!.description = description;
        if (!(prop.flags & ts.SymbolFlags.Optional)) required.push(prop.name);
      }
      const index = checker.getIndexTypeOfType(value, ts.IndexKind.String);
      if (!Object.keys(properties).length && !index) return fail(path, `${checker.typeToString(value)} has no expressible JSON fields.`);
      return { type: "object", properties, ...(required.length ? { required } : {}), additionalProperties: index ? convert(index, `${path}.*`, next) : false };
    }
    return fail(path, `${checker.typeToString(value)} is not a supported JSON type.`);
  };

  const defaults = new Map<string, unknown>();
  const eventPayload = (callable: ts.Signature, name: string): JSONSchema7 => {
    const params = callable.getParameters();
    return params.length === 1 ? underProp(params[0]!, () => convert(propType(params[0]!), `${name}.payload`)) : {
      type: "object", properties: Object.fromEntries(params.map((entry) => [entry.name, underProp(entry, () => convert(propType(entry), `${name}.${entry.name}`))])),
      ...(params.length ? { required: params.filter((entry) => !(entry.flags & ts.SymbolFlags.Optional)).map((entry) => entry.name) } : {}), additionalProperties: false,
    };
  };
  const fn = signature?.declaration;
  const param = fn?.parameters[0];
  if (param && ts.isObjectBindingPattern(param.name)) {
    for (const binding of param.name.elements) {
      if (!binding.initializer) continue;
      const literal = literalValue(binding.initializer);
      if (literal.ok) defaults.set((binding.propertyName ?? binding.name).getText(), literal.value);
    }
  }
  const required: string[] = [];
  // Branches of a props union follow the parameter's declaration, like any other union.
  const propsParts = props.isUnion() ? [...props.types].sort(typeComparator(checker, memberComparator(checker, parameter?.valueDeclaration))) : [props];
  const allProps = new Map<string, ts.Symbol>();
  for (const part of propsParts) {
    for (const prop of checker.getPropertiesOfType(part)) if (!allProps.has(prop.name)) allProps.set(prop.name, prop);
  }
  // Re-key in declaration order: checker order follows type ids and shifts when other components change.
  const declared = sortPropsBySource(allProps.values());
  allProps.clear();
  for (const prop of declared) allProps.set(prop.name, prop);
  const own = (prop: ts.Symbol) => prop.declarations?.some((entry) => !entry.getSourceFile().fileName.includes("/node_modules/")) ?? false;
  const curated = new Set([
    "id", "className", "children", "href", "target", "rel", "name", "value", "defaultValue", "form", "type",
    "disabled", "isDisabled", "required", "isRequired", "readOnly", "isReadOnly", "checked", "defaultChecked", "isSelected", "isIndeterminate",
    "selectedKey", "defaultSelectedKey", "selectedKeys", "defaultSelectedKeys", "selectionMode", "isOpen", "defaultOpen",
    // React Aria value events are portable action bindings, unlike DOM event objects.
    "onSelectionChange", "onOpenChange", "onExpandedChange", "onSortChange", "onValueChange",
  ]);
  // React declares these on all HTMLAttributes, but native buttons do not use input defaults.
  const buttonLike = [...allProps.values()].some((prop) => prop.declarations?.some((entry) => ts.isInterfaceDeclaration(entry.parent) && entry.parent.name.text === "ButtonHTMLAttributes"));
  if (buttonLike) { curated.delete("defaultValue"); curated.delete("defaultChecked"); }
  const nativeInput = [...allProps.values()].some((prop) => prop.declarations?.some((entry) => ts.isInterfaceDeclaration(entry.parent) && ["InputHTMLAttributes", "TextareaHTMLAttributes", "SelectHTMLAttributes"].includes(entry.parent.name.text)));
  const meaningfulInherited = (prop: ts.Symbol) => curated.has(prop.name) && (nativeInput || !["defaultValue", "defaultChecked", "rel"].includes(prop.name) || !prop.declarations?.some((entry) => ts.isInterfaceDeclaration(entry.parent) && entry.parent.name.text === "HTMLAttributes"));
  const selected = new Set([...allProps.values()].filter((prop) => (own(prop) || defaults.has(prop.name) || meaningfulInherited(prop)) && !prop.name.startsWith("aria-")).map((prop) => prop.name));
  const inherited = [...allProps.values()].filter((prop) => !own(prop) && !selected.has(prop.name));
  if (inherited.length) {
    const origins = [...new Set(inherited.flatMap((prop) => (prop.declarations ?? []).flatMap((entry) => {
      let parent = entry.parent;
      while (parent && !ts.isInterfaceDeclaration(parent) && !ts.isTypeAliasDeclaration(parent)) parent = parent.parent;
      return parent?.name ? [parent.name.text] : [];
    })))];
    const specific = origins.filter((name) => !["HTMLAttributes", "DOMAttributes", "AriaAttributes", "DOMProps", "AriaLabelingProps", "StyleProps", "RefAttributes", "Attributes"].includes(name));
    result.inherits = { from: (specific.length ? specific : origins).join(" | ") || "standard attributes", count: inherited.length, note: "standard attributes are accepted but not listed" };
    result.unsupported.push({ prop: "$inherits", reason: "Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract." });
  }
  const ariaGroups = new Map<string, { names: string[]; schema: JSONSchema7 }>();
  for (const prop of allProps.values()) {
    if (!prop.name.startsWith("aria-")) continue;
    result.aria = true;
    result.schema["x-kit-aria"] = true;
    // Only Kit-specific aria contracts need a schema override (e.g. a required label).
    if (!own(prop)) continue;
    visited = 0;
    const schema = underProp(prop, () => convert(propType(prop), prop.name));
    const key = JSON.stringify(schema);
    const group = ariaGroups.get(key) ?? { names: [], schema };
    group.names.push(prop.name.slice(5));
    ariaGroups.set(key, group);
  }
  if (ariaGroups.size) {
    result.schema.patternProperties = Object.fromEntries([...ariaGroups.values()].map(({ names, schema }) => [`^aria-(${names.join("|")})$`, schema]));
  }
  for (const prop of allProps.values()) {
    visited = 0;
    if (!selected.has(prop.name)) continue;
    if (propNames && !propNames.has(prop.name)) continue;
    const blockedAtEntry = blockedPropReason(prop.name);
    if (blockedAtEntry && !/^on[A-Z]/.test(prop.name)) { fail(prop.name, blockedAtEntry); continue; }
    const value = propType(prop);
    const parts = withoutUndefined(value);
    const callable = parts.length === 1 ? parts[0]!.getCallSignatures()[0] : undefined;
    let schema: JSONSchema7;
    const unsupportedStart = result.unsupported.length;
    try {
      if (/^on[A-Z]/.test(prop.name) && callable) {
        const payload = eventPayload(callable, prop.name);
        result.events.push({ name: prop.name, payload });
        schema = { "x-kit": "event" };
      } else if (symbol.name === "KitProvider" && prop.name === "messages") {
        // The runtime catalog also accepts formatter functions. The portable
        // manifest deliberately exposes only literal string translations.
        schema = { type: "object", additionalProperties: { type: "string" } };
      } else {
        schema = underProp(prop, () => convert(value, prop.name));
        const nodeSlot = (entry: JSONSchema7): boolean => entry["x-kit"] === "node" || !!(entry.items && nodeSlot(entry.items)) || !!entry.anyOf?.some(nodeSlot) || !!entry.oneOf?.some(nodeSlot);
        if (nodeSlot(schema)) result.slots.push(prop.name);
      }
    } catch (error) {
      result.unsupported.splice(unsupportedStart);
      schema = fail(prop.name, error instanceof Error ? error.message : "Type expansion failed; supply an app schema.");
      if (/^on[A-Z]/.test(prop.name) && callable) {
        result.events.push({ name: prop.name, payload: schema });
        schema = { "x-kit": "event" };
      }
    }
    const description = prop.name === "className" ? classNameDescription(doc(prop), own(prop)) : own(prop) || defaults.has(prop.name) ? doc(prop) : "";
    if (description) schema.description = description;
    if (defaults.has(prop.name)) schema.default = defaults.get(prop.name);
    const defaultTag = prop.getJsDocTags(checker).find((tag) => tag.name === "default");
    if (defaultTag) {
      const text = ts.displayPartsToString(defaultTag.text);
      const parsed = ts.createSourceFile("default.ts", `(${text})`, ts.ScriptTarget.Latest);
      const statement = parsed.statements[0];
      if (statement && ts.isExpressionStatement(statement)) {
        const literal = literalValue(statement.expression);
        if (literal.ok) schema.default = literal.value;
      }
    }
    const blocked = blockedPropReason(prop.name);
    if (blocked) { fail(prop.name, blocked); continue; }
    result.schema.properties![prop.name] = schema;
    if (!(prop.flags & ts.SymbolFlags.Optional)) required.push(prop.name);
  }
  if (props.isUnion()) {
    for (const event of result.events) {
      const payloads = propsParts.flatMap((part) => {
        const prop = checker.getPropertyOfType(part, event.name);
        const signature = prop && withoutUndefined(propType(prop))[0]?.getCallSignatures()[0];
        if (!signature) return [];
        visited = 0;
        try { return [eventPayload(signature, event.name)]; }
        catch { return [fail(`${event.name}.payload`, EXPANSION_LIMIT_REASON)]; }
      });
      const unique = [...new Map(payloads.map((schema) => [JSON.stringify(schema), schema])).values()];
      if (unique.length > 1) event.payload = { anyOf: unique };
    }
    const branches = propsParts.map((part) => {
      const properties: Record<string, JSONSchema7> = {};
      const branchRequired: string[] = [];
      for (const prop of sortPropsBySource(checker.getPropertiesOfType(part))) {
        if (!selected.has(prop.name) || (propNames && !propNames.has(prop.name)) || blockedPropReason(prop.name)) continue;
        const first = allProps.get(prop.name)!;
        if (prop === first || /^on[A-Z]/.test(prop.name)) properties[prop.name] = result.schema.properties![prop.name]!;
        else {
          visited = 0;
          try { properties[prop.name] = underProp(prop, () => convert(propType(prop), prop.name)); }
          catch { properties[prop.name] = fail(prop.name, EXPANSION_LIMIT_REASON); }
          const description = prop.name === "className" ? classNameDescription(doc(prop), own(prop)) : own(prop) || defaults.has(prop.name) ? doc(prop) : "";
          if (description) properties[prop.name]!.description = description;
          if (defaults.has(prop.name)) properties[prop.name]!.default = defaults.get(prop.name);
        }
        if (!(prop.flags & ts.SymbolFlags.Optional)) branchRequired.push(prop.name);
      }
      for (const prop of sortPropsBySource(checker.getPropertiesOfType(part))) if (prop.name.startsWith("aria-") && !(prop.flags & ts.SymbolFlags.Optional)) branchRequired.push(prop.name);
      return { type: "object" as const, properties, ...(result.aria ? { "x-kit-aria": true as const } : {}), ...(result.schema.patternProperties ? { patternProperties: result.schema.patternProperties } : {}), ...(branchRequired.length ? { required: branchRequired } : {}), additionalProperties: false };
    });
    const commonRequired = required.filter((key) => branches.every((branch) => branch.required?.includes(key)));
    if (commonRequired.length) result.schema.required = commonRequired;
    for (const key of allProps.keys()) {
      const schemas = branches.flatMap((branch) => branch.properties[key] ? [branch.properties[key]!] : []);
      const unique = [...new Map(schemas.map((schema) => [JSON.stringify(schema), schema])).values()];
      if (unique.length > 1) result.schema.properties![key] = { anyOf: unique };
    }
    // Common fields are validated once by the outer schema, not repeated in every alternative.
    result.schema.anyOf = branches.map((branch) => ({ ...branch, properties: Object.fromEntries(Object.entries(branch.properties).filter(([key, schema]) => branches.some((other) => JSON.stringify(other.properties[key]) !== JSON.stringify(schema)))), additionalProperties: true }));
  } else {
    for (const prop of allProps.values()) if (prop.name.startsWith("aria-") && !(prop.flags & ts.SymbolFlags.Optional)) required.push(prop.name);
    if (required.length) result.schema.required = required;
  }
  return result;
}
