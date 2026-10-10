import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const COMPONENTS = __dirname;
function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return name.endsWith(".tsx") && !/\.(?:test|examples|demo)\.tsx$/.test(name) ? [path] : [];
  });
}

describe("Kit interaction cursors", () => {
  it("reserves cursor-default for field labels and the disabled link", () => {
    const violations: string[] = [];
    for (const file of sourceFiles(COMPONENTS)) {
      const name = relative(COMPONENTS, file);
      readFileSync(file, "utf8").split(/\r?\n/).forEach((line, index) => {
        if (!line.includes("cursor-default")) return;
        if (name === "field/field.tsx" || (name === "link/link.tsx" && line.includes("disabled:cursor-default"))) return;
        violations.push(`${name}:${index + 1}`);
      });
    }
    expect(violations).toEqual([]);
  });
});
