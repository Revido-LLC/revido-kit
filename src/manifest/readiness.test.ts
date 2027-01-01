import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import * as kit from "../index";
import * as editor from "../editor/index";
import { manifest } from "./index";
import type { JSONSchema7 } from "./types";
import { READINESS_GAPS } from "./readiness-gaps";
import { blockedPropReason } from "./prop-policy";
import type { Registry } from "../../scripts/build-docs";

/** Byte budget for the published manifest.json. Raised from 1,000,000 to 1,050,000 for PhoneField + OneTimeCodeField (approved by a maintainer), and to 1,060,000 for SidebarAccount + SidebarAction (approved by a maintainer), and to 1,070,000 for CountryFlag + CountrySelect, to 1,100,000 on staging, to 1,120,000 for CollapsibleCard + ComboChart + SetupChecklist, to 1,130,000 for FilePreviewDialog, to 1,170,000 for Accordion + ButtonGroup + ImageViewer + TimeField, and to 1,200,000 for the /map entry (eight parts) and CurrencyField, and to 1,215,000 for SectionHeading + DateText + PersonName + Status.
 * Raised on 2027-01-01 for the new options of 0.44.0. */
const MANIFEST_BYTE_BUDGET = 1_245_000;

const registry = JSON.parse(readFileSync(new URL("../generated/registry.json", import.meta.url), "utf8")) as Registry;

/** Shrink only: existing infrastructure exports without a docs/examples page. */

function schemaGaps(schema: JSONSchema7, path: string, root = schema): string[] {
  if (schema.definitions) root = schema;
  if (schema.$ref) return /^#\/definitions\/[a-z0-9]+$/i.test(schema.$ref) && root.definitions?.[schema.$ref.split("/").at(-1)!] ? [] : [path];
  if (schema["x-kit-unsupported"]) return [];
  if (!schema.type && !schema["x-kit"] && !schema.oneOf && !schema.anyOf && !schema.allOf && schema.const === undefined && !schema.enum) return [path];
  return [
    ...Object.entries(schema.properties ?? {}).flatMap(([key, value]) => schemaGaps(value, `${path}.${key}`, root)),
    ...Object.entries(schema.patternProperties ?? {}).flatMap(([key, value]) => schemaGaps(value, `${path}.${key}`, root)),
    ...Object.entries(schema.definitions ?? {}).flatMap(([key, value]) => schemaGaps(value, `${path}.definitions.${key}`, root)),
    ...(schema.items ? schemaGaps(schema.items, `${path}[]`, root) : []),
    ...[...(schema.oneOf ?? []), ...(schema.anyOf ?? []), ...(schema.allOf ?? [])].flatMap((value, i) => schemaGaps(value, `${path}[${i}]`, root)),
    ...(typeof schema.additionalProperties === "object" ? schemaGaps(schema.additionalProperties, `${path}.*`, root) : []),
  ];
}

function blockedSchemaProps(schema: JSONSchema7): string[] {
  return [
    ...Object.entries(schema.properties ?? {}).flatMap(([name, value]) => blockedPropReason(name) ? [name] : blockedSchemaProps(value)),
    ...Object.values(schema.patternProperties ?? {}).flatMap(blockedSchemaProps),
    ...Object.values(schema.definitions ?? {}).flatMap(blockedSchemaProps),
    ...(schema.items ? blockedSchemaProps(schema.items) : []),
    ...[...(schema.anyOf ?? []), ...(schema.oneOf ?? []), ...(schema.allOf ?? [])].flatMap(blockedSchemaProps),
    ...(typeof schema.additionalProperties === "object" ? blockedSchemaProps(schema.additionalProperties) : []),
  ];
}

describe("manifest readiness", () => {
  it("publishes compact JSON that contains exactly the typed manifest data", () => {
    const published = readFileSync(new URL("../generated/manifest.json", import.meta.url), "utf8");
    expect(JSON.parse(published)).toEqual(manifest);
    expect(published).toBe(`${JSON.stringify(manifest)}\n`);
  });
  it("keeps the published agent contract under its byte budget with a compact Button API", () => {
    const published = readFileSync(new URL("../generated/manifest.json", import.meta.url), "utf8");
    expect(Buffer.byteLength(published)).toBeLessThan(MANIFEST_BYTE_BUDGET);
    expect(JSON.parse(published)).toEqual(manifest);
    const button = manifest.components.find((component) => component.name === "Button")!;
    expect(Object.keys(button.props.properties!).length).toBeLessThanOrEqual(19);
    expect(button.props.properties?.shape?.default).toBe("button");
    expect(button.inherits?.count).toBeGreaterThan(100);
    expect(button.unsupported.length).toBeLessThan(10);
  });
  it("does not expose DOM escape hatches or event handlers as settable data", () => {
    const candidateProps = (element: { props: Record<string, unknown>; children?: typeof element[] }): string[] => [
      ...Object.keys(element.props).filter((name) => blockedPropReason(name)),
      ...(element.children ?? []).flatMap(candidateProps),
    ];
    for (const component of manifest.components) {
      expect(blockedSchemaProps(component.props), component.name).toEqual([]);
      for (const candidate of component.candidates) expect(candidateProps(candidate.element), candidate.id).toEqual([]);
    }
  });
  it("covers runtime exports with an explicit shrink-only list of today's gaps", () => {
    const names = new Set(manifest.components.map((component) => component.name));
    const wrappers = new Set([Symbol.for("react.forward_ref"), Symbol.for("react.memo"), Symbol.for("react.lazy")]);
    // EditorAgentTarget registers an existing editor engine; it is an optional adapter, not another primitive.
    const { EditorAgentTarget: _editorAgentTarget, ...editorPrimitives } = editor;
    expect(typeof _editorAgentTarget).toBe("function");
    const exports = { ...kit, ...editorPrimitives };
    const missing = Object.entries(exports).filter(([name, value]) => /^[A-Z]/.test(name) && (typeof value === "function" || (value && typeof value === "object" && wrappers.has((value as { $$typeof?: symbol }).$$typeof!)))).map(([name]) => name).filter((name) => !names.has(name)).sort();
    // Equality also fails when a gap is fixed: remove its exception rather than retaining stale debt.
    expect(missing).toEqual([...READINESS_GAPS].sort());
  });

  it("requires guidance, schemas, candidates and an explanation for every unsupported value", () => {
    expect(manifest.components.length).toBeGreaterThan(0);
    for (const component of manifest.components) {
      expect(component.description.trim(), component.name).not.toBe("");
      expect(component.whenToUse.length, component.name).toBeGreaterThan(0);
      expect(component.whenNotToUse.length, component.name).toBeGreaterThan(0);
      expect(schemaGaps(component.props, component.name), component.name).toEqual([]);
      for (const event of component.events) if (event.payload) expect(schemaGaps(event.payload, `${component.name}.${event.name}`)).toEqual([]);
      if (component.state) expect(schemaGaps(component.state, `${component.name}.state`)).toEqual([]);
      expect(component.candidates.length, component.name).toBeGreaterThan(0);
      for (const entry of component.unsupported) {
        expect(entry.prop.trim(), component.name).not.toBe("");
        expect(entry.reason.trim(), `${component.name}.${entry.prop}`).not.toBe("");
      }
      if (component.readiness !== "documented") expect(component.candidates.some((candidate) => !candidate.unsupported), component.name).toBe(true);
      else expect(component.readinessReasons?.length, component.name).toBeGreaterThan(0);
      expect(new Set(component.candidates.map((candidate) => candidate.id)).size, component.name).toBe(component.candidates.length);
      if (component.readiness === "agent-actionable") expect(component.actions.length, component.name).toBeGreaterThan(0);
      else expect(component.actions, component.name).toEqual([]);
      for (const action of component.actions) {
        expect(schemaGaps(action.args, `${component.name}.${action.name}`)).toEqual([]);
        expect(action.describe.trim(), action.name).not.toBe("");
      }
    }
  });

  it("only advertises declared, documented and composable agent actions", () => {
    const byName = new Map(registry.components.map((entry) => [entry.component, entry]));
    for (const component of manifest.components) {
      if (component.readiness !== "agent-actionable") continue;
      const docs = byName.get(component.name);
      expect(docs, component.name).toBeDefined();
      expect(docs!.keyboard.length, component.name).toBeGreaterThan(0);
      expect(docs!.examples.every((example) => !!example.description?.trim()), component.name).toBe(true);
      expect(docs!.props.filter((prop) => prop.source === "kit").every((prop) => !!prop.description?.trim()), component.name).toBe(true);
      expect(component.candidates.some((candidate) => !candidate.unsupported), component.name).toBe(true);
      expect((component.props.required ?? []).filter((key) => component.props.properties?.[key]?.["x-kit-unsupported"]), component.name).toEqual([]);
    }
  });
});
