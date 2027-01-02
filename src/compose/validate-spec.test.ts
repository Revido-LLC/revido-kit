import { describe, expect, it } from "vitest";
import { manifest } from "../manifest";
import type { Candidate, KitManifest } from "../manifest/types";
import { validateSpec, specFromCandidate } from "./validate-spec";
import type { PageSpec } from "./types";

function page(elements: PageSpec["elements"] = { root: { type: "Card", props: {}, children: ["label"] }, label: { type: "Badge", props: { children: "Ready" } } }): PageSpec {
  return { kitVersion: manifest.kitVersion, schemaVersion: 1, root: "root", elements };
}
function codes(spec: unknown, limits?: { maxDepth?: number; maxElements?: number; maxBytes?: number }) {
  const result = validateSpec(manifest, spec, { limits });
  expect(result.ok).toBe(false);
  return result.ok ? [] : result.errors.map((error) => error.code);
}

describe("validateSpec", () => {
  it("accepts a versioned component graph with a named slot and read-only bindings", () => {
    expect(validateSpec(manifest, page())).toEqual({ ok: true });
    expect(validateSpec(manifest, page({ root: { type: "PageHeader", props: { title: { $data: "record.name" } }, slots: { accessory: "badge" } }, badge: { type: "Badge", props: { children: { $state: "label" } } } }))).toEqual({ ok: true });
    expect(validateSpec(manifest, page({ root: { type: "Badge", props: { children: { $data: "records[0].name" } } } }))).toEqual({ ok: true });
  });
  it("returns model-readable errors for newer Kit and schema versions", () => {
    const result = validateSpec(manifest, { ...page(), kitVersion: "999.0.0", schemaVersion: 999 });
    expect(result).toMatchObject({ ok: false, errors: [expect.objectContaining({ code: "kit_version", expected: manifest.kitVersion, message: expect.stringMatching(/upgrade/i) }), expect.objectContaining({ code: "schema_version", expected: "1", message: expect.stringMatching(/upgrade/i) })] });
  });
  it("rejects missing versions and malformed element maps without throwing", () => {
    for (const input of [null, [], {}, { root: "a", elements: [] }, { ...page(), elements: { root: null } }]) expect(() => validateSpec(manifest, input)).not.toThrow();
    expect(codes({ root: "root", elements: page().elements })).toContain("kit_version");
    expect(codes({ ...page(), root: "missing" })).toContain("missing_element");
  });
  it("rejects unknown components, props, invalid enum and required data", () => {
    expect(codes(page({ root: { type: "script", props: {} } }))).toContain("unknown_component");
    expect(codes(page({ root: { type: "Button", props: { variant: "destructive" } } }))).toContain("invalid_prop");
    expect(codes(page({ root: { type: "Button", props: { imaginary: "value" } } }))).toContain("unknown_prop");
    expect(codes(page({ root: { type: "DataTable", props: {} } }))).toContain("required");
    expect(codes(page({ root: { type: "Button", props: { "aria-pressed": "maybe" } } }))).toContain("invalid_prop");
  });
  it("enforces whole-prop union branches and graph slot cardinality from JSON Schema", () => {
    const custom: KitManifest = { ...manifest, components: [{ ...manifest.components.find((entry) => entry.name === "Card")!, name: "Choice", props: { type: "object", properties: { mode: { enum: ["one", "many"] }, value: { anyOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] } }, anyOf: [{ properties: { mode: { const: "one" }, value: { type: "string" } }, required: ["mode", "value"] }, { properties: { mode: { const: "many" }, value: { type: "array", items: { type: "string" } } }, required: ["mode", "value"] }], additionalProperties: false } }] };
    expect(validateSpec(custom, page({ root: { type: "Choice", props: { mode: "one", value: ["wrong"] } } }))).toMatchObject({ ok: false, errors: expect.arrayContaining([expect.objectContaining({ code: "invalid_prop" })]) });
    const pairManifest: KitManifest = { ...manifest, components: [...manifest.components, { ...manifest.components.find((entry) => entry.name === "Card")!, name: "Pair", props: { type: "object", properties: { children: { type: "array", items: { "x-kit": "node" }, minItems: 2, maxItems: 2 } }, required: ["children"] }, slots: ["children"] }] };
    expect(validateSpec(pairManifest, page({ root: { type: "Pair", props: {}, children: ["one"] }, one: { type: "Badge", props: {} } }))).toMatchObject({ ok: false, errors: expect.arrayContaining([expect.objectContaining({ code: "invalid_prop" })]) });
  });
  it("rejects every DOM escape hatch even when an app schema permits it", () => {
    const permissive: KitManifest = { ...manifest, components: [{ ...manifest.components.find((entry) => entry.name === "Button")!, props: { type: "object", additionalProperties: true } }] };
    for (const name of ["dangerouslySetInnerHTML", "ref", "key", "suppressHydrationWarning", "suppressContentEditableWarning", "is", "nonce", "onPress", "OnClick"]) {
      const result = validateSpec(permissive, page({ root: { type: "Button", props: { [name]: "escape" } } }));
      expect(result, name).toMatchObject({ ok: false, errors: expect.arrayContaining([expect.objectContaining({ code: "blocked_prop" })]) });
    }
  });
  it("rejects DOM escape hatch slot names even in a permissive app manifest", () => {
    for (const name of ["nonce", "ref", "key", "is", "dangerouslySetInnerHTML", "onPress", "suppressHydrationWarning"]) {
      const custom: KitManifest = { ...manifest, components: [{ ...manifest.components.find((entry) => entry.name === "Card")!, slots: [name], props: { type: "object", properties: { [name]: { "x-kit": "node" } } } }, manifest.components.find((entry) => entry.name === "Badge")!] };
      expect(validateSpec(custom, page({ root: { type: "Card", props: {}, slots: { [name]: "label" } }, label: { type: "Badge", props: { children: "Known" } } })), name).toMatchObject({ ok: false, errors: expect.arrayContaining([expect.objectContaining({ code: "blocked_prop" })]) });
    }
  });
  it("preserves the component schema root when validating local property references", () => {
    const custom: KitManifest = { ...manifest, components: [{ ...manifest.components.find((entry) => entry.name === "Card")!, props: { type: "object", properties: { name: { type: "string" }, alias: { $ref: "#/properties/name" } }, required: ["name", "alias"], additionalProperties: false } }] };
    expect(validateSpec(custom, page({ root: { type: "Card", props: { name: "Known", alias: "Also known" } } }))).toEqual({ ok: true });
    expect(validateSpec(custom, page({ root: { type: "Card", props: { name: "Known", alias: 42 } } }))).toMatchObject({ ok: false });
  });
  it("accepts declared pattern props and root union/ref extension schemas", () => {
    const card = manifest.components.find((entry) => entry.name === "Card")!;
    const base: KitManifest = { ...manifest, components: [{ ...card, props: { type: "object", patternProperties: { "^item-": { type: "string" } }, additionalProperties: false } }] };
    expect(validateSpec(base, page({ root: { type: "Card", props: { "item-title": "Title" } } }))).toEqual({ ok: true });
    expect(validateSpec(base, page({ root: { type: "Card", props: { "item-title": 42 } } }))).toMatchObject({ ok: false });
    const union: KitManifest = { ...manifest, components: [{ ...card, props: { oneOf: [{ type: "object", properties: { mode: { const: "text" }, text: { type: "string" } }, required: ["mode", "text"], additionalProperties: false }, { type: "object", properties: { mode: { const: "number" }, value: { type: "number" } }, required: ["mode", "value"], additionalProperties: false }] } }] };
    expect(validateSpec(union, page({ root: { type: "Card", props: { mode: "text", text: "Known" } } }))).toEqual({ ok: true });
    expect(validateSpec(union, page({ root: { type: "Card", props: { mode: "text", value: 1 } } }))).toMatchObject({ ok: false });
    const referenced: KitManifest = { ...manifest, components: [{ ...card, props: { definitions: { props: { type: "object", properties: { text: { type: "string" } }, required: ["text"], additionalProperties: false } }, $ref: "#/definitions/props" } }] };
    expect(validateSpec(referenced, page({ root: { type: "Card", props: { text: "Known" } } }))).toEqual({ ok: true });
  });
  it("rejects invalid slots, leaf children, cycles, duplicate parents and orphans", () => {
    expect(codes(page({ root: { type: "Badge", props: {}, slots: { imaginary: "child" } }, child: { type: "Badge", props: {} } }))).toContain("slot");
    expect(codes(page({ root: { type: "MenuSeparator", props: {}, children: ["child"] }, child: { type: "Badge", props: {} } }))).toContain("children_on_leaf");
    expect(codes(page({ root: { type: "Card", props: {}, children: ["root"] } }))).toContain("cycle");
    expect(codes(page({ root: { type: "Card", props: {}, children: ["a", "a"] }, a: { type: "Badge", props: {} } }))).toContain("multiple_parents");
    expect(codes(page({ root: { type: "Card", props: {} }, orphan: { type: "Badge", props: {} } }))).toContain("orphan");
    expect(codes(page({ root: { type: "Card", props: { children: "Literal" }, children: ["child"] }, child: { type: "Badge", props: {} } }))).toContain("slot_conflict");
  });
  it("bounds graph and serialized size, JSON cycles and accessor properties", () => {
    expect(codes(page(), { maxElements: 1 })).toContain("size_limit");
    expect(codes(page(), { maxDepth: 1 })).toContain("depth_limit");
    expect(codes(page(), { maxBytes: 10 })).toContain("size_limit");
    const cyclic: Record<string, unknown> = {}; cyclic.loop = cyclic;
    expect(codes(cyclic)).toContain("json");
    let getterCalls = 0;
    const getter = Object.defineProperty({}, "root", { enumerable: true, get() { getterCalls++; return "root"; } });
    expect(codes(getter)).toContain("json"); expect(getterCalls).toBe(0);
    const hook = Object.defineProperty(page(), "toJSON", { get() { getterCalls++; throw new Error("executed"); } });
    expect(() => validateSpec(manifest, hook)).not.toThrow();
    expect(codes(hook)).toContain("json"); expect(getterCalls).toBe(0);
  });
  it("rejects expression/prototype bindings and unknown or malformed event actions", () => {
    for (const binding of [{ $data: "__proto__.polluted" }, { $data: "record.name()" }, { $data: "name", extra: "no" }, { $state: 3 }]) expect(codes(page({ root: { type: "Badge", props: { children: binding } } }))).toContain("binding");
    const command = { action: "tabs.select", args: { key: "second" }, target: { view: "tabs", instance: "demo" } };
    expect(validateSpec(manifest, page({ root: { type: "Tabs", props: {}, on: { onSelectionChange: command }, children: ["label"] }, label: { type: "Badge", props: {} } }))).toEqual({ ok: true });
    expect(validateSpec(manifest, page({ root: { type: "Button", props: { children: "Switch tab" }, on: { onPress: command } } }))).toEqual({ ok: true });
    expect(codes(page({ root: { type: "Tabs", props: {}, on: { onSelectionChange: { ...command, action: "exec" } } } }))).toContain("unknown_action");
    expect(codes(page({ root: { type: "Tabs", props: {}, on: { onSelectionChange: { ...command, args: {} } } } }))).toContain("invalid_action");
    expect(codes(page({ root: { type: "Badge", props: {}, on: { onClick: command } } }))).toContain("unknown_event");
  });
  it("identifies the exact owning element independently of its dotted path", () => {
    const spec = page({ root: { type: "Card", props: {}, children: ["a", "a.on.onClick"] }, a: { type: "Button", props: { children: "Invalid source" }, on: { onClick: { action: "tabs.select", args: { key: "other" }, target: { view: "tabs" } } } }, "a.on.onClick": { type: "Badge", props: { children: "Valid sibling" } } });
    const result = validateSpec(manifest, spec);
    expect(result).toMatchObject({ ok: false, errors: expect.arrayContaining([expect.objectContaining({ path: "elements.a.on.onClick", code: "unknown_event", elementId: "a" })]) });
    if (!result.ok) expect(result.errors.filter((error) => error.elementId === "a.on.onClick")).toEqual([]);
  });
  it("refuses a part that cannot work, like the types and the lint rule do", () => {
    const missing = (elements: Parameters<typeof page>[0]) => {
      const result = validateSpec(manifest, page(elements));
      return result.ok ? [] : result.errors.filter(({ code }) => code === "incomplete").map(({ path }) => path);
    };
    const press = { action: "tabs.select", args: { key: "a" }, target: { view: "tabs" } };
    expect(missing({ root: { type: "TextField", props: { placeholder: "Search" } } })).toEqual(["elements.root.props.label"]);
    expect(missing({ root: { type: "TextField", props: { label: "Name" } } })).toEqual([]);
    expect(missing({ root: { type: "Checkbox", props: {} } })).toEqual(["elements.root.props.children"]);
    expect(missing({ root: { type: "Switch", props: { children: "Send", isSelected: true } } })).toEqual(["elements.root.props.isSelected"]);
    expect(missing({ root: { type: "Switch", props: { children: "Send", isSelected: true }, on: { onChange: press } } })).toEqual([]);
    expect(missing({ root: { type: "TextField", props: { label: "Name", errorMessage: "Enter a name." } } })).toEqual(["elements.root.props.isInvalid"]);
    expect(missing({ root: { type: "Button", props: { children: "Save", disabledReason: "Not yet" } } })).toEqual(["elements.root.props.disabled"]);
    expect(missing({ root: { type: "Button", props: { size: "icon" } } })).toEqual(["elements.root.props.aria-label"]);
    expect(missing({ root: { type: "Button", props: { size: "icon", "aria-label": "Delete" } } })).toEqual([]);
    const table = { "aria-label": "People", columns: [{ accessorKey: "name", header: "Name" }] };
    expect(missing({ root: { type: "DataTable", props: { ...table, data: { $data: "people" } } } })).toEqual(["elements.root.props.emptyState"]);
    expect(missing({ root: { type: "DataTable", props: { ...table, data: [{ name: "Anna" }] } } })).toEqual([]);
  });
  it("waits for what is still to come below a dialog", () => {
    const dialog = { root: { type: "Dialog", props: {}, children: ["header"] }, header: { type: "DialogHeader", props: {}, children: ["title"] } };
    const codesOf = (elements: Parameters<typeof page>[0]) => {
      const result = validateSpec(manifest, page(elements));
      return result.ok ? [] : result.errors.map(({ code }) => code);
    };
    expect(codesOf(dialog)).not.toContain("incomplete");
    expect(codesOf({ ...dialog, title: { type: "DialogTitle", props: { children: "Edit" } } })).not.toContain("incomplete");
    expect(codesOf({ ...dialog, title: { type: "Badge", props: { children: "Edit" } } })).toContain("incomplete");
  });
  it("validates all published composable candidates without a readiness exception", () => {
    const failures: { candidate: string; errors: unknown }[] = [];
    for (const component of manifest.components) for (const candidate of component.candidates.filter((item) => !item.unsupported)) {
      const result = validateSpec(manifest, specFromCandidate(manifest, candidate));
      if (!result.ok) failures.push({ candidate: candidate.id, errors: result.errors });
    }
    expect(failures).toEqual([]);
  });
});

describe("specFromCandidate", () => {
  it("preserves candidate named slots and interactive event envelopes", () => {
    const candidate: Candidate = { id: "interactive", description: "App-supplied event", element: { type: "PageHeader", props: { title: "Known title" }, slots: { accessory: { type: "Button", props: { children: "Open" }, on: { onPress: { action: "recordDrawer.open", args: {}, target: { view: "drawer" } } } } } } };
    const spec = specFromCandidate(manifest, candidate);
    expect(spec.elements[spec.root]!.slots).toHaveProperty("accessory");
    const accessory = candidate.element.slots!.accessory!;
    expect(Object.values(spec.elements).find((element) => element.type === "Button")!.on).toEqual(Array.isArray(accessory) ? {} : accessory.on);
  });
  it("preserves literal copy and flattens the candidate tree without mutating it", () => {
    const candidate: Candidate = { id: "card/test", description: "Known copy", element: { type: "Card", props: {}, children: [{ type: "Badge", props: { children: "Approved copy" } }] } };
    const before = JSON.stringify(candidate);
    const spec = specFromCandidate(manifest, candidate);
    expect(spec.elements[spec.elements[spec.root]!.children![0]!]!.props.children).toBe("Approved copy");
    expect(JSON.stringify(candidate)).toBe(before);
    expect(validateSpec(manifest, spec)).toEqual({ ok: true });
  });
});
