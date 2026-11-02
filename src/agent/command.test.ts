import { describe, expect, it } from "vitest";
import { defineAgentActions } from "./definitions";
import { resolvePolicy } from "./policy";
import { validateCommand } from "./validate-command";
import type { AgentCommand } from "./types";
import type { KitManifest, ManifestAction } from "../manifest/types";

const action: ManifestAction = { name: "propertyNumber.set", kind: "data", risk: "low", reversible: true, describe: "Set a number", args: { type: "object", properties: { value: { type: "number" } }, required: ["value"], additionalProperties: false } };
const manifest = { kitVersion: "0.1.0", schemaVersion: 1, components: [{ name: "PropertyNumber", slug: "property-number", actions: [action] }] } as KitManifest;
const command = (extra: Partial<AgentCommand> = {}): AgentCommand => ({ id: "c1", idempotencyKey: "once", target: { record: { type: "task", id: "t1" }, field: "budget" }, action: action.name, args: { value: 13 }, actor: { kind: "agent", id: "rev", name: "Rev" }, ...extra });

describe("defineAgentActions", () => {
  it("retains the component and schema without registering runtime effects", () => {
    const { name, ...definition } = action;
    expect(defineAgentActions("PropertyNumber", { [name]: definition })).toEqual({ component: "PropertyNumber", actions: { [name]: definition } });
  });
  it("rejects missing and unconstrained action schemas", () => {
    expect(() => defineAgentActions("PropertyNumber", { set: { ...action, args: undefined! } })).toThrow(/schema/i);
    expect(() => defineAgentActions("PropertyNumber", { set: { ...action, args: {} } })).toThrow(/schema/i);
  });
});

describe("validateCommand", () => {
  it("validates data shape without authorizing or executing it", () => {
    expect(validateCommand(manifest, command())).toMatchObject({ ok: true, action });
  });
  it("rejects unknown actions, mismatched targets and invalid args with paths", () => {
    expect(validateCommand(manifest, command({ action: "propertyNumber.erase" }))).toMatchObject({ ok: false, errors: [{ path: "action", code: "unknown_action" }] });
    expect(validateCommand(manifest, command({ target: { view: "budget" } }))).toMatchObject({ ok: false });
    expect(validateCommand(manifest, command({ args: { value: "13" } }))).toMatchObject({ ok: false, errors: [{ path: "args.value" }] });
    expect(validateCommand(manifest, command({ args: { value: 13, extra: true } }))).toMatchObject({ ok: false, errors: [{ path: "args.extra" }] });
  });
  it("rejects non-JSON, nonfinite, prototype-key and cyclic values", () => {
    const cyclic: Record<string, unknown> = {}; cyclic.self = cyclic;
    for (const args of [{ value: Infinity }, { value: NaN }, { value: () => 1 }, cyclic, JSON.parse('{"value":1,"__proto__":{}}')]) {
      expect(validateCommand(manifest, command({ args })), String(args)).toMatchObject({ ok: false });
    }
  });
  it("rejects malformed actor/envelope and stale versions explicitly", () => {
    expect(validateCommand(manifest, { ...command(), actor: { kind: "system", id: "rev", name: "Rev" } })).toMatchObject({ ok: false });
    expect(validateCommand(manifest, command({ baseVersion: 1 }), 2)).toMatchObject({ ok: false, errors: [{ code: "stale" }], version: 2 });
    expect(validateCommand(manifest, command({ baseVersion: 2 }), 2)).toMatchObject({ ok: true });
    expect(validateCommand(manifest, { ...command(), kitVersion: "9.0.0" })).toMatchObject({ ok: false, errors: [{ code: "kit_version" }] });
  });
});

describe("resolvePolicy", () => {
  it("defaults data to proposals and views to apply", () => {
    expect(resolvePolicy({}, action)).toBe("propose");
    expect(resolvePolicy({}, { ...action, kind: "view" })).toBe("apply");
    expect(resolvePolicy({ actions: { [action.name]: "deny" } }, action)).toBe("deny");
  });
  it("cannot lower the destructive floor with any default or per-action override", () => {
    for (const decision of ["apply", "propose", "requireApproval", "deny"] as const) {
      const result = decision === "deny" ? "deny" : "requireApproval";
      expect(resolvePolicy({ actions: { [action.name]: decision }, defaults: { data: "apply" } }, { ...action, risk: "destructive" })).toBe(result);
    }
  });
});
