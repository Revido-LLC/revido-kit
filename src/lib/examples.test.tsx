import { describe, expect, it } from "vitest";
import { defineExamples, type ExamplesMeta } from "./examples";

const meta: ExamplesMeta = {
  component: "Test", category: "actions", status: "beta", description: "Test component",
  whenToUse: [], whenNotToUse: [],
};

describe("defineExamples", () => {
  it("keeps an optional compact render separate from the full examples", () => {
    const preview = () => "Thumbnail";
    const example = { name: "Full", render: () => "Full example", code: "<Test />" };
    const result = defineExamples({ ...meta, preview }, [example]);
    expect(result.meta.preview).toBe(preview);
    expect(result.examples).toEqual([example]);
    expect(defineExamples(meta, [example]).meta.preview).toBeUndefined();
  });

  it("rejects invalid preview metadata before it reaches the canvas", () => {
    expect(() => defineExamples({ ...meta, preview: "not a render" } as unknown as ExamplesMeta, [])).toThrow("Test preview must be a render function");
  });
});
