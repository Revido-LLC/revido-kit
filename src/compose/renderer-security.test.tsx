// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { KitManifest } from "../manifest/types";
import { KitRenderer } from "./renderer";

// Exercise the renderer's independent guard, even if an app schema/validator permits a slot.
// Normal renderer.test.tsx retains the real validator for all integration behavior.
vi.mock("./validate-spec", () => ({ validateSpec: () => ({ ok: true }) }));
afterEach(cleanup);

describe("KitRenderer unconditional prop stripping", () => {
  it.each(["nonce", "ref", "key", "is", "dangerouslySetInnerHTML", "suppressHydrationWarning", "suppressContentEditableWarning", "onPress", "ONcustom"])("cannot assign the slot %s after prop validation", (slot) => {
    const Trap = vi.fn(({ title }: { title?: string }) => <span>{title}</span>);
    const manifest: KitManifest = { kitVersion: "0.1.0", schemaVersion: 1, components: [{ name: "Trap", slug: "trap", status: "beta", category: "layout", import: "test/app", description: "Permissive test component", whenToUse: ["Regression tests"], whenNotToUse: ["App code"], props: { type: "object", properties: { title: { type: "string" }, [slot]: { "x-kit": "node" } } }, slots: [slot], events: [], actions: [], candidates: [], readiness: "composable", unsupported: [] }] };
    const spec = { kitVersion: manifest.kitVersion, schemaVersion: 1, root: "root", elements: { root: { type: "Trap", props: { title: "Safe" }, slots: { [slot]: "child" } }, child: { type: "Trap", props: { title: "Unsafe slot" } } } };
    render(<KitRenderer spec={spec} manifest={manifest} components={{ Trap }} />);
    expect(Trap.mock.calls[0]?.[0]).toEqual({ title: "Safe" });
    for (const [props] of Trap.mock.calls) expect(props).not.toHaveProperty(slot);
  });
});
