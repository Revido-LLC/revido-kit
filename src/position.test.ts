import { readFileSync, readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "..");
const offset = /(?:^|:)-?(?:top|bottom|start|end|left|right)-(?:px|0\.5|1(?:\.5)?|2)$/;
const translateNudge = /(?:^|:)-?translate-[xy]-(?:px|0\.5|1)$/;
const absolute = /(?:^|:)absolute$/;

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path) : entry.name.endsWith(".tsx") && !entry.name.endsWith(".test.tsx") ? [path] : [];
  });
}

function violations(file: string, source: string): string[] {
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const errors: string[] = [];
  const marked = (node: ts.Node) => {
    const prefix = source.slice(Math.max(0, node.getStart(parsed) - 280), node.getStart(parsed));
    const comments = prefix.match(/(?:\/\/ (?:direction|position)-exception: [^\n]+\n\s*)+$/)?.[0];
    return !!comments && /\/\/ position-exception: [^\n]+/.test(comments);
  };
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
      const tokens = node.text.split(/\s+/).filter((token) => absolute.test(token) || offset.test(token) || translateNudge.test(token));
      // Prose can discuss "absolute URLs"; these are not class lists.
      const classList = tokens.length && (node.text.trim() === tokens[0] || node.text.split(/\s+/).some((token) => /[-:[\]()]/.test(token)));
      if (classList && !marked(node)) errors.push(`${file}:${parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line + 1}: ${tokens.join(" ")}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return errors;
}

describe("Kit positioning", () => {
  it("catches absolute layout and small positional nudges in samples", () => {
    for (const token of ["absolute", "before:absolute", "top-px", "-top-0.5", "left-0.5", "md:translate-y-px", "-start-1.5"]) {
      expect(violations("sample.tsx", `const classes = "${token}";`), token).toHaveLength(1);
    }
    expect(violations("sample.tsx", 'const classes = "flex items-center gap-2";')).toEqual([]);
    expect(violations("sample.tsx", 'const classes = // position-exception: focus ring overlays the button\n "absolute inset-0";')).toEqual([]);
    expect(violations("sample.tsx", 'const one = // position-exception: focus ring overlays the button\n "absolute"; const two = "absolute";')).toHaveLength(1);
    expect(violations("sample.tsx", 'const classes = // direction-exception: physical chart axis\n "absolute";')).toHaveLength(1);
  });

  it("requires a local reason for every component and example overlay", () => {
    const files = [...["components", "map", "agent", "compose"].flatMap((dir) => filesUnder(resolve(root, "src", dir))), ...filesUnder(resolve(root, "src/editor")).filter((path) => path.endsWith(".examples.tsx")), resolve(root, "src/lib/example-matrix.tsx")];
    expect(files.flatMap((path) => violations(relative(root, path), readFileSync(path, "utf8")))).toEqual([]);
  });
});
