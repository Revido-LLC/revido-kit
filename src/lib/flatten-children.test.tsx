import { isValidElement } from "react";
import { describe, expect, it } from "vitest";
import { flattenChildren } from "./flatten-children";

describe("flattenChildren", () => {
  it("unwraps nested fragments and keeps every element key unique", () => {
    const flat = flattenChildren([<p key="a">A</p>, <><p>B</p><><p>C</p></></>, <p key="d">D</p>, "text"]);
    const keys = flat.filter(isValidElement).map((element) => element.key);
    expect(keys).toHaveLength(4);
    expect(new Set(keys).size).toBe(4);
    expect(flat).toContain("text");
  });

  it("keeps keys stable across calls", () => {
    const build = () => flattenChildren([<p key="x">X</p>, <><p>Y</p></>]).filter(isValidElement).map((element) => element.key);
    expect(build()).toEqual(build());
  });
});
