// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { formatShortcut, Kbd, KbdGroup, shortcutKeys } from "./kbd";

afterEach(cleanup);

describe("formatShortcut", () => {
  it("formats for mac", () => {
    expect(formatShortcut("mod+k", { mac: true })).toBe("⌘K");
    expect(formatShortcut("mod+shift+p", { mac: true })).toBe("⌘⇧P");
    expect(formatShortcut("alt+enter", { mac: true })).toBe("⌥↵");
  });

  it("formats for other platforms", () => {
    expect(formatShortcut("mod+k", { mac: false })).toBe("Ctrl+K");
    expect(formatShortcut("mod+shift+p", { mac: false })).toBe("Ctrl+Shift+P");
    expect(formatShortcut("esc", { mac: false })).toBe("Esc");
  });

  it("splits into keys", () => {
    expect(shortcutKeys("mod+arrowup", { mac: true })).toEqual(["⌘", "↑"]);
    expect(shortcutKeys("space", { mac: false })).toEqual(["Space"]);
  });
});

describe("Kbd", () => {
  it("renders a kbd keycap", () => {
    render(<Kbd>K</Kbd>);
    const kbd = screen.getByText("K");
    expect(kbd.tagName).toBe("KBD");
    expect(kbd.className).toContain("text-2xs");
    expect(kbd.className).toContain("bg-background-sunken");
  });

  it("renders a shortcut as one keycap per key", () => {
    const { container } = render(<KbdGroup shortcut="mod+k" />);
    const group = container.querySelector('[data-slot="kbd-group"]')!;
    expect(group.querySelectorAll("kbd").length).toBe(2);
    expect(group.textContent).toMatch(/^(⌘K|CtrlK)$/);
  });
});

describe("shortcutKeys localization", () => {
  it("localizes named keys in shortcut formatters", () => {
    expect(shortcutKeys("mod+shift+space", { mac: false, messages: { "Space": "Spatie", "Shift": "Omschakelen" } })).toEqual(["Ctrl", "Omschakelen", "Spatie"]);
    expect(formatShortcut("mod+space", { mac: false, messages: { "Space": "Spatie" } })).toBe("Ctrl+Spatie");
  });
});
