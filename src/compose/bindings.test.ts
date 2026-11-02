import { describe, expect, it, vi } from "vitest";
import { resolveBindings } from "./bindings";

describe("resolveBindings", () => {
  it("resolves nested data and state, including array indices and falsy values", () => {
    const value = { title: { $data: "record.title" }, settings: [{ $state: "filters[0].enabled" }, { $data: "count" }, { $data: "blank" }] };
    expect(resolveBindings(value, { data: { record: { title: "Review" }, count: 0, blank: "" }, state: { filters: [{ enabled: false }] } })).toEqual({ ok: true, value: { title: "Review", settings: [false, 0, ""] } });
  });

  it("reports the missing binding and its prop path without throwing", () => {
    expect(resolveBindings({ title: { $data: "record.title" } }, { data: {} }, "elements.card.props")).toMatchObject({ ok: false, errors: [{ path: "elements.card.props.title", code: "binding", message: expect.stringContaining("record.title") }] });
  });

  it.each(["__proto__.polluted", "constructor.name", "record.prototype", "record..title", "record[nope]", ""]) ("rejects unsafe or malformed path %s", (path) => {
    expect(resolveBindings({ $data: path }, { data: { record: { title: "Review" } } })).toMatchObject({ ok: false });
  });

  it("rejects expression-shaped keys even when data owns the matching property", () => {
    expect(resolveBindings({ $data: "foo()" }, { data: { "foo()": "not an expression" } })).toMatchObject({ ok: false });
  });

  it("does not invoke accessors or inspect inherited values", () => {
    const getter = vi.fn(() => "secret");
    const data = Object.defineProperty({}, "title", { enumerable: true, get: getter });
    expect(resolveBindings({ $data: "title" }, { data })).toMatchObject({ ok: false });
    expect(getter).not.toHaveBeenCalled();
    expect(resolveBindings({ $data: "title" }, { data: Object.create({ title: "inherited" }) })).toMatchObject({ ok: false });
  });

  it("rejects nested non-JSON or prototype values rather than passing them to components", () => {
    const bad = JSON.parse('{"constructor":{"polluted":true}}');
    for (const payload of [bad, { value: () => "code" }, { value: Infinity }, new Date(), { value: undefined }]) {
      expect(resolveBindings({ $data: "payload" }, { data: { payload } })).toMatchObject({ ok: false });
    }
    expect({}).not.toHaveProperty("polluted");
  });

  it("bounds recursive values and rejects cycles", () => {
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;
    expect(resolveBindings(cyclic, {})).toMatchObject({ ok: false });
    let deep: unknown = "end";
    for (let index = 0; index < 70; index++) deep = { child: deep };
    expect(resolveBindings(deep, {})).toMatchObject({ ok: false });
  });

  it("rejects ambiguous binding objects and leaves binding-looking data as literal JSON", () => {
    expect(resolveBindings({ $data: "title", $state: "title" }, {})).toMatchObject({ ok: false });
    expect(resolveBindings({ $data: "title", extra: "no" }, {})).toMatchObject({ ok: false });
    expect(resolveBindings({ $data: "payload" }, { data: { payload: { $state: "title" } } })).toEqual({ ok: true, value: { $state: "title" } });
  });
});
