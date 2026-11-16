import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderAll } from "../../scripts/build-tokens";
import { MODES, resolver, wcagAaFailures } from "./__fixtures__/contrast";
import { defineTokens } from "./definitions";
import { createTheme, revidoTheme } from "./theme";
import { scaleEntries } from "./ramp";

const generated = resolve(__dirname, "../generated");

describe("generated files", () => {
  it("match a fresh render — run `pnpm --filter @revido-llc/kit build` after editing tokens", () => {
    for (const [file, content] of Object.entries(renderAll())) {
      expect(readFileSync(resolve(generated, file), "utf8"), file).toBe(content);
    }
  });
});

describe("token definitions", () => {
  const tokens = defineTokens(revidoTheme);

  it("have unique names and a description for agents and the /design hub", () => {
    expect(new Set(tokens.map((t) => t.name)).size).toBe(tokens.length);
    for (const t of tokens) expect(t.description.length, t.name).toBeGreaterThan(8);
  });

  it("publishes every primitive ramp step at a dotted path with a semantic-token warning", () => {
    const json = JSON.parse(readFileSync(resolve(generated, "tokens.json"), "utf8"));
    expect(scaleEntries(revidoTheme)).toHaveLength(80);
    for (const { name } of scaleEntries(revidoTheme)) {
      const [family, step] = name.split("-");
      const token = json.color[family!]?.[step!];
      expect(token?.$type, name).toBe("color");
      expect(token?.$description, name).toContain("Use semantic colour tokens in components");
      expect(token?.$extensions["dev.revido.kit"].cssVar, name).toBe(`--${name}`);
    }
  });

  it("states the surface role and tier of shadcn-compatible colour names", () => {
    const names = "background card popover secondary muted accent foreground border input ring primary destructive success warning info overlay sidebar control card-foreground popover-foreground secondary-foreground accent-foreground muted-foreground primary-foreground primary-text sidebar-foreground sidebar-accent".split(" ");
    expect(names).toHaveLength(27);
    for (const name of names) expect(tokens.find((token) => token.name === name)?.description, name).toMatch(/^Role: .*tier/i);
  });

  it("give every colour an explicit dark value", () => {
    for (const t of tokens.filter((x) => x.type === "color")) expect(t.dark, t.name).toBeDefined();
  });

  it("composites every soft badge tint over an opaque surface in both themes", () => {
    for (const tone of ["neutral", "primary", "success", "warning", "danger", "info"]) {
      const token = tokens.find((entry) => entry.name === `badge-${tone}`);
      expect(token, tone).toBeDefined();
      for (const mode of ["light", "dark"] as const) {
        const value = token![mode]!;
        expect(value).toMatch(/^color-mix\(in srgb, oklch\([\d. ]+\) [\d.]+%, oklch\([\d. ]+\)\)$/);
      }
    }
  });

  it("point deprecated tokens at a real replacement", () => {
    const names = new Set(tokens.map((t) => t.name));
    for (const t of tokens.filter((x) => x.deprecated)) expect(names.has(t.deprecated!), t.name).toBe(true);
  });

  it("keep dark cards ≥ 0.06 lightness above the page (boards stay readable)", () => {
    const l = (name: string) => Number(/oklch\(([\d.]+)/.exec(resolver(revidoTheme, "dark").raw(name))![1]);
    expect(l("background-raised") - l("background")).toBeGreaterThanOrEqual(0.06);
  });

  it("keep neutral fills visible on the surfaces they sit on, in both modes", () => {
    // muted (chips, tracks, skeletons) sits on cards; secondary (Cancel buttons) on dialogs and menus.
    for (const mode of MODES) {
      const l = (name: string) => Number(/oklch\(([\d.]+)/.exec(resolver(revidoTheme, mode).raw(name))![1]);
      for (const [fill, surface] of [["muted", "card"], ["muted", "background"], ["secondary", "popover"], ["secondary", "card"]]) {
        expect(Math.abs(l(fill!) - l(surface!)), `${mode}: ${fill} on ${surface}`).toBeGreaterThanOrEqual(0.03);
      }
    }
  });
});

describe("WCAG 2.2 AA contrast", () => {
  for (const mode of MODES) {
    it(`${mode}: the text, fill, badge and non-text UI matrix passes`, () => {
      expect(wcagAaFailures(revidoTheme, mode)).toEqual([]);
    });
  }
});

describe("createTheme", () => {
  it("keeps the AA guarantees when a client swaps the brand", () => {
    const acme = createTheme({ name: "acme", colors: { brand: "#16A34A" } });
    for (const mode of MODES) expect(wcagAaFailures(acme, mode)).toEqual([]);
  });
});
