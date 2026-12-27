import { describe, expect, it } from "vitest";
import { agentManifest } from "../../src/generated/manifest.agent";
import { runtimeManifest as published } from "../../src/generated/manifest.runtime";
import { manifestVersions } from "../../src/generated/manifest.versions";
import { manifest } from "../../src/manifest/index";
import type { JSONSchema7 } from "../../src/manifest/types";
import { withoutProse } from "./small-manifests";

const { kitVersion, schemaVersion } = manifest;

/** Every key that holds a schema's own keywords, never the names of properties. */
function keywords(schema: unknown): string[] {
  if (Array.isArray(schema)) return schema.flatMap(keywords);
  if (schema === null || typeof schema !== "object") return [];
  return Object.entries(schema).flatMap(([key, value]) => [key, ...(["properties", "patternProperties", "definitions"].includes(key) ? Object.values(value as object).flatMap(keywords) : ["enum", "const", "default"].includes(key) ? [] : keywords(value))]);
}

describe("small manifests", () => {
  it("publishes the versions of the full manifest", () => {
    expect(manifestVersions).toEqual({ kitVersion, schemaVersion });
    expect(agentManifest).toMatchObject({ kitVersion, schemaVersion });
    expect(published).toMatchObject({ kitVersion, schemaVersion });
  });

  it("gives AgentBridge every action of the full manifest, descriptions included", () => {
    expect(agentManifest.components).toEqual(manifest.components.filter((entry) => entry.actions.length).map(({ name, actions }) => ({ name, actions })));
    expect(agentManifest.components.length).toBeGreaterThan(5);
  });

  it("gives KitRenderer the complete contract of every component, without its prose", () => {
    expect(published.components.map((entry) => entry.name)).toEqual(manifest.components.map((entry) => entry.name));
    for (const [index, full] of manifest.components.entries()) {
      const small = published.components[index]!;
      expect(small, full.name).toEqual({
        name: full.name, import: full.import, props: withoutProse(full.props), slots: full.slots,
        ...(full.aria ? { aria: true } : {}),
        ...(full.inherits ? { inherits: { from: full.inherits.from } } : {}),
        events: full.events.map(({ name }) => ({ name })),
        actions: full.actions.map(({ name, kind, args }) => ({ name, kind, args: withoutProse(args) })),
      });
      const removed = (schema: JSONSchema7) => keywords(schema).filter((key) => key !== "description" && key !== "default");
      expect(keywords(small.props), full.name).toEqual(removed(full.props));
    }
  });

  it("removes the keywords only, not properties with the same name", () => {
    const schema: JSONSchema7 = { type: "object", description: "Prose", properties: { description: { type: "string", description: "Prose", default: "x" }, default: { anyOf: [{ type: "null", description: "Prose" }] } }, additionalProperties: { type: "string", description: "Prose" }, required: ["description"] };
    expect(withoutProse(schema)).toEqual({ type: "object", properties: { description: { type: "string" }, default: { anyOf: [{ type: "null" }] } }, additionalProperties: { type: "string" }, required: ["description"] });
    expect(withoutProse({ type: "object", additionalProperties: false, enum: [{ description: "a value" }] })).toEqual({ type: "object", additionalProperties: false, enum: [{ description: "a value" }] });
  });
});
