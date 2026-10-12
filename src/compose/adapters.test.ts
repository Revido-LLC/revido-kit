import { describe, expect, it } from "vitest";
import { manifest } from "../manifest";
import { fromA2UI, fromJsonRenderSpec, toJsonRenderSpec } from "./adapters";
import type { PageSpec } from "./types";
import { validateSpec } from "./validate-spec";

const spec = (): PageSpec => ({ kitVersion: manifest.kitVersion, schemaVersion: 1, root: "root", elements: { root: { type: "PageHeader", props: { title: { $data: "record.name" } }, slots: { accessory: "button" } }, button: { type: "Button", props: { children: "Open" }, on: { onPress: { action: "recordDrawer.open", args: {}, target: { view: "drawer" } } } } } });

describe("fromJsonRenderSpec / toJsonRenderSpec", () => {
  it("round-trips flat ids, bound props, named slots, events and versions without mutation", () => {
    const source = spec();
    const flat = toJsonRenderSpec(source);
    expect(fromJsonRenderSpec(flat)).toEqual(source);
    flat.elements.root!.props.title = "Changed";
    expect(source.elements.root!.props.title).toEqual({ $data: "record.name" });
  });
  it("adds explicit versions when converting an external unversioned flat spec", () => {
    const source = spec();
    const flat = { root: source.root, elements: source.elements };
    expect(fromJsonRenderSpec(flat, { kitVersion: "2.0.0", schemaVersion: 1 })).toMatchObject({ kitVersion: "2.0.0", schemaVersion: 1 });
  });
  it("preserves explicit newer versions so validation returns upgrade errors", () => {
    const converted = fromJsonRenderSpec({ ...spec(), kitVersion: "999.0.0", schemaVersion: 999 }, { kitVersion: manifest.kitVersion, schemaVersion: 1 });
    expect(converted).toMatchObject({ kitVersion: "999.0.0", schemaVersion: 999 });
    expect(validateSpec(manifest, converted)).toMatchObject({ ok: false, errors: expect.arrayContaining([
      expect.objectContaining({ code: "kit_version", message: expect.stringMatching(/upgrade/i) }),
      expect.objectContaining({ code: "schema_version", message: expect.stringMatching(/upgrade/i) }),
    ]) });
    expect(toJsonRenderSpec(converted)).toMatchObject({ kitVersion: "999.0.0", schemaVersion: 999 });
  });
  it("rejects malformed graphs and accessors without executing code", () => {
    for (const input of [null, [], { root: 3, elements: {} }]) expect(() => fromJsonRenderSpec(input)).toThrow(/flat spec/i);
    const getter = Object.defineProperty({}, "root", { enumerable: true, get() { throw new Error("executed"); } });
    expect(() => fromJsonRenderSpec(getter)).toThrow(/accessors/i);
  });
});

describe("fromA2UI", () => {
  it("round-trips the component-list shape with explicit children, slots and events", () => {
    const source = spec();
    const a2ui = { kitVersion: source.kitVersion, schemaVersion: 1, root: source.root, components: Object.entries(source.elements).map(([id, element]) => ({ id, component: { [element.type]: { ...element.props, ...(element.children ? { children: { explicitList: element.children } } : {}), slots: element.slots, on: element.on } } })) };
    expect(fromA2UI(JSON.parse(JSON.stringify(a2ui)))).toEqual(source);
  });
  it("converts a surface update and begin-rendering stream plus literal/path values", () => {
    const converted = fromA2UI([{ surfaceUpdate: { surfaceId: "demo", components: [{ id: "root", component: { Card: { children: { explicitList: ["label"] } } } }, { id: "label", component: { Badge: { children: { literalString: "Known copy" }, tone: { path: "/record/tone" } } } }] } }, { beginRendering: { surfaceId: "demo", root: "root" } }]);
    expect(converted.elements.root!.children).toEqual(["label"]);
    expect(converted.elements.label!.props).toEqual({ children: "Known copy", tone: { $data: "record.tone" } });
    expect(converted.kitVersion).toBe(manifest.kitVersion);
  });
  it.each(["message", "surface"])("preserves explicit newer %s versions in A2UI streams for upgrade validation", (placement) => {
    const metadata = { kitVersion: "999.0.0", schemaVersion: 999 };
    const update = { surfaceId: "demo", components: [{ id: "root", component: { Badge: { children: { literalString: "Known copy" } } } }] };
    const messages = [{ ...(placement === "message" ? metadata : {}), surfaceUpdate: { ...update, ...(placement === "surface" ? metadata : {}) } }, { ...(placement === "message" ? metadata : {}), beginRendering: { surfaceId: "demo", root: "root", ...(placement === "surface" ? metadata : {}) } }];
    const before = JSON.stringify(messages);
    const converted = fromA2UI(messages);
    expect(converted).toMatchObject(metadata);
    expect(validateSpec(manifest, converted)).toMatchObject({ ok: false, errors: expect.arrayContaining([
      expect.objectContaining({ code: "kit_version", message: expect.stringMatching(/upgrade/i) }),
      expect.objectContaining({ code: "schema_version", message: expect.stringMatching(/upgrade/i) }),
    ]) });
    expect(JSON.stringify(messages)).toBe(before);
  });
  it("preserves nested metadata in one update/begin envelope and defaults only absent fields", () => {
    const converted = fromA2UI({ surfaceUpdate: { surfaceId: "demo", kitVersion: "999.0.0", components: [{ id: "root", component: { Badge: {} } }] }, beginRendering: { surfaceId: "demo", schemaVersion: 999, root: "root" } });
    expect(converted).toMatchObject({ kitVersion: "999.0.0", schemaVersion: 999 });
    expect(validateSpec(manifest, converted)).toMatchObject({ ok: false, errors: expect.arrayContaining([
      expect.objectContaining({ code: "kit_version" }), expect.objectContaining({ code: "schema_version" }),
    ]) });
    const partial = fromA2UI([{ kitVersion: "999.0.0", surfaceUpdate: { components: [{ id: "root", component: { Badge: {} } }] } }, { beginRendering: { root: "root" } }]);
    expect(partial).toMatchObject({ kitVersion: "999.0.0", schemaVersion: 1 });
  });
  it("rejects contradictory explicit version metadata across messages and envelopes", () => {
    for (const [key, current, newer] of [["kitVersion", manifest.kitVersion, "999.0.0"], ["schemaVersion", 1, 999]] as const) {
      const update = { surfaceId: "demo", components: [{ id: "root", component: { Badge: {} } }] };
      expect(() => fromA2UI([{ [key]: current, surfaceUpdate: update }, { [key]: newer, beginRendering: { surfaceId: "demo", root: "root" } }])).toThrow(new RegExp(`inconsistent.*${key}`, "i"));
      expect(() => fromA2UI({ [key]: current, surfaceUpdate: { ...update, [key]: newer }, beginRendering: { surfaceId: "demo", root: "root" } })).toThrow(new RegExp(`inconsistent.*${key}`, "i"));
    }
  });
  it("rejects mixed surfaces in both arrays and a single update/begin envelope", () => {
    const update = { surfaceId: "one", components: [{ id: "root", component: { Badge: {} } }] };
    const begin = { surfaceId: "two", root: "root" };
    expect(() => fromA2UI([{ surfaceUpdate: update }, { beginRendering: begin }])).toThrow(/one A2UI surface/i);
    expect(() => fromA2UI({ surfaceUpdate: update, beginRendering: begin })).toThrow(/one A2UI surface/i);
  });
  it("rejects ambiguous component records and duplicate ids", () => {
    expect(() => fromA2UI({ root: "root", components: [{ id: "root", component: { Badge: {}, Button: {} } }] })).toThrow(/one component/i);
    expect(() => fromA2UI({ root: "root", components: [{ id: "root", component: { Badge: {} } }, { id: "root", component: { Button: {} } }] })).toThrow(/duplicate/i);
  });
});
