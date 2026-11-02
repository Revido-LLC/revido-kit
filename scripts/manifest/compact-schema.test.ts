import { describe, expect, it } from "vitest";
import { compactSchema } from "./compact-schema";
import type { JSONSchema7 } from "../../src/manifest/types";
import { validateSchema } from "../../src/agent/validate-schema";

describe("compactSchema", () => {
  it("retains discriminator annotations and constraints when factoring tagged objects", () => {
    const variant = (type: string): JSONSchema7 => ({ type: "object", properties: { type: { const: type, minLength: 10, description: "A long type name." }, content: { type: "array", items: { type: "string", description: "Shared annotated content has exactly the same validation contract on every tagged variant." } } }, required: ["type"], additionalProperties: false });
    const schema: JSONSchema7 = { oneOf: [variant("short"), variant("tiny"), variant("small"), variant("long-enough-name")] };
    const compact = compactSchema(schema);
    expect(validateSchema(compact, { type: "short" }).length).toBeGreaterThan(0);
    expect(validateSchema(compact, { type: "long-enough-name" })).toEqual([]);
    expect(JSON.stringify(compact)).toContain("A long type name.");
  });
  it("keeps existing document-root names distinct from hoisted embedded definitions", () => {
    const schema: JSONSchema7 = { type: "object", properties: { count: { $ref: "#/definitions/scope1node" }, value: { type: "object", properties: { text: { $ref: "#/definitions/node" } }, definitions: { node: { type: "string" } } } }, definitions: { scope1node: { type: "number" } } };
    const compact = compactSchema(schema);
    expect(validateSchema(compact, { count: 1, value: { text: "Hello" } })).toEqual([]);
    expect(validateSchema(compact, { count: "one", value: { text: "Hello" } }).length).toBeGreaterThan(0);
  });
  it("shares discriminator bodies while preserving each object's exact type constraint", () => {
    const variant = (type: string): JSONSchema7 => ({ type: "object", properties: { type: { const: type }, title: { type: "string", minLength: 1 }, content: { type: "array", items: { type: "string", description: "A long documented field that each member inherits without losing its validation constraints." } } }, required: ["type", "title"], additionalProperties: false });
    const schema: JSONSchema7 = { oneOf: [variant("paragraph"), variant("blockquote"), variant("tableCell"), variant("taskItem")] };
    const compact = compactSchema(schema);
    expect(compact.oneOf?.[0]?.allOf).toBeDefined();
    for (const value of [{ type: "paragraph", title: "Title" }, { type: "tableCell", title: "Cell", content: ["Content"] }, { type: "unknown", title: "Title" }, { type: "paragraph", title: "" }, { type: "taskItem", title: "Task", extra: true }]) expect(validateSchema(compact, value).length === 0, JSON.stringify(value)).toBe(validateSchema(schema, value).length === 0);
    expect(JSON.stringify(compact).length).toBeLessThan(JSON.stringify(schema).length);
  });
  it("drops unreachable definitions without discarding a reachable recursive constraint", () => {
    const compact = compactSchema({ type: "object", properties: { value: { $ref: "#/definitions/kept" } }, definitions: { kept: { type: "array", items: { $ref: "#/definitions/kept" } }, unused: { type: "string", minLength: 50 } } });
    expect(compact.definitions?.kept).toEqual({ type: "array", items: { $ref: "#/definitions/kept" } });
    expect(compact.definitions).not.toHaveProperty("unused");
  });
  it("shares short repeated enums when their references save space", () => {
    const value: JSONSchema7 = { type: "string", enum: ["alpha", "bravo", "charlie", "delta", "echo", "foxtrot"] };
    const schema: JSONSchema7 = { type: "object", properties: { first: value, second: value, third: value, fourth: value } };
    const compact = compactSchema(schema);
    expect(compact.properties?.first?.$ref).toBeDefined();
    expect(JSON.stringify(compact).length).toBeLessThan(JSON.stringify(schema).length);
  });
  it("hoists embedded recursive definitions into valid document-root references", () => {
    const document: JSONSchema7 = { type: "object", properties: { child: { $ref: "#/definitions/node" } }, definitions: { node: { type: "object", properties: { name: { type: "string" }, children: { type: "array", items: { $ref: "#/definitions/node" } } }, additionalProperties: false } }, additionalProperties: false };
    const schema: JSONSchema7 = { type: "object", properties: { value: document, fallback: structuredClone(document) }, additionalProperties: false };
    const compact = compactSchema(schema);
    expect(compact.properties?.value?.definitions).toBeUndefined();
    const refs: string[] = [];
    const visit = (node: JSONSchema7) => {
      if (node.$ref) refs.push(node.$ref);
      [...Object.values(node.properties ?? {}), ...Object.values(node.definitions ?? {}), ...(node.items ? [node.items] : [])].forEach(visit);
    };
    visit(compact);
    expect(refs.length).toBeGreaterThan(0);
    for (const reference of refs) expect(compact.definitions?.[reference.slice("#/definitions/".length)], reference).toBeDefined();
    expect(JSON.stringify(compact).length).toBeLessThan(JSON.stringify(schema).length);
    expect(schema.properties?.value?.definitions).toBeDefined();
  });
  it("shares repeated small object contracts when references reduce the document size", () => {
    const record: JSONSchema7 = { type: "object", properties: Object.fromEntries(Array.from({ length: 5 }, (_, index) => [`field${index}`, { type: "string", description: "A documented field." }])), additionalProperties: false };
    const schema: JSONSchema7 = { type: "object", properties: { first: record, second: record, third: record }, additionalProperties: false };
    const compact = compactSchema(schema);
    expect(JSON.stringify(compact).length).toBeLessThan(JSON.stringify(schema).length);
    expect(compact.properties?.first).toEqual(compact.properties?.third);
  });
  it("reuses repeated object contracts with local draft-7 definitions without mutating the input", () => {
    const option: JSONSchema7 = { type: "object", properties: Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`field${index}`, { type: "string", description: "A documented field in the shared contract." }])), required: ["field0"], additionalProperties: false };
    const schema: JSONSchema7 = { type: "object", properties: { value: option, defaultValue: structuredClone(option) }, required: ["value"], additionalProperties: false };
    const before = JSON.stringify(schema);
    const compact = compactSchema(schema);
    expect(compact.properties?.value?.$ref).toMatch(/^#\/definitions\//);
    expect(compact.properties?.defaultValue).toEqual(compact.properties?.value);
    const key = compact.properties!.value!.$ref!.split("/").at(-1)!;
    const expand = (node: JSONSchema7): JSONSchema7 => {
      if (node.$ref) return expand(compact.definitions![node.$ref.slice("#/definitions/".length)]!);
      return { ...node, ...(node.properties ? { properties: Object.fromEntries(Object.entries(node.properties).map(([name, value]) => [name, expand(value)])) } : {}) };
    };
    expect(expand(compact.definitions![key]!)).toEqual(option);
    expect(JSON.stringify(compact).length).toBeLessThan(before.length);
    expect(JSON.stringify(schema)).toBe(before);
  });
});
