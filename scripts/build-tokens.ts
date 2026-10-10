/**
 * Generates packages/kit/src/generated/* from the token source.
 *
 *   pnpm --filter @revido-llc/kit build          # one-off
 *   pnpm --filter @revido-llc/kit dev            # watch: re-renders on token edits,
 *                                            # Next/Tailwind then hot-reload
 *
 * Generated files are committed so apps never depend on build order; a test
 * asserts they match a fresh render.
 */
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { clampColors, toHex } from "./gamut";
import { renderEmailTs, renderThemeCss, renderTokensCss, renderTokensJson } from "../src/tokens/render";
import { revidoTheme } from "../src/tokens/theme";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(root, "src/generated");

export function renderAll(): Record<string, string> {
  return {
    "tokens.css": renderTokensCss([revidoTheme], clampColors),
    "theme.css": renderThemeCss(revidoTheme),
    "tokens.json": renderTokensJson(revidoTheme, clampColors),
    "email.ts": renderEmailTs(toHex, revidoTheme),
  };
}

/** Write the generated token files (only those whose content changed). */
export function writeTokens() {
  mkdirSync(out, { recursive: true });
  const changed: string[] = [];
  for (const [file, content] of Object.entries(renderAll())) {
    const path = resolve(out, file);
    if (existsSync(path) && readFileSync(path, "utf8") === content) continue;
    writeFileSync(path, content);
    changed.push(file);
  }
  console.log(`[kit] tokens ${changed.length ? `updated: ${changed.join(", ")}` : "up to date"}`);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) writeTokens();
