import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import pkg from "../package.json";
import { createTheme, revidoTheme } from "./tokens";

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel: string) => readFileSync(resolve(KIT, rel), "utf8");

/** What an app installing @revido/kit from npm relies on to get the Revido type. */
describe("Kit fonts", () => {
  it("ships Inter with its license and exports every font entry point", () => {
    expect(read("fonts/LICENSE.txt")).toContain("SIL Open Font License");
    for (const entry of ["./next/font", "./css", "./css/base.css", "./css/fonts.css", "./fonts/*"]) {
      expect(pkg.exports, entry).toHaveProperty([entry]);
    }
  });

  it("points @font-face and next/font at files that exist", () => {
    const fontsCss = read("src/styles/fonts.css");
    const cssUrls = [...fontsCss.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]!);
    expect(cssUrls).toHaveLength(2);
    for (const url of cssUrls) expect(existsSync(resolve(KIT, "src/styles", url)), url).toBe(true);

    const nextFont = read("src/next/font.ts");
    const paths = [...nextFont.matchAll(/path: "([^"]+)"/g)].map((m) => m[1]!);
    expect(paths).toHaveLength(2);
    for (const path of paths) expect(existsSync(resolve(KIT, "src/next", path)), path).toBe(true);
  });

  it("preloads only the upright font, in one family with the italic", () => {
    const calls = read("src/next/font.ts").split("localFont({").slice(1);
    expect(calls.map((call) => [call.includes("Italic.woff2"), call.includes("preload: false"), call.match(/prop: "font-family", value: "([^"]+)"/)?.[1]])).toEqual([[false, false, undefined], [true, true, "revidoFont"]]);
    // Next.js calls a family after its constant; the italic has to be used, or a bundler drops its CSS.
    expect(read("src/next/font.ts")).toMatch(/const revidoFont = localFont\([^]+\[revidoFont, revidoFontItalic\]/);
  });

  it("sizes a stand-in for Inter on devices without Arial", () => {
    const names = read("src/next/font.ts").match(/fallback: \[([^\]]+)\]/)![1]!.match(/[^",]+(?=")/g)!.filter((name) => name.trim());
    expect(names).toEqual(["Inter Fallback", "Inter Fallback Roboto"]);
    const faces = [...read("src/styles/base.css").matchAll(/@font-face \{[^}]+\}/g)].map(([face]) => face);
    for (const name of names) {
      const face = faces.find((css) => css.includes(`font-family: "${name}";`)) ?? "";
      const value = (key: string) => Number(face.match(new RegExp(`${key}: ([\\d.]+)%`))?.[1]);
      expect(face).toContain("local(");
      // Inter's line box: 96.88% above the baseline and 24.12% below it, whatever the size of the stand-in.
      expect(value("ascent-override") * value("size-adjust") / 100).toBeCloseTo(96.88, 1);
      expect(value("descent-override") * value("size-adjust") / 100).toBeCloseTo(24.12, 1);
    }
  });

  it("keeps the font stack valid when --font-inter is not defined", () => {
    // A bare var(--font-inter) makes the whole font-family invalid (→ Times)
    // in apps that load the font with fonts.css instead of next/font.
    expect(revidoTheme.font.sans).toMatch(/^var\(--font-inter, "Inter Variable"\)/);
    expect(read("src/generated/tokens.css")).toContain('--font-features: "cv11", "ss01";');
  });

  it("applies family and features from tokens, so createTheme can swap the typeface", () => {
    const base = read("src/styles/base.css");
    expect(base).toContain("font-family: var(--font-sans)");
    expect(base).toContain("font-feature-settings: var(--font-features)");
    const acme = createTheme({ name: "acme", font: { sans: '"Geist", system-ui', features: "normal" } });
    expect(acme.font).toEqual({ sans: '"Geist", system-ui', mono: revidoTheme.font.mono, features: "normal", labels: "uppercase" });
  });

  it("keeps revidoFont out of the 'use client' Next entry", () => {
    // Re-exported from a client module, a server layout would get a client
    // reference and `revidoFont.variable` would be undefined.
    expect(read("src/next/font.ts")).not.toMatch(/^\s*["']use client["']/);
    expect(read("src/next/index.tsx")).not.toContain("revidoFont");
  });
});
