import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio, resolver } from "../../tokens/contrast";
import { revidoTheme } from "../../tokens/theme";

describe("ChatBubble design", () => {
  it.each(["light", "dark"] as const)("keeps text, time, links and ticks AA in every bubble, and on the layer behind a quote, in %s", (mode) => {
    const { solid } = resolver(revidoTheme, mode);
    for (const foreground of ["foreground", "foreground-secondary", "primary-text"]) {
      expect(contrastRatio(solid(foreground), solid("chat-incoming")), `${foreground} on incoming`).toBeGreaterThanOrEqual(4.5);
    }
    for (const bubble of ["chat-outgoing", "chat-success"]) for (const role of ["foreground", "secondary", "accent"]) {
      for (const layer of [solid(bubble), solid(`${bubble}-well`, bubble)]) {
        expect(contrastRatio(solid(`${bubble}-${role}`), layer), `${role} on ${bubble}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
  it("uses token surfaces, Kit overlays and reduced-motion feedback for new chat controls", () => {
    const source = (name: string) => readFileSync(new URL(`./${name}.tsx`, import.meta.url), "utf8");
    expect(source("chat-message-actions")).toContain('data-slot="chat-message-actions"');
    expect(source("chat-message-actions")).toContain("<Menu");
    expect(source("chat-message-actions")).toContain("<Tooltip");
    expect(source("chat-reaction-picker")).toContain("bg-primary-subtle ring-2 ring-primary");
    expect(source("chat-reaction-picker")).toContain("<Popover");
    expect(source("chat-reply-preview")).toContain("border-s-2 border-primary bg-primary-subtle");
    expect(source("chat-reply-preview")).toContain("rounded-control");
    const css = readFileSync(new URL("../../styles/utilities.css", import.meta.url), "utf8");
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain("kit-chat-highlight");
    for (const file of ["chat-message-actions", "chat-reaction-picker", "chat-reply-preview"]) {
      expect(source(file)).not.toMatch(/(?:bg|text|border)-(?:blue|gray|red|slate)-\d/);
      expect(source(file)).not.toMatch(/(?:#[0-9a-f]{6}|dark:|text-\[\d)/i);
    }
  });
  it("caps bubbles by the thread, joins the bubbles of a run and keeps the composer in the safe area", () => {
    const css = readFileSync(new URL("../../styles/utilities.css", import.meta.url), "utf8");
    expect(css).toContain("max-width: max(68%, min(var(--chat-bubble-max-width), 26rem))");
    expect(css).toContain("grid-template-columns: minmax(0, 45rem)");
    expect(css).toContain("--bubble-tight: min(0.375rem, var(--radius-bubble))");
    expect(css).toContain("--bubble-es: var(--bubble-tight)");
    expect(css).toContain("--bubble-se: var(--bubble-tight)");
    expect(css).toContain("--safe-bottom: max(0px, env(safe-area-inset-bottom, 0px) - var(--keyboard))");
  });
  it("re-points the Kit's text, link and layer colours inside a sent bubble", () => {
    const css = readFileSync(new URL("../../styles/utilities.css", import.meta.url), "utf8");
    for (const name of ["foreground", "foreground-secondary", "primary-text", "ring", "background-sunken", "border"]) {
      expect(css, name).toMatch(new RegExp(`--${name}: (var\\(--bubble-|color-mix\\(in srgb, var\\(--bubble-text)`));
    }
  });
});
