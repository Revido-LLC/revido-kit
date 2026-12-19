import { describe, expect, it } from "vitest";
import { ariaAttr } from "./aria-attr";
import { stableHash } from "./stable-hash";

describe("ariaAttr", () => {
  it("returns true for true and never returns false", () => {
    expect(ariaAttr(true)).toBe(true);
    expect(ariaAttr(false)).toBeUndefined();
    expect(ariaAttr(undefined)).toBeUndefined();
  });
});

describe("stableHash", () => {
  it("is independent of object key order", () => {
    expect(stableHash({ b: 1, a: 2 })).toBe(stableHash({ a: 2, b: 1 }));
  });

  it("sorts keys recursively", () => {
    expect(stableHash({ outer: { z: 1, a: 2 }, list: [{ y: 1, x: 2 }] })).toBe(
      stableHash({ list: [{ x: 2, y: 1 }], outer: { a: 2, z: 1 } }),
    );
  });

  it("distinguishes different values", () => {
    expect(stableHash({ a: 1 })).not.toBe(stableHash({ a: 2 }));
    expect(stableHash([1, 2])).not.toBe(stableHash([2, 1]));
    expect(stableHash("1")).not.toBe(stableHash(1));
  });

  it("handles primitives, undefined, null and arrays", () => {
    expect(stableHash(undefined)).toBe(stableHash(undefined));
    expect(stableHash(null)).not.toBe(stableHash(undefined));
    expect(stableHash([1, undefined, null])).toBe(stableHash([1, undefined, null]));
    expect(stableHash([1, undefined])).not.toBe(stableHash([1]));
  });

  it("serializes Date and RegExp values", () => {
    expect(stableHash(new Date("2024-01-01T00:00:00.000Z"))).toBe(stableHash(new Date("2024-01-01T00:00:00.000Z")));
    expect(stableHash(new Date(0))).not.toBe(stableHash(new Date(1)));
    expect(stableHash(/ab+c/gi)).toBe(stableHash(/ab+c/gi));
    expect(stableHash(/ab+c/g)).not.toBe(stableHash(/ab+c/i));
  });

  it("does not throw on circular references", () => {
    const cycle: Record<string, unknown> = { name: "cycle" };
    cycle.self = cycle;
    expect(() => stableHash(cycle)).not.toThrow();
    expect(stableHash(cycle)).toContain("[Circular]");
  });

  it("serializes repeated but non-circular references in full", () => {
    const shared = { a: 1 };
    expect(stableHash({ first: shared, second: shared })).toBe(
      stableHash({ first: { a: 1 }, second: { a: 1 } }),
    );
  });
});
