import { afterEach, describe, expect, it } from "vitest";
import {
  clearShortcutRegistry,
  listShortcuts,
  registerCoreShortcuts,
  registerShortcuts,
  unregisterShortcut,
} from "./shortcut-registry";

afterEach(() => {
  clearShortcutRegistry();
});

describe("shortcut registry", () => {
  it("registers and lists by scope", () => {
    registerShortcuts(
      { shortcut: "mod+k", label: "Palette", scope: "global", group: "Navigation" },
      { shortcut: "j", label: "Next", scope: "list", group: "List" },
    );
    expect(listShortcuts("global")).toHaveLength(1);
    expect(listShortcuts("list")[0]?.shortcut).toBe("j");
    expect(listShortcuts()).toHaveLength(2);
  });

  it("replaces the same scope+shortcut", () => {
    registerShortcuts({ shortcut: "j", label: "Old", scope: "list" });
    registerShortcuts({ shortcut: "j", label: "New", scope: "list" });
    expect(listShortcuts("list")).toEqual([
      expect.objectContaining({ label: "New" }),
    ]);
  });

  it("unregisters and ships a core set", () => {
    registerCoreShortcuts();
    expect(listShortcuts().length).toBeGreaterThanOrEqual(6);
    unregisterShortcut("mod+k", "global");
    expect(listShortcuts("global").find((s) => s.shortcut === "mod+k")).toBeUndefined();
  });
});
