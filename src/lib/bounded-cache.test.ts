import { describe, expect, it, vi } from "vitest";
import { createBoundedCache } from "./bounded-cache";

describe("createBoundedCache", () => {
  it("builds a value once per key", () => {
    const cache = createBoundedCache<number>(4);
    const create = vi.fn(() => 1);
    expect(cache.get("a", create)).toBe(1);
    expect(cache.get("a", create)).toBe(1);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("never holds more than the cap and evicts the least recently used key", () => {
    const cache = createBoundedCache<string>(2);
    cache.get("a", () => "a");
    cache.get("b", () => "b");
    cache.get("a", () => "unused"); // a is now the most recently used
    cache.get("c", () => "c"); // evicts b
    expect(cache.size).toBe(2);
    const keep = vi.fn(() => "a2");
    expect(cache.get("a", keep)).toBe("a");
    expect(keep).not.toHaveBeenCalled();
    const rebuild = vi.fn(() => "b2");
    expect(cache.get("b", rebuild)).toBe("b2");
    expect(rebuild).toHaveBeenCalledTimes(1);
  });

  it("caches nothing when building throws", () => {
    const cache = createBoundedCache<number>(2);
    expect(() => cache.get("bad", () => { throw new RangeError("bad"); })).toThrow(RangeError);
    expect(cache.size).toBe(0);
  });

  it("rejects a cap below one", () => {
    expect(() => createBoundedCache(0)).toThrow(RangeError);
  });
});
