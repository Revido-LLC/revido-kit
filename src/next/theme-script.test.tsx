// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getColorModeScript, ThemeScript, type ThemeScriptProps } from "./theme-script";

const root = () => document.documentElement;

/** Runs the inline IIFE the way the browser would, before hydration. */
function run(script: string) {
  new Function(script)();
}

function systemPrefersDark(matches: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
  root().classList.remove("dark", "light");
  root().removeAttribute("style");
});

describe("getColorModeScript", () => {
  it("quotes its options as JSON so they cannot break the script", () => {
    const script = getColorModeScript({ defaultMode: "dark", storageKey: 'kit"mode' });
    expect(script).toContain('"kit\\"mode"');
    expect(script).toContain('"dark"');
  });

  it("cannot be closed early by a </script> in an option (XSS)", () => {
    const attack = "</script><script>alert(1)</script>";
    const script = getColorModeScript({
      storageKey: attack,
      defaultMode: attack as ThemeScriptProps["defaultMode"],
    });
    expect(script).not.toContain("</script");
    expect(script).toContain("\\u003c/script");
  });

  it("uses revido-color-mode and system by default", () => {
    const script = getColorModeScript();
    expect(script).toContain('"revido-color-mode"');
    expect(script).toContain('"system"');
    expect(script).toContain('matchMedia("(prefers-color-scheme: dark)")');
    expect(script).toContain(".style.colorScheme");
  });
});

describe("ThemeScript pre-hydration behaviour", () => {
  it("applies defaultMode when storage is empty", () => {
    run(getColorModeScript({ defaultMode: "dark" }));
    expect(root()).toHaveClass("dark");
    expect(root()).not.toHaveClass("light");
  });

  it("prefers the stored mode over defaultMode", () => {
    localStorage.setItem("revido-color-mode", "light");
    run(getColorModeScript({ defaultMode: "dark" }));
    expect(root()).toHaveClass("light");
    expect(root()).not.toHaveClass("dark");
  });

  it("reads a custom storage key", () => {
    localStorage.setItem("app-mode", "dark");
    run(getColorModeScript({ storageKey: "app-mode", defaultMode: "light" }));
    expect(root()).toHaveClass("dark");
  });

  it("resolves system through prefers-color-scheme", () => {
    systemPrefersDark(true);
    run(getColorModeScript({ defaultMode: "system" }));
    expect(root()).toHaveClass("dark");
    systemPrefersDark(false);
    root().classList.remove("dark", "light");
    run(getColorModeScript({ defaultMode: "system" }));
    expect(root()).toHaveClass("light");
  });

  it("ignores an unknown stored value", () => {
    localStorage.setItem("revido-color-mode", "banana");
    run(getColorModeScript({ defaultMode: "dark" }));
    expect(root()).toHaveClass("dark");
  });

  it("still applies defaultMode when localStorage throws (blocked cookies)", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => run(getColorModeScript({ defaultMode: "dark" }))).not.toThrow();
    expect(root()).toHaveClass("dark");
  });
});

describe("ThemeScript", () => {
  it("renders an inline script with the nonce and the generated source", () => {
    const { container } = render(<ThemeScript defaultMode="dark" storageKey="app-mode" nonce="nonce-123" />);
    const script = container.querySelector("script")!;
    expect(script.getAttribute("nonce")).toBe("nonce-123");
    expect(script.innerHTML).toBe(getColorModeScript({ defaultMode: "dark", storageKey: "app-mode" }));
  });

  it("omits the nonce when not given", () => {
    const { container } = render(<ThemeScript />);
    expect(container.querySelector("script")!.hasAttribute("nonce")).toBe(false);
  });
});
