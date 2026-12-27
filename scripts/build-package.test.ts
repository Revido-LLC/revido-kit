import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { longLines, rewriteSpecifiers } from "./build-package";

describe("rewriteSpecifiers", () => {
  it("distinguishes a direct index import from a directory entry", () => {
    const root = mkdtempSync(join(tmpdir(), "kit-specifiers-"));
    try {
      mkdirSync(join(root, "nested"));
      for (const name of ["index.js", "index.d.ts", "nested/index.js", "nested/index.d.ts"]) writeFileSync(join(root, name), "");
      const code = 'export * from "./index"; export * from "./nested";';
      for (const name of ["consumer.js", "consumer.d.ts"]) {
        expect(rewriteSpecifiers(join(root, name), code)).toBe('export * from "./index.js"; export * from "./nested/index.js";');
      }
      expect(rewriteSpecifiers(join(root, 'nested/consumer.d.ts'), 'type State = import("..").DraftSyncState;')).toBe('type State = import("../index.js").DraftSyncState;');
      expect(() => rewriteSpecifiers(join(root, "consumer.js"), 'import "./missing";')).toThrow("cannot resolve");
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});

describe("longLines", () => {
  it("allows the manifest less than other files", () => {
    const code = `short\n${"x".repeat(5_000)}\n`;
    expect(longLines("generated/manifest.js", code)).toEqual(["generated/manifest.js: a line of 5000 characters, more than 2000"]);
    expect(longLines("generated/manifest.runtime.js", code)).toHaveLength(1);
    expect(longLines("tokens/definitions.js", code)).toEqual([]);
    expect(longLines("tokens/definitions.js", "x".repeat(10_001))).toHaveLength(1);
  });
});
