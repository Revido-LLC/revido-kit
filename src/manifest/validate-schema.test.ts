import { describe, expect, it } from "vitest";
import { jsonSafetyErrors, validateSchema } from "./validate-schema";
describe("validateSchema", () => {
  it("accepts JSON node literals and rejects objects that React cannot render", () => {
    expect(validateSchema({ "x-kit": "node" }, ["Known copy", 0, null, false])).toEqual([]);
    expect(validateSchema({ "x-kit": "node" }, { $state: "label" })).toMatchObject([{ code: "schema" }]);
    expect(validateSchema({ "x-kit": "node" }, { __html: "markup" })).toMatchObject([{ code: "schema" }]);
  });
  it("allows validated unresolved bindings only when the caller explicitly opts in", () => {
    expect(validateSchema({ type: "number" }, { $data: "count" })).not.toEqual([]);
    expect(validateSchema({ type: "number" }, { $data: "count" }, "value", { isBinding: () => true })).toEqual([]);
  });
  it("rejects nonenumerable accessors without invoking JSON hooks", () => {
    let calls = 0;
    const value = Object.defineProperty({ label: "Known" }, "toJSON", { get() { calls++; throw new Error("executed"); } });
    expect(jsonSafetyErrors(value)).toMatchObject([{ code: "json" }]);
    expect(calls).toBe(0);
  });
  it("rejects inherited array indices, sparse arrays, extra properties and symbols", () => {
    let calls = 0;
    const prototype = Object.create(Array.prototype);
    Object.defineProperty(prototype, "0", { get() { calls++; return "inherited"; } });
    const inherited = new Array(1); Object.setPrototypeOf(inherited, prototype);
    expect(validateSchema({ type: "array", items: { type: "string" } }, inherited)).toMatchObject([{ code: "json" }]);
    expect(calls).toBe(0);
    expect(validateSchema({ type: "array", items: { type: "string" } }, new Array(2))).toMatchObject([{ code: "json" }]);
    const extra = Object.assign(["a"], { hidden: "copy" });
    expect(jsonSafetyErrors(extra)).toMatchObject([{ code: "json" }]);
    expect(jsonSafetyErrors({ [Symbol("hidden")]: "copy" })).toMatchObject([{ code: "json" }]);
  });
});
