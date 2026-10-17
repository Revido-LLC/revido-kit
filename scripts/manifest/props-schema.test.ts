import { resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { propsToJsonSchema, throwsText } from "./props-schema";

const path = resolve(__dirname, "__fixtures__/components.tsx");
const program = ts.createProgram([path], { strict: true, jsx: ts.JsxEmit.ReactJSX, skipLibCheck: true });
function fixture(name: string) {
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(path)!;
  const symbol = checker.getExportsOfModule(checker.getSymbolAtLocation(source)!).find((entry) => entry.name === name)!;
  return propsToJsonSchema(program, symbol);
}

describe("propsToJsonSchema", () => {
  it("enforces the expansion limit without an onExpansion listener", () => {
    // A normal build passes no listener; the step counter must still advance.
    const result = fixture("ExpansionLimit");
    expect(result.unsupported).toEqual([{ prop: "wide", reason: expect.stringMatching(/exceeds the per-prop extraction limit/) }]);
    expect(result.schema.properties!.wide).toMatchObject({ "x-kit-unsupported": expect.stringMatching(/extraction limit/) });
  });
  it("keeps inherited React Aria value events and tuple node children composable", () => {
    const tabs = fixture("InheritedAriaTabs");
    expect(tabs.events.map((event) => event.name)).toContain("onSelectionChange");
    expect(tabs.schema.properties).not.toHaveProperty("onSelectionChange");
    const submenu = fixture("TupleChildren");
    expect(submenu.slots).toContain("children");
  });
  it("retains unsupported paths when a nested contract appears more than once", () => {
    expect(fixture("RepeatedAction").unsupported.map((entry) => entry.prop)).toEqual(["primary.onPress", "leading.onPress"]);
  });
  it("lists the Kit contract and curated inherited props without expanding DOM handlers", () => {
    const result = fixture("InheritedButton");
    expect(Object.keys(result.schema.properties!)).toEqual(expect.arrayContaining(["variant", "loading", "id", "className", "disabled", "children", "name", "value", "form"]));
    expect(Object.keys(result.schema.properties!).length).toBeLessThan(15);
    for (const name of ["accessKey", "contentEditable", "contextMenu", "formEncType", "aria-label", "onClick"]) expect(result.schema.properties).not.toHaveProperty(name);
    expect(result).toMatchObject({ aria: true, inherits: { from: "ButtonHTMLAttributes", count: expect.any(Number), note: "standard attributes are accepted but not listed" } });
    expect(result.inherits!.count).toBeGreaterThan(100);
    expect(result.events.map((entry) => entry.name)).toEqual(["onPress"]);
    expect(result.unsupported.map((entry) => entry.prop)).toEqual(["$inherits", "onPress"]);
  });

  it("emits nested object properties and event payloads in source declaration order", () => {
    const result = fixture("NestedOrder");
    const item = result.schema.properties!.item as { properties: Record<string, unknown>; required: string[] };
    expect(Object.keys(item.properties)).toEqual(["first", "second", "third"]);
    expect(item.required).toEqual(["first", "second", "third"]);
    const payload = result.events[0]!.payload as { properties: Record<string, unknown> };
    expect(Object.keys(payload.properties)).toEqual(["first", "second", "third"]);
  });

  it("lists each union branch's props and required aria props in source declaration order", () => {
    const picked = fixture("BranchOrder").schema.anyOf!.find((branch) => branch.properties?.mode?.const === "picked")!;
    expect(picked.required).toEqual(["branchFirst", "branchSecond", "branchThird", "mode", "aria-first", "aria-second", "aria-third"]);
  });

  it("does not reuse a converted union across props that spell it in different orders", () => {
    const { properties } = fixture("SharedUnion").schema;
    expect(properties?.forward).toEqual({ type: "string", enum: ["cacheX", "cacheY"] });
    expect(properties?.backward).toEqual({ type: "string", enum: ["cacheY", "cacheX"] });
  });

  it("does not reuse a converted array of a union across props that spell the union in different orders", () => {
    const { properties } = fixture("SharedArrayUnion").schema;
    expect(properties?.forward).toEqual({ type: "array", items: { type: "string", enum: ["arrX", "arrY"] } });
    expect(properties?.backward).toEqual({ type: "array", items: { type: "string", enum: ["arrY", "arrX"] } });
  });

  it("orders the instantiated members of a generic alias as the alias spells them", () => {
    const icon = fixture("GenericAliasOrder").schema.properties?.icon;
    expect(icon?.anyOf?.map((entry) => entry.type ?? entry["x-kit-unsupported"])).toEqual(["object", "Function/render prop requires application code; it is not a literal or binding."]);
  });

  it("appends @throws notes to the prop description, a bare tag as yes", () => {
    const { properties } = fixture("ThrowsNotes").schema;
    expect(properties?.zone?.description).toBe("IANA zone. Throws: RangeError for an unknown zone. TypeError for a number.");
    expect(properties?.strict?.description).toBe("Rejects bad input. Throws: yes");
  });

  it("reads @throws notes like other tags: joined without a stray \".;\", and yes when a tag has no text", () => {
    const checker = program.getTypeChecker();
    const source = program.getSourceFile(path)!;
    const component = checker.getExportsOfModule(checker.getSymbolAtLocation(source)!).find((entry) => entry.name === "ThrowsNotes")!;
    const props = checker.getTypeOfSymbol(component).getCallSignatures()[0]!.getParameters()[0]!;
    const prop = (name: string) => checker.getPropertyOfType(checker.getTypeOfSymbol(props), name)!;
    // A note that ends a sentence is followed by a space; a bare clause by "; ".
    expect(throwsText(prop("zone"), checker)).toBe("RangeError for an unknown zone. TypeError for a number.");
    expect(throwsText(prop("range"), checker)).toBe("RangeError when start is after end; TypeError for a string");
    expect(throwsText(prop("strict"), checker)).toBe("yes");
  });

  it("lists cva variants in config order", () => {
    expect(fixture("CvaVariants").schema.properties?.tone).toEqual({ anyOf: [{ type: "string", enum: ["warm", "cold", "neutral"] }, { type: "null" }] });
  });

  it("orders non-literal union members and number literals as the declaration spells them", () => {
    const { properties } = fixture("MixedOrder").schema;
    expect(properties?.value?.anyOf?.map((entry) => entry.type)).toEqual(["array", "object", "string"]);
    expect(properties?.size).toEqual({ type: "number", enum: [3, 1, 2] });
  });

  it("extracts a concrete generic constraint without inventing a schema for unconstrained generics", () => {
    expect(fixture("ConstrainedProps").schema).toMatchObject({ properties: { value: { type: "string" }, label: { type: "string" } }, required: ["value"] });
    expect(fixture("GenericProps").schema["x-kit-unsupported"]).toMatch(/generic/i);
  });

  it("keeps constrained literal unions and both single/multiple event payloads", () => {
    expect(fixture("PrimitiveGeneric").schema.properties?.value).toEqual({ type: "string", enum: ["one", "two"] });
    expect(fixture("Selection").events).toEqual([{ name: "onChange", payload: { anyOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] } }]);
  });
  it("extracts enums, required props, descriptions and literal destructuring defaults", () => {
    const { schema } = fixture("Fixture");
    expect(schema.properties?.tone).toEqual({ type: "string", enum: ["primary", "danger"], description: "Visual intent.", default: "primary" });
    expect(schema.properties?.count).toEqual({ type: "number", default: 2 });
    expect(schema.properties?.enabled).toEqual({ type: "boolean" });
    expect(schema.required).toEqual(["count"]);
  });

  it("preserves node slots and separates event payloads from props", () => {
    const result = fixture("Fixture");
    expect(result.schema.properties?.children).toEqual({ "x-kit": "node" });
    expect(result.slots).toEqual(["children", "content"]);
    expect(result.events).toEqual([{ name: "onChange", payload: { type: "object", properties: { id: { type: "string" }, selected: { type: "boolean" } }, required: ["id", "selected"], additionalProperties: false } }]);
    expect(result.schema.properties?.onChange).toBeUndefined();
    expect(result.unsupported.find((entry) => entry.prop === "onChange")?.reason).toMatch(/events/);
  });

  it("keeps DOM escape hatches out of settable props", () => {
    const result = fixture("EscapeHatches");
    for (const prop of ["dangerouslySetInnerHTML", "ref", "key", "nonce", "is", "suppressHydrationWarning", "suppressContentEditableWarning", "onClick"]) {
      expect(result.schema.properties?.[prop], prop).toBeUndefined();
      expect(result.schema.required ?? [], prop).not.toContain(prop);
      expect(result.unsupported.find((entry) => entry.prop === prop)?.reason, prop).toBeTruthy();
    }
    expect(result.events.map((entry) => entry.name)).toContain("onClick");
  });

  it("does not hide structured data in a ReactNode union", () => {
    expect(fixture("Fixture").schema.properties?.content).toEqual({ anyOf: [
      { "x-kit": "node" },
      { type: "object", properties: { message: { type: "string" } }, required: ["message"], additionalProperties: false },
    ] });
  });

  it("retains every prop from component prop unions", () => {
    const schema = fixture("Union").schema;
    expect(Object.keys(schema.properties!)).toEqual(expect.arrayContaining(["href", "disabled", "variant"]));
    expect(schema.required ?? []).toEqual([]);
    expect(schema.anyOf?.map((branch) => branch.required ?? [])).toEqual([["href"], []]);
  });

  it("expresses open string unions without enumerating JavaScript String methods", () => {
    const result = fixture("Fixture");
    expect(result.schema.properties?.autocomplete).toEqual({ type: "string" });
    expect(result.unsupported.filter((entry) => entry.prop.startsWith("autocomplete"))).toEqual([]);
  });

  it("recurses into arrays and discriminated object unions", () => {
    const leading = fixture("Fixture").schema.properties?.options?.items?.properties?.leading;
    expect(leading?.oneOf?.map((entry) => entry.properties?.kind?.const)).toEqual(["color", "avatar"]);
    expect(leading?.oneOf?.[1]?.required).toEqual(["kind", "name"]);
  });

  it("reports render props, unknown types and generics with explicit schema reasons", () => {
    const result = fixture("Fixture");
    for (const prop of ["render", "mystery"]) {
      expect(result.unsupported.find((entry) => entry.prop === prop)?.reason).toBeTruthy();
      expect(result.schema.properties?.[prop]?.["x-kit-unsupported"]).toBeTruthy();
    }
    expect(fixture("Generic").unsupported).toEqual([{ prop: "value", reason: expect.stringMatching(/generic/i) }]);
    expect(fixture("GenericProps").schema["x-kit-unsupported"]).toMatch(/generic/i);
    expect(fixture("GenericProps").unsupported).toEqual([{ prop: "$props", reason: expect.stringMatching(/generic/i) }]);
  });
});
