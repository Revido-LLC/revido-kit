// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { matchesShortcut, parseShortcut, useShortcut, type UseShortcutOptions } from "./use-shortcut";

afterEach(cleanup);

function Bound({ shortcut, onFire, options }: { shortcut: string; onFire: () => void; options?: UseShortcutOptions }) {
  useShortcut(shortcut, onFire, options);
  return <input aria-label="field" />;
}

describe("parseShortcut / matchesShortcut", () => {
  it("parses modifiers and the key", () => {
    expect(parseShortcut("mod+shift+k")).toMatchObject({ mod: true, shift: true, key: "k" });
    expect(parseShortcut("esc").key).toBe("escape");
  });

  it("maps mod to ⌘ on mac and Ctrl elsewhere, with exact modifiers", () => {
    const meta = new KeyboardEvent("keydown", { key: "k", metaKey: true });
    const ctrl = new KeyboardEvent("keydown", { key: "k", ctrlKey: true });
    expect(matchesShortcut(meta, "mod+k", true)).toBe(true);
    expect(matchesShortcut(ctrl, "mod+k", true)).toBe(false);
    expect(matchesShortcut(ctrl, "mod+k", false)).toBe(true);
    expect(matchesShortcut(meta, "mod+k", false)).toBe(false);
    expect(matchesShortcut(new KeyboardEvent("keydown", { key: "K", ctrlKey: true, shiftKey: true }), "mod+k", false)).toBe(false);
  });

  it("matches symbol keys typed with Shift (\"?\" is Shift+/) but keeps Shift exact for letters", () => {
    expect(matchesShortcut(new KeyboardEvent("keydown", { key: "?", shiftKey: true }), "?")).toBe(true);
    expect(matchesShortcut(new KeyboardEvent("keydown", { key: "?" }), "?")).toBe(true);
    expect(matchesShortcut(new KeyboardEvent("keydown", { key: "C", shiftKey: true }), "c")).toBe(false);
    expect(matchesShortcut(new KeyboardEvent("keydown", { key: "C", shiftKey: true }), "shift+c")).toBe(true);
  });
});

describe("useShortcut", () => {
  it("fires on the shortcut, even while typing in a field, and prevents the browser default", () => {
    const onFire = vi.fn();
    const { getByLabelText } = render(<Bound shortcut="ctrl+k" onFire={onFire} />);
    const event = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true });
    getByLabelText("field").dispatchEvent(event);
    expect(onFire).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it("ignores other keys and bare keys typed in a field", () => {
    const onFire = vi.fn();
    const { getByLabelText } = render(<Bound shortcut="c" onFire={onFire} />);
    fireEvent.keyDown(getByLabelText("field"), { key: "c" });
    fireEvent.keyDown(document.body, { key: "x" });
    expect(onFire).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: "c" });
    expect(onFire).toHaveBeenCalledTimes(1);
  });

  it("stops listening when disabled or unmounted", () => {
    const onFire = vi.fn();
    const { rerender, unmount } = render(<Bound shortcut="ctrl+k" onFire={onFire} options={{ enabled: false }} />);
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
    expect(onFire).not.toHaveBeenCalled();
    rerender(<Bound shortcut="ctrl+k" onFire={onFire} />);
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
    expect(onFire).toHaveBeenCalledTimes(1);
    unmount();
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true });
    expect(onFire).toHaveBeenCalledTimes(1);
  });
});
