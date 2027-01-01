import { readFileSync, readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "..");
const breakoutFiles = new Set([
  "src/components/page/page.tsx",
  "src/components/kanban/kanban.tsx",
]);

/** Build output and installed packages: nobody writes those by hand. */
const SKIP = new Set(["node_modules", "generated", "dist", "out", ".next", ".look", "test-results"]);

function filesUnder(dir: string, match = /\.tsx$/): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) return SKIP.has(entry.name) ? [] : filesUnder(path, match);
    return match.test(entry.name) ? [path] : [];
  });
}

function forbidden(token: string): boolean {
  // A variant chain can contain colons inside brackets. Only the final utility
  // segment matters; the preceding boundary also catches arbitrary variants.
  // `m-0` adds no space: it takes away the browser's own margin of a heading, paragraph or list.
  return token !== "m-0" && /(?:^|:)(?:!|-)?(?:m|mx|my|mt|mb|ml|mr|ms|me|space-x|space-y)-[^\s]+$/.test(token);
}

function violations(file: string, source: string): string[] {
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const lines = source.split(/\r?\n/);
  const results: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
      const line = parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line;
      for (const token of node.text.split(/\s+/).filter(forbidden)) {
        const knownSite = file === "src/components/page/page.tsx"
          ? lines[line]?.includes('data-slot="page-edge"') && lines[line]?.includes("breakout &&")
          : file === "src/components/kanban/kanban.tsx" && lines[line]?.includes("breakout &&");
        const breakout = breakoutFiles.has(file)
          && knownSite
          && (line > 0 && lines[line - 1]?.includes("spacing-exception: breakout — padding cannot widen a child"))
          && /^-mx-4$|^(?:at-)?md:-mx-6$/.test(token);
        if (!breakout) results.push(`${file}:${line + 1}: ${token}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return results;
}

/** Tags that get a margin from the browser. Tailwind's Preflight removes it, but an app can leave that out or style its own headings. */
const WITH_MARGIN = /^(?:h[1-6]|p|ul|ol|menu|dl|dd|figure|blockquote|pre|fieldset|hr|(?:Aria)?Heading)$/;

function withBrowserMargin(file: string, source: string): string[] {
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const results: string[] = [];
  const visit = (node: ts.Node) => {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && WITH_MARGIN.test(node.tagName.getText(parsed))) {
      const className = node.attributes.properties.find((each) => ts.isJsxAttribute(each) && each.name.getText(parsed) === "className");
      if (!/\bm-0\b/.test(className?.getText(parsed) ?? "")) results.push(`${file}:${parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line + 1}: <${node.tagName.getText(parsed)}>`);
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return results;
}

/** Margins in a stylesheet that make space, without a `spacing-exception: <reason>` on the line or in the comment above it. */
function cssMargins(file: string, source: string): string[] {
  const lines = source.split(/\r?\n/);
  const excused = (at: number) => {
    if (/spacing-exception:\s*\S/.test(lines[at]!)) return true;
    // The comment may take several lines; it ends right above the rule.
    let line = at - 1;
    if (!lines[line]?.trimEnd().endsWith("*/")) return false;
    while (line > 0 && !lines[line]!.includes("/*")) line -= 1;
    return /spacing-exception:\s*\S/.test(lines.slice(line, at).join(" "));
  };
  return lines.flatMap((line, at) => [...line.replace(/\/\*.*?\*\//g, "").matchAll(/(?:^|[;{\s])(margin[a-z-]*)\s*:\s*([^;}]+)/g)]
    .filter(([, , value]) => !/^0(?:px)?(?:\s*!important)?$/.test(value!.trim()) && !excused(at))
    .map(([, name, value]) => `${file}:${at + 1}: ${name}: ${value!.trim()}`));
}

describe("Kit spacing", () => {
  it("keeps every stylesheet of the Kit and the site free of margins, except with a reason", () => {
    expect(cssMargins("a.css", ".a{margin:0;padding:4px}\n.b{scroll-margin-block-start:4px}\n/* spacing-exception: optical */\n.c{margin:4px}")).toEqual([]);
    expect(cssMargins("a.css", "/* spacing-exception: one\n   of two lines */\n.c{margin:4px}\n.d { margin-inline: auto; }")).toEqual(["a.css:4: margin-inline: auto"]);
    expect(cssMargins("a.css", ".a{gap:1px;margin:0 0 4px}")).toEqual(["a.css:1: margin: 0 0 4px"]);
    const files = ["src", "site/src", "playground", "smoke", "e2e"].flatMap((dir) => filesUnder(resolve(root, dir), /\.css$/));
    expect(files.length).toBeGreaterThan(10);
    expect(files.flatMap((path) => cssMargins(relative(root, path), readFileSync(path, "utf8")))).toEqual([]);
  });

  it("takes the browser margin off every heading, paragraph and list of its own", () => {
    expect(withBrowserMargin("a.tsx", 'const a = <><p>Text</p><h2 className={cn("m-0 truncate", look)}>Title</h2></>;')).toEqual(["a.tsx:1: <p>"]);
    const files = ["components", "editor", "map", "agent", "compose", "next", "providers", "lib"].flatMap((dir) => filesUnder(resolve(root, "src", dir)))
      .filter((path) => !/\.(?:test|examples|demo|recipe)\.tsx$/.test(path));
    expect(files.flatMap((path) => withBrowserMargin(relative(root, path), readFileSync(path, "utf8")))).toEqual([]);
  });

  it("rejects margin and space utilities, including responsive and descendant variants", () => {
    for (const token of ["mt-2", "-mx-1", "md:ml-auto", "hover:!mb-0", "[&_p]:mt-2", "md:[&_h2]:-mt-2", "space-y-2", "sm:space-x-4"]) {
      expect(violations("src/components/card/card.tsx", `const classes = "${token}";`), token).toHaveLength(1);
    }
    expect(violations("src/components/card/card.tsx", "const classes = `gap-2 ${active ? 'mt-2' : ''} space-y-2`;"))
      .toEqual(["src/components/card/card.tsx:1: mt-2", "src/components/card/card.tsx:1: space-y-2"]);
    expect(violations("src/components/card/card.tsx", "const classes = `mt-2 ${active} mb-4`;"))
      .toEqual(["src/components/card/card.tsx:1: mt-2", "src/components/card/card.tsx:1: mb-4"]);
    expect(violations("src/components/card/card.tsx", 'const classes = "gap-2 px-4";')).toEqual([]);
  });

  it("allows only marked breakouts in PageEdge and KanbanBoard", () => {
    const marker = '// spacing-exception: breakout — padding cannot widen a child\n';
    expect(violations("src/components/page/page.tsx", `${marker}<div data-slot="page-edge" className={cn(breakout && "-mx-4 md:-mx-6")} />`)).toEqual([]);
    expect(violations("src/components/kanban/kanban.tsx", `${marker}breakout && "-mx-4 md:-mx-6",`)).toEqual([]);
    const marked = `${marker}const classes = "-mx-4 md:-mx-6";`;
    expect(violations("src/components/card/card.tsx", marked)).toHaveLength(2);
    expect(violations("src/components/page/page.tsx", marked)).toHaveLength(2);
  });

  it("keeps all Kit, site and test app code free of margins and space utilities", () => {
    const files = [
      ...filesUnder(resolve(root, "src"), /(?<!\.test)\.tsx?$/),
      ...["site/src", "playground", "smoke", "e2e/fixture"].flatMap((dir) => filesUnder(resolve(root, dir))),
      ...filesUnder(resolve(root, "scripts"), /\.examples\.tsx$/),
    ];
    const errors = files.flatMap((path) => {
      const file = relative(root, path);
      const source = readFileSync(path, "utf8");
      if (breakoutFiles.has(file)) expect(source.match(/spacing-exception: breakout — padding cannot widen a child/g)).toHaveLength(1);
      return violations(file, source);
    });
    expect(errors).toEqual([]);
  });
});
