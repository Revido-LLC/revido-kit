import { describe, expect, it } from "vitest";
import { richDocSchema } from "../editor/codec/schema";
import { validateSchema } from "./validate-schema";

describe("validateSchema", () => {
  it("resolves nested document schemas and rejects unsafe URLs through the shared codec", () => {
    const schema = { type: "object" as const, properties: { json: richDocSchema }, required: ["json"], additionalProperties: false };
    const paragraph = { type: "doc", content: [{ type: "paragraph", attrs: { blockId: "intro" }, content: [{ type: "text", text: "Hello" }] }] };
    expect(validateSchema(schema, { json: paragraph })).toEqual([]);
    const unsafe = { type: "doc", content: [{ type: "image", attrs: { src: "javascript:alert(1)" } }] };
    expect(validateSchema(schema, { json: unsafe })).toMatchObject([{ path: "args.json", code: "codec" }]);
    expect(validateSchema(richDocSchema, { type: "doc", content: [] })).toMatchObject([{ code: "codec" }]);
  });
  it("uses nested local definitions without losing required fields or item constraints", () => {
    const schema = { type: "array" as const, items: { type: "object" as const, definitions: { value: { type: "string" as const, minLength: 2 } }, properties: { label: { $ref: "#/definitions/value" } }, required: ["label"], additionalProperties: false } };
    expect(validateSchema(schema, [{ label: "OK" }])).toEqual([]);
    expect(validateSchema(schema, [{ label: "x" }])).toMatchObject([{ path: "args.0.label" }]);
    expect(validateSchema({ $ref: "https://remote.test/schema" }, {})).toMatchObject([{ code: "schema" }]);
  });
  it("validates portable Markdown without invoking any editor engine", () => {
    expect(validateSchema({ type: "string", "x-kit-codec": "markdown" }, "## Overview\n\nA section")).toEqual([]);
    expect(validateSchema({ type: "string", "x-kit-codec": "markdown" }, 42)).not.toEqual([]);
  });
});
