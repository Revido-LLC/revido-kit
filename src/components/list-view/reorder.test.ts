import { describe, expect, it } from "vitest";
import { reorderListItems, toReorderArgs } from "./reorder";

const ITEMS = ["A", "B", "C", "D"].map((id) => ({ id }));
const ids = (items: { id: string }[]) => items.map((item) => item.id).join("");

describe("reorderListItems", () => {
  it("moves a row before or after the target", () => {
    expect(ids(reorderListItems(ITEMS, ["D"], "B", "before"))).toBe("ADBC");
    expect(ids(reorderListItems(ITEMS, ["A"], "C", "after"))).toBe("BCAD");
  });

  it("keeps the relative order of several moved rows", () => {
    expect(ids(reorderListItems(ITEMS, ["C", "A"], "D", "after"))).toBe("BDAC");
  });

  it("leaves the order alone when the target is moved or unknown, still returning a new array", () => {
    const same = reorderListItems(ITEMS, ["B"], "B", "after");
    expect(ids(same)).toBe("ABCD");
    expect(same).not.toBe(ITEMS);
    expect(ids(reorderListItems(ITEMS, ["A"], "Z", "before"))).toBe("ABCD");
    expect(ids(reorderListItems(ITEMS, ["Z"], "A", "before"))).toBe("ABCD");
  });

  it("accepts a custom key getter", () => {
    expect(reorderListItems([{ k: 1 }, { k: 2 }], [2], 1, "before", (item) => item.k)).toEqual([{ k: 2 }, { k: 1 }]);
  });
});

describe("toReorderArgs", () => {
  it("maps a React Aria drop to the positional call", () => {
    expect(toReorderArgs({ keys: new Set(["B"]), target: { key: "A", dropPosition: "before" } })).toEqual([["B"], "A", "before"]);
    expect(toReorderArgs({ keys: new Set(["B", "C"]), target: { key: "D", dropPosition: "after" } })).toEqual([["B", "C"], "D", "after"]);
  });
});
