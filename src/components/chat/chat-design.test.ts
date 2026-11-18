import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio, resolver } from "../../tokens/contrast";
import { revidoTheme } from "../../tokens/theme";

describe("ChatBubble design", () => {
  it.each(["light", "dark"] as const)("keeps body, metadata, links and read receipts AA on incoming/outgoing surfaces in %s", (mode) => {
    const { solid } = resolver(revidoTheme, mode);
    for (const surface of ["card", "primary-subtle"]) {
      for (const foreground of ["foreground", "foreground-secondary", "primary-text"]) {
        expect(contrastRatio(solid(foreground, surface), solid(surface)), `${foreground} on ${surface}`).toBeGreaterThanOrEqual(4.5);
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
  it("ships responsive limits, logical grouped corners and safe-area padding without detached tails", () => {
    const css = readFileSync(new URL("../../styles/utilities.css", import.meta.url), "utf8");
    expect(css).toContain("max-width: 85%");
    expect(css).toContain("max-width: 72%");
    expect(css).toContain("border-end-start-radius: var(--radius-sm)");
    expect(css).toContain("border-start-end-radius: var(--radius-sm)");
    expect(css).not.toContain('[data-slot="chat-bubble"]::after');
    expect(css).toContain("env(safe-area-inset-bottom)");
  });
});
